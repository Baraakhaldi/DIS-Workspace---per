import React, { useEffect, useMemo, useState } from "react";
import type { ApiInitiativeDashboard, ApiFinanceEntry, ApiBudgetSource, ApiBudgetDistribution } from "@/lib/api";
import {
  fetchDashboardFinance,
  createFinanceEntry,
  updateFinanceEntry,
  deleteFinanceEntry,
  fetchBudgetSources,
  fetchBudgetDistributions,
  adminSetBudgetDistributions,
  approveFinanceEntry,
  rejectFinanceEntry,
  adminSetFinanceSheetUrl,
  getAdminToken,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { useUpload } from "@workspace/object-storage-web";
import { canManageFinance, canApproveFinance } from "./permissions";

const SOURCE_TYPE_META: Record<string, { ar: string; en: string; color: string }> = {
  deanship:    { ar: "العمادة",   en: "Deanship",    color: "#27ae60" },
  sponsorship: { ar: "راعٍ",      en: "Sponsorship", color: "#e87c3e" },
  other:       { ar: "أخرى",      en: "Other",       color: "#9b59b6" },
};

const CATEGORY_TRACKS = [
  { key: "marketing",           ar: "التسويق",            en: "Marketing" },
  { key: "operations",          ar: "العمليات",            en: "Operations" },
  { key: "logistics",           ar: "اللوجستيات",          en: "Logistics" },
  { key: "finance",             ar: "المالية",             en: "Finance" },
  { key: "public_relations",    ar: "العلاقات العامة",     en: "Public Relations" },
  { key: "tech",                ar: "التقنية",             en: "Tech" },
  { key: "event_design",        ar: "تصميم الفعاليات",    en: "Event Design" },
  { key: "sponsorship",         ar: "الرعاية",             en: "Sponsorship" },
  { key: "ticketing",           ar: "التذاكر",             en: "Ticketing" },
  { key: "volunteer_management",ar: "إدارة المتطوعين",    en: "Volunteer Management" },
  { key: "media",               ar: "الإعلام",             en: "Media" },
  { key: "content",             ar: "المحتوى",             en: "Content" },
  { key: "partnerships",        ar: "الشراكات",            en: "Partnerships" },
  { key: "other",               ar: "أخرى",               en: "Other" },
];

type PaymentTypeKey = "university" | "custody" | "direct";

const PAYMENT_TYPE_META: Record<PaymentTypeKey, {
  ar: string; en: string;
  descriptionAr: string; descriptionEn: string;
  color: string; bg: string;
}> = {
  university: {
    ar: "الجامعة", en: "University",
    descriptionAr: "تتولى الجامعة الدفع مباشرة للمورد عبر التحويل البنكي على الآيبان المعتمد.",
    descriptionEn: "The university pays the supplier directly via bank transfer to the approved IBAN.",
    color: "#4c8ef7", bg: "rgba(76,142,247,0.12)",
  },
  custody: {
    ar: "العهدة", en: "Custody",
    descriptionAr: "صرف من العهدة المالية للمبادرة عبر مسؤول معتمد، ويُرفق إيصال العهدة.",
    descriptionEn: "Paid from the initiative's custody fund by the assigned responsible person; custody slip required.",
    color: "#9b59b6", bg: "rgba(155,89,182,0.12)",
  },
  direct: {
    ar: "مباشر", en: "Direct",
    descriptionAr: "دفع مباشر من شخص (سيتم تعويضه لاحقًا) ويلزم إرفاق الفاتورة الأصلية.",
    descriptionEn: "Direct payment by a person (to be reimbursed later); original invoice required.",
    color: "#e87c3e", bg: "rgba(232,124,62,0.12)",
  },
};

const APPROVAL_STATUS: Record<string, { ar: string; en: string; color: string; bg: string }> = {
  pending:  { ar: "بانتظار الموافقة", en: "Pending",  color: "#f39c12", bg: "rgba(243,156,18,0.12)" },
  approved: { ar: "مقبول",            en: "Approved", color: "#27ae60", bg: "rgba(39,174,96,0.12)" },
  rejected: { ar: "مرفوض",            en: "Rejected", color: "#e74c3c", bg: "rgba(231,76,60,0.12)" },
};

interface FinanceProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

interface EntryFormState {
  itemName: string;
  category: string;
  quantity: string;
  cost: string;
  paymentType: PaymentTypeKey;
  paymentStatus: "not_paid" | "paid";
  paidFrom: PaymentTypeKey;
  iban: string;
  recipientName: string;
  responsiblePerson: string;
  attachmentUrl: string;
}

const emptyForm = (): EntryFormState => ({
  itemName: "", category: "", quantity: "1", cost: "",
  paymentType: "direct",
  paymentStatus: "not_paid",
  paidFrom: "direct",
  iban: "", recipientName: "", responsiblePerson: "", attachmentUrl: "",
});

const fromEntry = (e: ApiFinanceEntry): EntryFormState => ({
  itemName: e.itemName,
  category: e.category,
  quantity: e.quantity,
  cost: e.cost ?? e.estimatedCost ?? "0",
  paymentType: (["university", "custody", "direct"].includes(e.paymentType) ? e.paymentType : "direct") as PaymentTypeKey,
  paymentStatus: e.paymentStatus === "paid" ? "paid" : "not_paid",
  paidFrom: (["university", "custody", "direct"].includes(e.paidFrom ?? "") ? e.paidFrom! : (["university", "custody", "direct"].includes(e.paymentType) ? e.paymentType : "direct")) as PaymentTypeKey,
  iban: e.iban ?? "",
  recipientName: e.recipientName ?? "",
  responsiblePerson: e.responsiblePerson ?? "",
  attachmentUrl: e.attachmentUrl ?? "",
});

type SortBy = "date" | "amount" | "total" | "category" | "status";
type GroupBy = "" | "category" | "paymentType" | "approvalStatus";

export default function FinanceSection({ dashboard, userRole }: FinanceProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [entries, setEntries] = useState<ApiFinanceEntry[]>([]);
  const [sources, setSources] = useState<ApiBudgetSource[]>([]);
  const [distributions, setDistributions] = useState<ApiBudgetDistribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Expense Approvals panel state
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectInput, setShowRejectInput] = useState<number | null>(null);
  const [approvalMsg, setApprovalMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Budget distributions edit state (admin only)
  const [editingDist, setEditingDist] = useState(false);
  const [distDraft, setDistDraft] = useState<Record<string, string>>({});
  const [distSaving, setDistSaving] = useState(false);
  const [distMsg, setDistMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EntryFormState>(emptyForm());
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Budget summary expand/collapse
  const [budgetExpanded, setBudgetExpanded] = useState(false);

  // Responsive source grid: 2-col on desktop, 1-col on mobile
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth < 640 : false);

  // Filter / group / sort
  const [filterExpanded, setFilterExpanded] = useState(false);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterPaymentType, setFilterPaymentType] = useState("");
  const [filterPaymentStatus, setFilterPaymentStatus] = useState("");
  const [filterApprovalStatus, setFilterApprovalStatus] = useState("");
  const [filterResponsiblePerson, setFilterResponsiblePerson] = useState("");
  const [groupBy, setGroupBy] = useState<GroupBy>("");
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const canManage = canManageFinance(userRole);
  const canApprove = canApproveFinance(userRole);
  const isAdmin = !!getAdminToken();

  // Finance sheet URL state (admin can set; all can open)
  const [sheetUrl, setSheetUrl] = useState<string | null>(dashboard.financeSheetUrl ?? null);
  const [editingSheetUrl, setEditingSheetUrl] = useState(false);
  const [sheetUrlDraft, setSheetUrlDraft] = useState("");
  const [sheetUrlSaving, setSheetUrlSaving] = useState(false);
  const [sheetUrlMsg, setSheetUrlMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSaveSheetUrl() {
    setSheetUrlSaving(true);
    setSheetUrlMsg(null);
    try {
      const result = await adminSetFinanceSheetUrl(dashboard.id, sheetUrlDraft.trim() || null);
      setSheetUrl(result.financeSheetUrl);
      setEditingSheetUrl(false);
      setSheetUrlMsg({ type: "ok", text: ar ? "تم حفظ رابط الملف" : "Sheet URL saved" });
    } catch (e) {
      setSheetUrlMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setSheetUrlSaving(false);
      setTimeout(() => setSheetUrlMsg(null), 4000);
    }
  }

  const { uploadFile, isUploading } = useUpload({
    onError: (err) => setFormError(err.message),
  });

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  useEffect(() => {
    Promise.all([
      fetchDashboardFinance(dashboard.id).then(setEntries),
      fetchBudgetSources(dashboard.id).then(setSources).catch(() => {}),
      fetchBudgetDistributions(dashboard.id).then(setDistributions).catch(() => {}),
    ])
      .catch(() => setError(ar ? "تعذّر تحميل بيانات الميزانية" : "Failed to load finance data"))
      .finally(() => setLoading(false));
  }, [dashboard.id]);

  const sourcesTotal = sources.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
  const initiativeBudget = parseFloat(dashboard.initiativeBudget ?? "0") || 0;
  const totalBudget = sourcesTotal > 0 ? sourcesTotal : initiativeBudget;
  const approvedEntries = entries.filter(e => (e.approvalStatus ?? "pending") === "approved");
  const pendingEntries = entries.filter(e => (e.approvalStatus ?? "pending") === "pending");
  const totalEstimated = approvedEntries.reduce((sum, e) => sum + (parseFloat(e.total ?? "0") || (parseFloat(e.cost ?? "0") * parseFloat(e.quantity ?? "0")) || parseFloat(e.estimatedCost) || 0), 0);
  const totalSpent = approvedEntries.filter(e => e.paymentStatus === "paid" || e.paid).reduce((sum, e) => sum + (parseFloat(e.total ?? "0") || parseFloat(e.estimatedCost) || 0), 0);
  const remaining = totalBudget > 0 ? totalBudget - totalEstimated : 0;

  const liveTotal = useMemo(() => {
    const q = parseFloat(form.quantity); const c = parseFloat(form.cost);
    return Number.isFinite(q) && Number.isFinite(c) ? q * c : 0;
  }, [form.quantity, form.cost]);

  // Per-category budget from dedicated distributions table (admin-set)
  const categoryBudgets = useMemo(() => {
    const map: Record<string, number> = {};
    distributions.forEach(d => {
      map[d.category] = (map[d.category] ?? 0) + (parseFloat(d.amount) || 0);
    });
    return map;
  }, [distributions]);

  // Per-category spending from APPROVED finance entries only
  const categorySpending = useMemo(() => {
    const map: Record<string, number> = {};
    approvedEntries.forEach(e => {
      const t = parseFloat(e.total ?? "0") || (parseFloat(e.cost ?? "0") * parseFloat(e.quantity ?? "0")) || parseFloat(e.estimatedCost) || 0;
      map[e.category] = (map[e.category] ?? 0) + t;
    });
    return map;
  }, [approvedEntries]);

  // Unique responsible persons for filter dropdown
  const responsiblePersonOptions = useMemo(() => {
    const set = new Set<string>();
    entries.forEach(e => { if (e.responsiblePerson) set.add(e.responsiblePerson); });
    return [...set].sort();
  }, [entries]);

  // Filtered + sorted entries
  const displayEntries = useMemo(() => {
    let filtered = entries.filter(e => {
      if (filterCategory && e.category !== filterCategory) return false;
      if (filterPaymentType && e.paymentType !== filterPaymentType) return false;
      if (filterPaymentStatus) {
        const isPaid = e.paymentStatus === "paid" || e.paid;
        if (filterPaymentStatus === "paid" && !isPaid) return false;
        if (filterPaymentStatus === "not_paid" && isPaid) return false;
      }
      if (filterApprovalStatus && e.approvalStatus !== filterApprovalStatus) return false;
      if (filterResponsiblePerson && e.responsiblePerson !== filterResponsiblePerson) return false;
      return true;
    });
    filtered = [...filtered].sort((a, b) => {
      // When grouping is active, sort primarily by the group key so rows cluster into contiguous blocks.
      if (groupBy !== "") {
        let gCmp = 0;
        if (groupBy === "category") gCmp = a.category.localeCompare(b.category);
        else if (groupBy === "paymentType") gCmp = (a.paymentType ?? "").localeCompare(b.paymentType ?? "");
        else if (groupBy === "approvalStatus") gCmp = (a.approvalStatus ?? "").localeCompare(b.approvalStatus ?? "");
        if (gCmp !== 0) return gCmp;
      }
      let cmp = 0;
      if (sortBy === "date") cmp = (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
      else if (sortBy === "amount") cmp = (parseFloat(a.cost ?? "0") || 0) - (parseFloat(b.cost ?? "0") || 0);
      else if (sortBy === "total") cmp = (parseFloat(a.total ?? "0") || 0) - (parseFloat(b.total ?? "0") || 0);
      else if (sortBy === "category") cmp = a.category.localeCompare(b.category);
      else if (sortBy === "status") cmp = (a.approvalStatus ?? "").localeCompare(b.approvalStatus ?? "");
      return sortDir === "desc" ? -cmp : cmp;
    });
    return filtered;
  }, [entries, filterCategory, filterPaymentType, filterPaymentStatus, filterApprovalStatus, filterResponsiblePerson, sortBy, sortDir, groupBy]);

  function validateForm(f: EntryFormState): string | null {
    if (!f.itemName.trim()) return ar ? "اسم البند مطلوب" : "Item name is required";
    if (!f.category) return ar ? "الفئة/المسار مطلوب" : "Category is required";
    const q = Number(f.quantity); if (!Number.isFinite(q) || q <= 0) return ar ? "الكمية يجب أن تكون رقمًا موجبًا" : "Quantity must be a positive number";
    const c = Number(f.cost); if (!Number.isFinite(c) || c < 0) return ar ? "التكلفة يجب أن تكون رقمًا" : "Cost must be a number";
    if (f.paymentStatus === "paid") {
      if (!f.paidFrom) return ar ? "اختر مصدر الدفع" : "Select Paid From";
      if (f.paidFrom === "university") {
        if (!f.iban.trim()) return ar ? "الآيبان مطلوب لدفع الجامعة" : "IBAN is required for university payment";
        if (!f.recipientName.trim()) return ar ? "اسم المستفيد مطلوب" : "Recipient name is required";
      } else {
        if (!f.responsiblePerson.trim()) return ar ? "اسم الشخص المسؤول مطلوب" : "Responsible person is required";
      }
      if (!f.attachmentUrl.trim()) return ar
        ? (f.paidFrom === "university" ? "يجب رفع نموذج الإذن الموقّع" : f.paidFrom === "custody" ? "يجب رفع إيصال العهدة" : "يجب رفع الفاتورة")
        : (f.paidFrom === "university" ? "Authorization form upload is required" : f.paidFrom === "custody" ? "Custody slip upload is required" : "Invoice upload is required");
    }
    return null;
  }

  function buildPayload(f: EntryFormState): Partial<ApiFinanceEntry> {
    const payload: Partial<ApiFinanceEntry> = {
      itemName: f.itemName.trim(),
      category: f.category,
      quantity: f.quantity,
      cost: f.cost,
      paymentType: f.paymentType,
      paymentStatus: f.paymentStatus,
    };
    if (f.paymentStatus === "paid") {
      payload.paidFrom = f.paidFrom;
      payload.attachmentUrl = f.attachmentUrl;
      if (f.paidFrom === "university") {
        payload.iban = f.iban.trim();
        payload.recipientName = f.recipientName.trim();
      } else {
        payload.responsiblePerson = f.responsiblePerson.trim();
      }
    }
    return payload;
  }

  async function handleSubmitEntry() {
    const err = validateForm(form);
    if (err) { setFormError(err); return; }
    setFormSubmitting(true);
    setFormError("");
    try {
      const payload = buildPayload(form);
      if (editingId !== null) {
        const updated = await updateFinanceEntry(dashboard.id, editingId, payload);
        setEntries(prev => prev.map(e => e.id === editingId ? updated : e));
      } else {
        const created = await createFinanceEntry(dashboard.id, payload);
        setEntries(prev => [...prev, created]);
      }
      setShowAddModal(false);
      setEditingId(null);
      setForm(emptyForm());
    } catch (e: unknown) {
      setFormError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred"));
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleAttachmentSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    const result = await uploadFile(file);
    if (result?.objectPath) setForm(f => ({ ...f, attachmentUrl: result.objectPath }));
    e.target.value = "";
  }

  async function handleApproveEntry(entry: ApiFinanceEntry) {
    setApprovingId(entry.id);
    setApprovalMsg(null);
    try {
      const updated = await approveFinanceEntry(dashboard.id, entry.id);
      setEntries(prev => prev.map(e => e.id === entry.id ? updated : e));
      setApprovalMsg({ type: "ok", text: ar ? "تمت الموافقة على البند" : "Entry approved" });
    } catch (e) {
      setApprovalMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشلت الموافقة" : "Approval failed") });
    } finally {
      setApprovingId(null);
      setTimeout(() => setApprovalMsg(null), 3500);
    }
  }

  async function handleRejectEntry(entry: ApiFinanceEntry) {
    if (!rejectReason.trim()) return;
    setRejectingId(entry.id);
    setApprovalMsg(null);
    try {
      const updated = await rejectFinanceEntry(dashboard.id, entry.id, rejectReason.trim());
      setEntries(prev => prev.map(e => e.id === entry.id ? updated : e));
      setShowRejectInput(null);
      setRejectReason("");
      setApprovalMsg({ type: "ok", text: ar ? "تم رفض البند" : "Entry rejected" });
    } catch (e) {
      setApprovalMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الرفض" : "Rejection failed") });
    } finally {
      setRejectingId(null);
      setTimeout(() => setApprovalMsg(null), 3500);
    }
  }

  async function handleSaveDist() {
    // Frontend over-allocation guard
    const draftAlloc = Object.values(distDraft).reduce((s, v) => s + (parseFloat(v) || 0), 0);
    if (draftAlloc > sourcesTotal + 0.01) {
      setDistMsg({
        type: "err",
        text: ar
          ? `إجمالي التوزيع (${draftAlloc.toLocaleString()} \u20C1) يتجاوز التمويل المؤكد (${sourcesTotal.toLocaleString()} \u20C1). يرجى تعديل القيم.`
          : `Total allocation (${draftAlloc.toLocaleString()} \u20C1) exceeds confirmed funding (${sourcesTotal.toLocaleString()} \u20C1). Adjust values.`,
      });
      setTimeout(() => setDistMsg(null), 5000);
      return;
    }
    setDistSaving(true);
    setDistMsg(null);
    try {
      const payload = Object.entries(distDraft)
        .filter(([, v]) => v.trim() !== "" && Number(v) > 0)
        .map(([category, amount]) => ({ category, amount }));
      const saved = await adminSetBudgetDistributions(dashboard.id, payload);
      setDistributions(saved);
      setEditingDist(false);
      setDistDraft({});
      setDistMsg({ type: "ok", text: ar ? "تم حفظ التوزيع" : "Distribution saved" });
    } catch (e) {
      setDistMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setDistSaving(false);
      setTimeout(() => setDistMsg(null), 4000);
    }
  }

  async function handleDelete(entry: ApiFinanceEntry) {
    const ok = window.confirm(ar
      ? `هل أنت متأكد من حذف «${entry.itemName}»؟`
      : `Delete "${entry.itemName}"?`);
    if (!ok) return;
    setUpdatingId(entry.id);
    try {
      await deleteFinanceEntry(dashboard.id, entry.id);
      setEntries(prev => prev.filter(e => e.id !== entry.id));
    } catch (e) {
      window.alert(e instanceof Error ? e.message : (ar ? "فشل الحذف" : "Delete failed"));
    }
    setUpdatingId(null);
  }

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setShowAddModal(true);
  }

  function openEditModal(entry: ApiFinanceEntry) {
    setEditingId(entry.id);
    setForm(fromEntry(entry));
    setFormError("");
    setShowAddModal(true);
  }

  const categoryLabel = (key: string) => {
    const t = CATEGORY_TRACKS.find(c => c.key === key);
    return t ? (ar ? t.ar : t.en) : key;
  };

  const paymentTypeLabel = (key: string) => {
    const m = PAYMENT_TYPE_META[key as PaymentTypeKey];
    return m ? (ar ? m.ar : m.en) : key;
  };


  function formatDate(iso: string | undefined | null): string {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric", year: "2-digit" });
    } catch { return "—"; }
  }

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const input: React.CSSProperties = {
    width: "100%",
    padding: "0.6rem 0.8rem",
    border: "1px solid var(--k-border)",
    borderRadius: "0.5rem",
    background: "var(--k-bg)",
    color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.88rem",
    outline: "none",
    boxSizing: "border-box",
  };

  const selectSm: React.CSSProperties = {
    padding: "0.3rem 0.55rem",
    border: "1px solid var(--k-border)",
    borderRadius: "0.4rem",
    background: "var(--k-bg)",
    color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.75rem",
    outline: "none",
    cursor: "pointer",
  };

  if (loading) return (
    <div style={{ padding: "3rem 0", textAlign: "center", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      {ar ? "جاري تحميل بيانات المالية…" : "Loading finance data…"}
    </div>
  );

  if (error) return (
    <div style={{ padding: "2rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      {error}
    </div>
  );

  const statCards = [
    { label: ar ? "إجمالي الميزانية" : "Total Budget",   value: totalBudget > 0 ? `${totalBudget.toLocaleString()} \u20C1` : "—",  color: "#4c8ef7" },
    { label: ar ? "بنود معتمدة"      : "Approved Items",  value: `${approvedEntries.length} / ${entries.length}`,                   color: "var(--k-teal)" },
    { label: ar ? "المدفوع فعليًا"  : "Paid So Far",    value: `${totalSpent.toLocaleString()} \u20C1`,                             color: "#f39c12" },
    { label: ar ? "المتبقي"         : "Remaining",      value: totalBudget > 0 ? `${remaining.toLocaleString()} \u20C1` : "—",      color: remaining >= 0 ? "#27ae60" : "#e74c3c" },
  ];

  // Derive group key and label for a given entry
  const getGroupKey = (e: ApiFinanceEntry): string => {
    if (groupBy === "category") return e.category;
    if (groupBy === "paymentType") return e.paymentType;
    if (groupBy === "approvalStatus") return e.approvalStatus ?? "pending";
    return "";
  };
  const getGroupLabel = (key: string): string => {
    if (groupBy === "category") return categoryLabel(key);
    if (groupBy === "paymentType") return paymentTypeLabel(key);
    if (groupBy === "approvalStatus") return key;
    return key;
  };

  // Table column count (for colSpan)
  const COL_COUNT = 13; // Actions + Item + Category + Qty + Cost + Total + PayType + PayStatus + PaidFrom + Details + Attachment + Approval + UpdatedAt

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            {ar ? "إدارة المالية" : "Finance Tracker"}
          </div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "ميزانية المبادرة وبنود الصرف" : "Initiative Budget & Expenses"}
          </h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: ar ? "flex-start" : "flex-end", gap: "0.5rem" }}>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center" }}>
            {/* Open Finance Sheet button */}
            {sheetUrl ? (
              <a href={sheetUrl} target="_blank" rel="noopener noreferrer"
                style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "rgba(39,174,96,0.1)", border: "1px solid rgba(39,174,96,0.35)", color: "#27ae60", fontSize: "0.88rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                📊 {ar ? "فتح ملف المالية" : "Open Finance Sheet"}
              </a>
            ) : (
              <span style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", fontStyle: "italic" }}>
                {ar ? "لم يُربط ملف المالية بعد" : "No finance sheet linked"}
              </span>
            )}
            {/* Admin: edit sheet URL */}
            {isAdmin && !editingSheetUrl && (
              <button onClick={() => { setSheetUrlDraft(sheetUrl ?? ""); setEditingSheetUrl(true); }}
                style={{ ...btnBase, padding: "0.45rem 0.85rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}>
                ✏️ {ar ? "تعديل رابط الملف" : "Edit Sheet URL"}
              </button>
            )}
            {canManage && (
              <button onClick={openAddModal}
                style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}>
                + {ar ? "إضافة بند" : "Add Entry"}
              </button>
            )}
          </div>
          {/* Inline sheet URL editor (admin only) */}
          {isAdmin && editingSheetUrl && (
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap", marginTop: "0.25rem" }}>
              <input
                value={sheetUrlDraft}
                onChange={e => setSheetUrlDraft(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                style={{ padding: "0.45rem 0.7rem", border: "1px solid var(--k-border)", borderRadius: "0.45rem", background: "var(--k-bg)", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.8rem", width: 320, outline: "none" }}
              />
              <button onClick={handleSaveSheetUrl} disabled={sheetUrlSaving}
                style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.8rem", opacity: sheetUrlSaving ? 0.7 : 1 }}>
                {sheetUrlSaving ? "…" : (ar ? "حفظ" : "Save")}
              </button>
              <button onClick={() => setEditingSheetUrl(false)}
                style={{ ...btnBase, padding: "0.45rem 0.75rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              {sheetUrlMsg && (
                <span style={{ fontSize: "0.76rem", color: sheetUrlMsg.type === "ok" ? "#27ae60" : "#e74c3c" }}>{sheetUrlMsg.text}</span>
              )}
            </div>
          )}
          {sheetUrlMsg && !editingSheetUrl && (
            <span style={{ fontSize: "0.76rem", color: sheetUrlMsg.type === "ok" ? "#27ae60" : "#e74c3c" }}>{sheetUrlMsg.text}</span>
          )}
        </div>
      </div>

      {/* ── Collapsible Budget Summary (stats only) ── */}
      <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.875rem", overflow: "hidden" }}>
        <button
          onClick={() => setBudgetExpanded(x => !x)}
          style={{ width: "100%", background: "none", border: "none", padding: "0.9rem 1.25rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "center" }}>
            {statCards.map(card => (
              <div key={card.label} style={{ display: "flex", flexDirection: "column", gap: "0.1rem", textAlign: ar ? "right" : "left" }}>
                <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--k-fg-faint)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{card.label}</span>
                <span style={{ fontSize: "1.05rem", fontWeight: 800, color: card.color, fontFamily: "'KFUPM Display', sans-serif" }}>{card.value}</span>
              </div>
            ))}
          </div>
          <span style={{ color: "var(--k-fg-muted)", fontSize: "0.85rem", flexShrink: 0 }}>
            {budgetExpanded ? (ar ? "▲ إخفاء" : "▲ Hide") : (ar ? "▼ تفاصيل" : "▼ Details")}
          </span>
        </button>
        {budgetExpanded && (
          <div style={{ borderTop: "1px solid var(--k-divider)", padding: "0.75rem 1.25rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.5rem" }}>
              {statCards.map(card => (
                <div key={card.label + "_detail"} style={{ background: "var(--k-bg)", borderRadius: "0.5rem", padding: "0.5rem 0.75rem" }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)" }}>{card.label}</div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 700, color: card.color }}>{card.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Expense Approvals Panel (canApprove roles only, always shown) ── */}
      {canApprove && (
        <div style={{ background: pendingEntries.length > 0 ? "rgba(243,156,18,0.07)" : "var(--k-bg-2)", border: `1px solid ${pendingEntries.length > 0 ? "rgba(243,156,18,0.35)" : "var(--k-divider)"}`, borderRadius: "0.875rem", padding: "1rem 1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: pendingEntries.length > 0 ? "0.85rem" : 0, flexWrap: "wrap" }}>
            <span style={{ fontSize: "1rem" }}>{pendingEntries.length > 0 ? "⏳" : "✅"}</span>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: pendingEntries.length > 0 ? "#f39c12" : "var(--k-teal)" }}>
              {ar ? "الموافقة على بنود المالية" : "Expense Entry Approvals"}
            </span>
            <span style={{ fontSize: "0.72rem", fontWeight: 700, padding: "0.12rem 0.5rem", borderRadius: "999px", background: pendingEntries.length > 0 ? "rgba(243,156,18,0.15)" : "rgba(39,174,96,0.12)", color: pendingEntries.length > 0 ? "#f39c12" : "var(--k-teal)" }}>
              {pendingEntries.length > 0
                ? (ar ? `${pendingEntries.length} بانتظار الموافقة` : `${pendingEntries.length} pending`)
                : (ar ? "لا توجد بنود معلّقة" : "None pending")}
            </span>
            {approvalMsg && (
              <span style={{ marginInlineStart: "auto", fontSize: "0.76rem", color: approvalMsg.type === "ok" ? "#27ae60" : "#e74c3c" }}>{approvalMsg.text}</span>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {pendingEntries.map(entry => {
              const costVal = parseFloat(entry.cost ?? "0") || parseFloat(entry.estimatedCost) || 0;
              const totalVal = parseFloat(entry.total ?? "0") || (costVal * parseFloat(entry.quantity ?? "1")) || 0;
              const isRejecting = showRejectInput === entry.id;
              return (
                <div key={entry.id} style={{ background: "var(--k-bg)", border: "1px solid rgba(243,156,18,0.25)", borderRadius: "0.6rem", padding: "0.7rem 0.9rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--k-fg)", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {entry.itemName}
                    </span>
                    <span style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{categoryLabel(entry.category)}</span>
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--k-fg)", whiteSpace: "nowrap" }}>
                      {totalVal.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span>
                    </span>
                    <button onClick={() => handleApproveEntry(entry)} disabled={approvingId === entry.id || rejectingId === entry.id}
                      style={{ ...btnBase, padding: "0.28rem 0.7rem", background: "rgba(39,174,96,0.12)", border: "1px solid rgba(39,174,96,0.35)", color: "#27ae60", fontSize: "0.76rem", opacity: approvingId === entry.id ? 0.6 : 1 }}>
                      {approvingId === entry.id ? "…" : (ar ? "✓ اعتماد" : "✓ Approve")}
                    </button>
                    <button onClick={() => { setShowRejectInput(isRejecting ? null : entry.id); setRejectReason(""); }}
                      disabled={approvingId === entry.id || rejectingId === entry.id}
                      style={{ ...btnBase, padding: "0.28rem 0.7rem", background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.76rem" }}>
                      {ar ? (isRejecting ? "▲ إلغاء" : "✗ رفض") : (isRejecting ? "▲ Cancel" : "✗ Reject")}
                    </button>
                  </div>
                  {entry.responsiblePerson && (
                    <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.25rem" }}>
                      {ar ? `المسؤول: ${entry.responsiblePerson}` : `Responsible: ${entry.responsiblePerson}`}
                    </div>
                  )}
                  {isRejecting && (
                    <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.45rem", alignItems: "center" }}>
                      <input
                        style={{ ...input, flex: 1, fontSize: "0.8rem", padding: "0.35rem 0.6rem" }}
                        placeholder={ar ? "سبب الرفض (مطلوب)" : "Rejection reason (required)"}
                        value={rejectReason}
                        onChange={e => setRejectReason(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter" && rejectReason.trim()) handleRejectEntry(entry); }}
                      />
                      <button onClick={() => handleRejectEntry(entry)}
                        disabled={!rejectReason.trim() || rejectingId === entry.id}
                        style={{ ...btnBase, padding: "0.38rem 0.9rem", background: "#e74c3c", border: "none", color: "#fff", fontSize: "0.78rem", opacity: (!rejectReason.trim() || rejectingId === entry.id) ? 0.5 : 1 }}>
                        {rejectingId === entry.id ? "…" : (ar ? "تأكيد الرفض" : "Confirm")}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Funding Sources (2-col compact grid) ── */}
      <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.875rem", padding: "1rem 1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.85rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--k-fg-muted)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span>💰</span>
            {ar ? "تفصيل مصادر التمويل" : "Funding Source Breakdown"}
          </div>
          <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>
            {ar ? "تُدار بواسطة الإدارة" : "Managed by Admin"}
          </span>
        </div>

        {sources.length === 0 ? (
          <div style={{ fontSize: "0.84rem", color: "var(--k-fg-faint)", padding: "0.85rem 0", textAlign: "center", border: "1px dashed var(--k-divider)", borderRadius: "0.6rem" }}>
            {ar
              ? "لم تُسجَّل أي مصادر تمويل حتى الآن. سيتم عرضها هنا فور إضافتها من قبل الإدارة."
              : "No funding sources registered yet. They will appear here once added by the admin."}
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", gap: "0.55rem", marginBottom: "0.75rem" }}>
              {sources.map(src => {
                const meta = SOURCE_TYPE_META[src.sourceType] ?? SOURCE_TYPE_META.other;
                const amt = parseFloat(src.amount) || 0;
                return (
                  <div key={src.id} style={{ background: "var(--k-bg)", border: `1px solid ${meta.color}40`, borderRadius: "0.65rem", padding: "0.65rem 0.85rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <span style={{ fontSize: "0.64rem", fontWeight: 700, padding: "0.1rem 0.48rem", borderRadius: "999px", background: `${meta.color}22`, color: meta.color }}>
                        {ar ? meta.ar : meta.en}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={src.sourceName}>
                      {src.sourceName}
                    </div>
                    <div style={{ fontSize: "0.95rem", fontWeight: 800, color: meta.color, fontFamily: "'KFUPM Display', sans-serif" }}>
                      {amt.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Totals row */}
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", fontSize: "0.8rem", color: "var(--k-fg-muted)", flexWrap: "wrap" }}>
              <span>
                {ar ? "إجمالي التمويل:" : "Total funding:"}{" "}
                <strong style={{ color: "#27ae60" }}>{sourcesTotal.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></strong>
              </span>
            </div>
          </>
        )}
      </div>

      {/* ── Budget Distribution / توزيع الميزانية ── */}
      {(isAdmin || distributions.length > 0) && (() => {
        const totalAllocated = distributions.reduce((s, d) => s + (parseFloat(d.amount) || 0), 0);
        const unallocated = sourcesTotal - totalAllocated;
        const isOverAllocated = totalAllocated > sourcesTotal + 0.01;
        const draftAllocated = editingDist ? Object.values(distDraft).reduce((s, v) => s + (parseFloat(v) || 0), 0) : totalAllocated;
        const draftOver = editingDist && draftAllocated > sourcesTotal + 0.01;
        return (
          <div style={{ background: "var(--k-bg-2)", border: `1px solid ${isOverAllocated ? "rgba(231,76,60,0.4)" : "var(--k-divider)"}`, borderRadius: "0.875rem", padding: "1rem 1.25rem" }}>
            {/* Section header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.85rem" }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--k-fg-muted)", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <span>📊</span>
                {ar ? "توزيع الميزانية" : "Budget Distribution"}
              </div>
              {isAdmin && !editingDist && (
                <button
                  onClick={() => {
                    const draft: Record<string, string> = {};
                    distributions.forEach(d => { draft[d.category] = d.amount; });
                    setDistDraft(draft); setEditingDist(true);
                  }}
                  style={{ ...btnBase, padding: "0.28rem 0.7rem", background: "none", border: "1px dashed var(--k-divider)", color: "var(--k-fg-muted)", fontSize: "0.74rem" }}>
                  ✏️ {distributions.length === 0 ? (ar ? "تحديد التوزيع" : "Set allocation") : (ar ? "تعديل التوزيع" : "Edit allocation")}
                </button>
              )}
            </div>

            {/* Global allocation indicators */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem", marginBottom: "0.85rem" }}>
              {[
                { label: ar ? "التمويل المؤكد" : "Confirmed Funding", value: sourcesTotal, color: "#27ae60" },
                { label: ar ? "إجمالي التوزيع" : "Total Allocated", value: editingDist ? draftAllocated : totalAllocated, color: isOverAllocated || draftOver ? "#e74c3c" : "#4c8ef7" },
                { label: ar ? "غير موزّع" : "Unallocated", value: editingDist ? Math.max(0, sourcesTotal - draftAllocated) : Math.max(0, unallocated), color: (isOverAllocated || draftOver) ? "#e74c3c" : "#f39c12" },
              ].map(s => (
                <div key={s.label} style={{ background: "var(--k-bg)", borderRadius: "0.5rem", padding: "0.5rem 0.7rem" }}>
                  <div style={{ fontSize: "0.68rem", color: "var(--k-fg-faint)", marginBottom: "0.15rem" }}>{s.label}</div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: s.color, fontFamily: "'KFUPM Display', sans-serif" }}>
                    {s.value.toLocaleString()} <span style={{ fontSize: "0.7rem", fontWeight: 400 }} className="saudi-riyal-sign">{"\u20C1"}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Over-allocation warning */}
            {(isOverAllocated || draftOver) && (
              <div style={{ background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)", borderRadius: "0.5rem", padding: "0.45rem 0.75rem", fontSize: "0.78rem", color: "#e74c3c", marginBottom: "0.75rem" }}>
                ⚠ {ar
                  ? `التوزيع (${(editingDist ? draftAllocated : totalAllocated).toLocaleString()} \u20C1) يتجاوز التمويل المؤكد (${sourcesTotal.toLocaleString()} \u20C1). يرجى تعديل القيم.`
                  : `Allocation (${(editingDist ? draftAllocated : totalAllocated).toLocaleString()} \u20C1) exceeds confirmed funding (${sourcesTotal.toLocaleString()} \u20C1). Please adjust.`}
              </div>
            )}

            {/* Under-allocation hint (when something is set but not fully allocated) */}
            {!isOverAllocated && !draftOver && sourcesTotal > 0 && distributions.length > 0 && !editingDist && unallocated > 0.01 && (
              <div style={{ fontSize: "0.75rem", color: "var(--k-fg-faint)", marginBottom: "0.55rem", fontStyle: "italic" }}>
                {ar
                  ? `${unallocated.toLocaleString()} \u20C1 لم يُوزَّع بعد — يمكن تخصيصه لفئات إضافية.`
                  : `${unallocated.toLocaleString()} \u20C1 not yet allocated — it can be assigned to additional categories.`}
              </div>
            )}

            {/* Distribution table (view mode) */}
            {!editingDist && (
              distributions.length === 0 ? (
                <div style={{ fontSize: "0.84rem", color: "var(--k-fg-faint)", padding: "0.85rem 0", textAlign: "center", border: "1px dashed var(--k-divider)", borderRadius: "0.6rem" }}>
                  {ar
                    ? "لم يُحدَّد توزيع الميزانية على الفئات بعد."
                    : "No per-category budget allocation has been set yet."}
                  {isAdmin && <div style={{ marginTop: "0.3rem", fontSize: "0.76rem" }}>{ar ? "يمكن للإدارة تحديده بالضغط على «تحديد التوزيع» أعلاه." : "Admin can set it using the button above."}</div>}
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--k-divider)" }}>
                      {[ar ? "الفئة" : "Category", ar ? "الميزانية" : "Budget", ar ? "المنصرف (معتمد)" : "Spent (approved)", ar ? "المتبقي" : "Remaining"].map(h => (
                        <th key={h} style={{ padding: "0.4rem 0.6rem", color: "var(--k-fg-muted)", fontWeight: 600, textAlign: ar ? "right" : "left", fontSize: "0.75rem" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(categoryBudgets).map(([cat, budget]) => {
                      const spent = categorySpending[cat] ?? 0;
                      const rem = budget - spent;
                      return (
                        <tr key={cat} style={{ borderBottom: "1px solid var(--k-divider)" }}>
                          <td style={{ padding: "0.45rem 0.6rem", color: "var(--k-fg)", fontWeight: 600 }}>{categoryLabel(cat)}</td>
                          <td style={{ padding: "0.45rem 0.6rem", color: "var(--k-fg-muted)" }}>{budget.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></td>
                          <td style={{ padding: "0.45rem 0.6rem", color: spent > 0 ? "#f39c12" : "var(--k-fg-faint)" }}>{spent.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></td>
                          <td style={{ padding: "0.45rem 0.6rem", fontWeight: 700, color: rem < 0 ? "#e74c3c" : "#27ae60" }}>{rem.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )
            )}

            {/* Admin allocation editor (edit mode) */}
            {editingDist && canManage && (
              <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.65rem", padding: "0.85rem 1rem" }}>
                <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.55rem" }}>
                  {ar ? "حدد ميزانية كل فئة (اتركه فارغاً أو 0 لاستبعاد الفئة)" : "Set budget per category (leave blank or 0 to exclude)"}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "0.4rem 0.75rem" }}>
                  {CATEGORY_TRACKS.map(cat => (
                    <div key={cat.key} style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                      <label style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ar ? cat.ar : cat.en}
                      </label>
                      <input
                        type="number" min="0" placeholder="0"
                        value={distDraft[cat.key] ?? ""}
                        onChange={e => setDistDraft(prev => ({ ...prev, [cat.key]: e.target.value }))}
                        style={{ ...input, width: 90, textAlign: "end", padding: "0.3rem 0.5rem", fontSize: "0.8rem" }}
                      />
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", marginTop: "0.75rem", flexWrap: "wrap" }}>
                  <button onClick={handleSaveDist} disabled={distSaving || draftOver}
                    style={{ ...btnBase, padding: "0.45rem 1.1rem", background: "var(--k-teal)", color: "#fff", border: "none", fontSize: "0.8rem", opacity: (distSaving || draftOver) ? 0.55 : 1 }}>
                    {distSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}
                  </button>
                  <button onClick={() => setEditingDist(false)}
                    style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                    {ar ? "إلغاء" : "Cancel"}
                  </button>
                  {distMsg && <span style={{ fontSize: "0.76rem", color: distMsg.type === "ok" ? "var(--k-teal)" : "#e74c3c", flex: "1 1 100%" }}>{distMsg.text}</span>}
                </div>
              </div>
            )}
            {distMsg && !editingDist && (
              <div style={{ marginTop: "0.5rem", fontSize: "0.76rem", color: distMsg.type === "ok" ? "var(--k-teal)" : "#e74c3c" }}>{distMsg.text}</div>
            )}
          </div>
        );
      })()}

      {/* ── Filter / Group / Sort Toolbar (collapsible) ── */}
      {(() => {
        const hasActiveFilters = !!(filterCategory || filterPaymentType || filterPaymentStatus || filterApprovalStatus || filterResponsiblePerson);
        return (
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.75rem", overflow: "hidden" }}>
            {/* Toolbar header / toggle row */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.55rem 0.85rem", cursor: "pointer" }} onClick={() => setFilterExpanded(x => !x)}>
              <button style={{ ...btnBase, padding: "0.22rem 0.6rem", background: "none", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.72rem", borderRadius: "0.4rem" }}>
                {filterExpanded ? (ar ? "▲ إخفاء" : "▲ Hide") : (ar ? "▼ فلترة وترتيب" : "▼ Filter & Sort")}
              </button>
              {hasActiveFilters && (
                <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.12rem 0.5rem", borderRadius: "999px", background: "rgba(76,142,247,0.12)", color: "#4c8ef7" }}>
                  {ar ? "فلتر نشط" : "Active filters"}
                </span>
              )}
              <span style={{ marginInlineStart: "auto", fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>
                {displayEntries.length !== entries.length
                  ? (ar ? `${displayEntries.length} من ${entries.length} بند` : `${displayEntries.length} of ${entries.length} entries`)
                  : (ar ? `${entries.length} بند` : `${entries.length} entries`)}
              </span>
            </div>

            {filterExpanded && (
              <div style={{ borderTop: "1px solid var(--k-divider)", padding: "0.65rem 0.85rem", display: "flex", gap: "0.45rem", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{ar ? "تصفية:" : "Filter:"}</span>
                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={selectSm}>
                  <option value="">{ar ? "جميع الفئات" : "All Categories"}</option>
                  {CATEGORY_TRACKS.map(c => <option key={c.key} value={c.key}>{ar ? c.ar : c.en}</option>)}
                </select>
                <select value={filterPaymentType} onChange={e => setFilterPaymentType(e.target.value)} style={selectSm}>
                  <option value="">{ar ? "نوع الدفع" : "Payment Type"}</option>
                  {(Object.keys(PAYMENT_TYPE_META) as PaymentTypeKey[]).map(k => (
                    <option key={k} value={k}>{ar ? PAYMENT_TYPE_META[k].ar : PAYMENT_TYPE_META[k].en}</option>
                  ))}
                </select>
                <select value={filterPaymentStatus} onChange={e => setFilterPaymentStatus(e.target.value)} style={selectSm}>
                  <option value="">{ar ? "حالة الدفع" : "Payment Status"}</option>
                  <option value="paid">{ar ? "مدفوع" : "Paid"}</option>
                  <option value="not_paid">{ar ? "غير مدفوع" : "Not Paid"}</option>
                </select>
                <select value={filterApprovalStatus} onChange={e => setFilterApprovalStatus(e.target.value)} style={selectSm}>
                  <option value="">{ar ? "حالة الموافقة" : "Approval"}</option>
                  <option value="pending">{ar ? "قيد المراجعة" : "Pending"}</option>
                  <option value="approved">{ar ? "مقبول" : "Approved"}</option>
                  <option value="rejected">{ar ? "مرفوض" : "Rejected"}</option>
                </select>
                {responsiblePersonOptions.length > 0 && (
                  <select value={filterResponsiblePerson} onChange={e => setFilterResponsiblePerson(e.target.value)} style={selectSm}>
                    <option value="">{ar ? "المسؤول" : "Responsible Person"}</option>
                    {responsiblePersonOptions.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                )}

                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-muted)", whiteSpace: "nowrap", marginInlineStart: "0.4rem" }}>{ar ? "ترتيب:" : "Sort:"}</span>
                <select value={sortBy} onChange={e => setSortBy(e.target.value as SortBy)} style={selectSm}>
                  <option value="date">{ar ? "التاريخ" : "Date"}</option>
                  <option value="amount">{ar ? "تكلفة الوحدة" : "Unit Amount"}</option>
                  <option value="total">{ar ? "الإجمالي" : "Total"}</option>
                  <option value="category">{ar ? "الفئة" : "Category"}</option>
                  <option value="status">{ar ? "الحالة" : "Status"}</option>
                </select>
                <button onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
                  style={{ ...btnBase, padding: "0.28rem 0.55rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem", borderRadius: "0.4rem" }}>
                  {sortDir === "asc" ? "↑" : "↓"}
                </button>

                <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-muted)", whiteSpace: "nowrap", marginInlineStart: "0.4rem" }}>{ar ? "تجميع:" : "Group:"}</span>
                <select value={groupBy} onChange={e => setGroupBy(e.target.value as GroupBy)} style={selectSm}>
                  <option value="">{ar ? "بلا تجميع" : "None"}</option>
                  <option value="category">{ar ? "الفئة" : "Category"}</option>
                  <option value="paymentType">{ar ? "نوع الدفع" : "Payment Type"}</option>
                  <option value="approvalStatus">{ar ? "حالة الموافقة" : "Approval"}</option>
                </select>

                {hasActiveFilters && (
                  <button
                    onClick={() => { setFilterCategory(""); setFilterPaymentType(""); setFilterPaymentStatus(""); setFilterApprovalStatus(""); setFilterResponsiblePerson(""); }}
                    style={{ ...btnBase, padding: "0.28rem 0.6rem", background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.72rem", borderRadius: "0.4rem" }}>
                    {ar ? "× مسح الفلاتر" : "× Clear filters"}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* ── Finance Entries Table ── */}
      <div style={{ overflowX: "auto", borderRadius: "0.875rem", border: "1px solid var(--k-divider)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1200 }}>
          <thead>
            <tr style={{ background: "var(--k-bg-2)", borderBottom: "1px solid var(--k-divider)" }}>
              {[
                ar ? "إجراءات" : "Actions",
                ar ? "اسم البند" : "Item",
                ar ? "الفئة" : "Category",
                ar ? "الكمية" : "Qty",
                ar ? "التكلفة" : "Cost",
                ar ? "الإجمالي" : "Total",
                ar ? "نوع الدفع" : "Payment Type",
                ar ? "حالة الدفع" : "Payment Status",
                ar ? "مدفوع من" : "Paid From",
                ar ? "تفاصيل الدفع" : "Payment Details",
                ar ? "المرفق" : "Attachment",
                ar ? "أُضيف بواسطة" : "Created By",
                ar ? "آخر تحديث" : "Updated At",
              ].map(h => (
                <th key={h} style={{ padding: "0.65rem 0.85rem", fontSize: "0.68rem", fontWeight: 700, color: "var(--k-fg-muted)", textAlign: ar ? "right" : "left", whiteSpace: "nowrap", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayEntries.length === 0 ? (
              <tr>
                <td colSpan={COL_COUNT} style={{ padding: "2.5rem", textAlign: "center", color: "var(--k-fg-muted)", fontSize: "0.9rem" }}>
                  {entries.length === 0
                    ? (ar ? "لا توجد بنود مالية بعد" : "No finance entries yet")
                    : (ar ? "لا توجد نتائج مطابقة للفلاتر المحددة" : "No entries match the current filters")}
                </td>
              </tr>
            ) : (() => {
              let lastGroupKey = "";
              return displayEntries.map((entry, idx) => {
                const ptKey = (PAYMENT_TYPE_META[entry.paymentType as PaymentTypeKey] ? entry.paymentType : "direct") as PaymentTypeKey;
                const pt = PAYMENT_TYPE_META[ptKey];
                const isPaid = entry.paymentStatus === "paid" || entry.paid;
                const totalDisplay = parseFloat(entry.total ?? "0") || (parseFloat(entry.cost ?? "0") * parseFloat(entry.quantity ?? "0")) || parseFloat(entry.estimatedCost) || 0;
                const costDisplay = parseFloat(entry.cost ?? "0") || parseFloat(entry.estimatedCost) || 0;
                const paidFromMeta = entry.paidFrom ? PAYMENT_TYPE_META[entry.paidFrom as PaymentTypeKey] : null;

                const curGroupKey = getGroupKey(entry);
                const showGroupHeader = groupBy !== "" && curGroupKey !== lastGroupKey;
                if (showGroupHeader) lastGroupKey = curGroupKey;

                return (
                  <React.Fragment key={entry.id}>
                    {showGroupHeader && (
                      <tr>
                        <td colSpan={COL_COUNT} style={{ padding: "0.5rem 0.85rem", background: "var(--k-bg-2)", borderBottom: "1px solid var(--k-divider)", borderTop: idx > 0 ? "2px solid var(--k-divider)" : undefined }}>
                          <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-teal)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            {getGroupLabel(curGroupKey)}
                          </span>
                        </td>
                      </tr>
                    )}
                    <tr style={{ borderBottom: "1px solid var(--k-divider)", background: idx % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                      {/* Actions — first column */}
                      <td style={{ padding: "0.6rem 0.75rem", whiteSpace: "nowrap" }}>
                        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                          {canManage && (
                            <>
                              <button onClick={() => openEditModal(entry)}
                                style={{ ...btnBase, padding: "0.28rem 0.55rem", background: "rgba(76,142,247,0.1)", border: "1px solid rgba(76,142,247,0.3)", color: "#4c8ef7", fontSize: "0.72rem", borderRadius: "0.4rem" }}>
                                {ar ? "تعديل" : "Edit"}
                              </button>
                              <button onClick={() => handleDelete(entry)} disabled={updatingId === entry.id}
                                style={{ ...btnBase, padding: "0.28rem 0.55rem", background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.72rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}>
                                {ar ? "حذف" : "Del"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", fontWeight: 600, maxWidth: 160 }}>{entry.itemName}</td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{categoryLabel(entry.category)}</td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{entry.quantity}</td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.85rem", color: "var(--k-fg)", whiteSpace: "nowrap" }}>{costDisplay.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", whiteSpace: "nowrap", fontWeight: 700 }}>{totalDisplay.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span></td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: 600, padding: "0.18rem 0.5rem", borderRadius: "999px", background: pt.bg, color: pt.color }}>
                          {ar ? pt.ar : pt.en}
                        </span>
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                        <span style={{ fontSize: "0.78rem", fontWeight: 600, color: isPaid ? "#27ae60" : "#e74c3c" }}>
                          {isPaid ? (ar ? "✅ مدفوع" : "✅ Paid") : (ar ? "❌ غير مدفوع" : "❌ Not Paid")}
                        </span>
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                        {paidFromMeta ? (
                          <span style={{ fontSize: "0.7rem", fontWeight: 600, padding: "0.18rem 0.5rem", borderRadius: "999px", background: paidFromMeta.bg, color: paidFromMeta.color }}>
                            {ar ? paidFromMeta.ar : paidFromMeta.en}
                          </span>
                        ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.78rem" }}>—</span>}
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.78rem", color: "var(--k-fg-muted)", maxWidth: 180 }}>
                        {entry.paidFrom === "university" ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
                            {entry.recipientName && <span><strong>{ar ? "المستفيد:" : "Recipient:"}</strong> {entry.recipientName}</span>}
                            {entry.iban && <span style={{ fontFamily: "monospace", fontSize: "0.7rem" }}>{entry.iban}</span>}
                          </div>
                        ) : entry.responsiblePerson ? (
                          <span><strong>{ar ? "المسؤول:" : "Resp:"}</strong> {entry.responsiblePerson}</span>
                        ) : "—"}
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                        {entry.attachmentUrl ? (
                          <a href={entry.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--k-teal)", fontSize: "0.82rem" }}>
                            {ar ? "عرض" : "View"}
                          </a>
                        ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>—</span>}
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap", fontSize: "0.75rem", color: "var(--k-fg-faint)" }}>
                        {entry.createdByUserId ? `#${entry.createdByUserId}` : "—"}
                      </td>
                      <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap", fontSize: "0.75rem", color: "var(--k-fg-faint)" }}>
                        {formatDate(entry.updatedAt)}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              });
            })()}
          </tbody>
        </table>
      </div>

      {/* ── Add / Edit Modal ── */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 640, display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "92vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>
              {editingId !== null ? (ar ? "تعديل بند مالي" : "Edit Finance Entry") : (ar ? "إضافة بند مالي" : "Add Finance Entry")}
            </h3>

            {editingId === null && (
              <div style={{ background: "rgba(243,156,18,0.08)", border: "1px solid rgba(243,156,18,0.35)", borderRadius: "0.65rem", padding: "0.75rem 1rem", display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                <span style={{ fontSize: "1.05rem", lineHeight: 1 }}>⚠️</span>
                <div style={{ fontSize: "0.82rem", color: "var(--k-fg)", lineHeight: 1.55 }}>
                  {ar
                    ? "تنبيه: يجب الاحتفاظ بنسختين من كل فاتورة — نسخة رقمية يتم رفعها هنا، ونسخة ورقية تُسلَّم لقائد المبادرة في موعد أقصاه أسبوع من تاريخ الصرف."
                    : "Important: Every invoice requires two copies — a digital copy uploaded here, and a physical copy delivered to the initiative leader within one week of the expense."}
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "اسم البند *" : "Item Name *"}</label>
                <input style={input} value={form.itemName} onChange={e => setForm(f => ({ ...f, itemName: e.target.value }))} placeholder={ar ? "إيجار القاعة" : "Venue rental"} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الفئة/المسار *" : "Category/Track *"}</label>
                <select style={input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option value="">{ar ? "— اختر —" : "— Select —"}</option>
                  {CATEGORY_TRACKS.map(c => <option key={c.key} value={c.key}>{ar ? c.ar : c.en}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الكمية *" : "Quantity *"}</label>
                <input style={input} type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="1" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "التكلفة للوحدة *" : "Cost per Unit *"} (<span className="saudi-riyal-sign">{"\u20C1"}</span>)</label>
                <input style={input} type="number" min="0" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="500" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الإجمالي (محسوب)" : "Total (auto)"}</label>
                <div style={{ ...input, background: "var(--k-bg-2)", display: "flex", alignItems: "center", color: "var(--k-teal)", fontWeight: 700 }}>
                  {liveTotal.toLocaleString()} <span className="saudi-riyal-sign">{"\u20C1"}</span>
                </div>
              </div>
            </div>

            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.5rem" }}>{ar ? "نوع الدفع *" : "Payment Type *"}</label>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {(Object.keys(PAYMENT_TYPE_META) as PaymentTypeKey[]).map(key => {
                  const m = PAYMENT_TYPE_META[key];
                  const checked = form.paymentType === key;
                  return (
                    <label key={key} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", padding: "0.65rem 0.8rem", border: `1px solid ${checked ? m.color : "var(--k-border)"}`, background: checked ? m.bg : "var(--k-bg)", borderRadius: "0.55rem", cursor: "pointer" }}>
                      <input type="radio" name="paymentType" checked={checked} onChange={() => setForm(f => ({ ...f, paymentType: key }))} style={{ marginTop: "0.2rem" }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.85rem", fontWeight: 700, color: m.color, marginBottom: "0.2rem" }}>{ar ? m.ar : m.en}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)", lineHeight: 1.5 }}>{ar ? m.descriptionAr : m.descriptionEn}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "حالة الدفع" : "Payment Status"}</label>
                <select style={input} value={form.paymentStatus} onChange={e => {
                  const next = e.target.value as "paid" | "not_paid";
                  setForm(f => next === "not_paid"
                    ? { ...f, paymentStatus: next, attachmentUrl: "", iban: "", recipientName: "", responsiblePerson: "" }
                    : { ...f, paymentStatus: next });
                }}>
                  <option value="not_paid">{ar ? "غير مدفوع" : "Not Paid"}</option>
                  <option value="paid">{ar ? "مدفوع" : "Paid"}</option>
                </select>
              </div>
              {form.paymentStatus === "paid" && (
                <div>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "مدفوع من *" : "Paid From *"}</label>
                  <select style={input} value={form.paidFrom} onChange={e => setForm(f => ({ ...f, paidFrom: e.target.value as PaymentTypeKey, attachmentUrl: "", iban: "", recipientName: "", responsiblePerson: "" }))}>
                    {(Object.keys(PAYMENT_TYPE_META) as PaymentTypeKey[]).map(k => (
                      <option key={k} value={k}>{ar ? PAYMENT_TYPE_META[k].ar : PAYMENT_TYPE_META[k].en}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {form.paymentStatus === "paid" && (
              <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "0.6rem", padding: "0.85rem 1rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                {form.paidFrom === "university" ? (
                  <>
                    <div>
                      <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الآيبان (IBAN) *" : "IBAN *"}</label>
                      <input style={input} value={form.iban} onChange={e => setForm(f => ({ ...f, iban: e.target.value }))} placeholder="SA00 0000 0000 0000 0000 0000" />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "اسم المستفيد *" : "Recipient Name *"}</label>
                      <input style={input} value={form.recipientName} onChange={e => setForm(f => ({ ...f, recipientName: e.target.value }))} placeholder={ar ? "اسم المورد كما في الآيبان" : "Beneficiary as shown on IBAN"} />
                    </div>
                  </>
                ) : (
                  <div>
                    <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الشخص المسؤول *" : "Responsible Person *"}</label>
                    <input style={input} value={form.responsiblePerson} onChange={e => setForm(f => ({ ...f, responsiblePerson: e.target.value }))} placeholder={ar ? "اسم من قام بالصرف" : "Who paid"} />
                  </div>
                )}
                <div>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>
                    {form.paidFrom === "university"
                      ? (ar ? "نموذج الإذن الموقّع *" : "Signed Authorization Form *")
                      : form.paidFrom === "custody"
                        ? (ar ? "إيصال العهدة *" : "Custody Slip *")
                        : (ar ? "الفاتورة *" : "Invoice *")}
                  </label>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                    <input type="file" onChange={handleAttachmentSelect} disabled={isUploading} style={{ flex: "1 1 220px", fontSize: "0.82rem" }} />
                    {isUploading && <span style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)" }}>{ar ? "جاري الرفع…" : "Uploading…"}</span>}
                    {form.attachmentUrl && !isUploading && (
                      <a href={form.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem", color: "var(--k-teal)" }}>
                        {ar ? "عرض الملف الحالي" : "View current file"}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {formError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{formError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => { setShowAddModal(false); setEditingId(null); }} style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button onClick={handleSubmitEntry} disabled={formSubmitting || isUploading} style={{ ...btnBase, padding: "0.6rem 1.4rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", opacity: (formSubmitting || isUploading) ? 0.7 : 1 }}>
                {formSubmitting ? (ar ? "جاري الحفظ…" : "Saving…") : (editingId !== null ? (ar ? "حفظ" : "Save") : (ar ? "إضافة" : "Add"))}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
