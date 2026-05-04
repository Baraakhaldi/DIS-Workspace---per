import React, { useEffect, useMemo, useState } from "react";
import type { ApiInitiativeDashboard, ApiFinanceEntry, ApiBudgetSource } from "@/lib/api";
import {
  fetchDashboardFinance,
  createFinanceEntry,
  updateFinanceEntry,
  deleteFinanceEntry,
  fetchBudgetSources,
  adminSetFinanceSheetUrl,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { useUpload } from "@workspace/object-storage-web";
import { canManageFinance, canApproveFinance, canEditFinanceSheet } from "./permissions";

const SOURCE_TYPE_META: Record<string, { ar: string; en: string; color: string }> = {
  deanship:    { ar: "العمادة",   en: "Deanship",    color: "#27ae60" },
  sponsorship: { ar: "راعٍ",      en: "Sponsorship", color: "#e87c3e" },
  other:       { ar: "أخرى",      en: "Other",       color: "#9b59b6" },
};

const CATEGORY_TRACKS = [
  { key: "marketing", ar: "التسويق", en: "Marketing" },
  { key: "operations", ar: "العمليات", en: "Operations" },
  { key: "logistics", ar: "اللوجستيات", en: "Logistics" },
  { key: "finance", ar: "المالية", en: "Finance" },
  { key: "public_relations", ar: "العلاقات العامة", en: "Public Relations" },
  { key: "tech", ar: "التقنية", en: "Tech" },
  { key: "event_design", ar: "تصميم الفعاليات", en: "Event Design" },
  { key: "sponsorship", ar: "الرعاية", en: "Sponsorship" },
  { key: "ticketing", ar: "التذاكر", en: "Ticketing" },
  { key: "volunteer_management", ar: "إدارة المتطوعين", en: "Volunteer Management" },
  { key: "media", ar: "الإعلام", en: "Media" },
  { key: "content", ar: "المحتوى", en: "Content" },
  { key: "partnerships", ar: "الشراكات", en: "Partnerships" },
  { key: "other", ar: "أخرى", en: "Other" },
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

export default function FinanceSection({ dashboard, userRole }: FinanceProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [entries, setEntries] = useState<ApiFinanceEntry[]>([]);
  const [sources, setSources] = useState<ApiBudgetSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EntryFormState>(emptyForm());
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectEntryId, setRejectEntryId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Finance sheet URL editing (admin only)
  const [editingSheetUrl, setEditingSheetUrl] = useState(false);
  const [sheetUrlInput, setSheetUrlInput] = useState(dashboard.financeSheetUrl ?? "");
  const [sheetUrlSaving, setSheetUrlSaving] = useState(false);
  const [sheetUrlMsg, setSheetUrlMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const canManage = canManageFinance(userRole);
  const canApprove = canApproveFinance(userRole);
  const canEditSheet = canEditFinanceSheet(userRole);

  const { uploadFile, isUploading } = useUpload({
    onError: (err) => setFormError(err.message),
  });

  useEffect(() => {
    Promise.all([
      fetchDashboardFinance(dashboard.id).then(setEntries),
      fetchBudgetSources(dashboard.id).then(setSources).catch(() => { /* sources optional */ }),
    ])
      .catch(() => setError(ar ? "تعذّر تحميل بيانات الميزانية" : "Failed to load finance data"))
      .finally(() => setLoading(false));
  }, [dashboard.id]);

  const sourcesTotal = sources
    .filter(s => s.approvalStatus === "approved")
    .reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
  const sourcesPendingCount = sources.filter(s => s.approvalStatus === "pending").length;
  const initiativeBudget = parseFloat(dashboard.initiativeBudget ?? "0") || 0;
  const totalBudget = sourcesTotal > 0 ? sourcesTotal : initiativeBudget;
  const totalEstimated = entries.reduce((sum, e) => sum + (parseFloat(e.total ?? "0") || (parseFloat(e.cost ?? "0") * parseFloat(e.quantity ?? "0")) || parseFloat(e.estimatedCost) || 0), 0);
  const totalSpent = entries.filter(e => e.paymentStatus === "paid" || e.paid).reduce((sum, e) => sum + (parseFloat(e.total ?? "0") || parseFloat(e.estimatedCost) || 0), 0);
  const remaining = totalBudget > 0 ? totalBudget - totalEstimated : 0;

  const liveTotal = useMemo(() => {
    const q = parseFloat(form.quantity); const c = parseFloat(form.cost);
    return Number.isFinite(q) && Number.isFinite(c) ? q * c : 0;
  }, [form.quantity, form.cost]);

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
        ? (f.paidFrom === "university"
            ? "يجب رفع نموذج الإذن الموقّع"
            : f.paidFrom === "custody" ? "يجب رفع إيصال العهدة" : "يجب رفع الفاتورة")
        : (f.paidFrom === "university"
            ? "Authorization form upload is required"
            : f.paidFrom === "custody" ? "Custody slip upload is required" : "Invoice upload is required");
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
    if (result?.objectPath) {
      setForm(f => ({ ...f, attachmentUrl: result.objectPath }));
    }
    e.target.value = "";
  }

  async function handleSetSheetUrl() {
    setSheetUrlSaving(true);
    setSheetUrlMsg(null);
    try {
      const urlVal = sheetUrlInput.trim() || null;
      await adminSetFinanceSheetUrl(dashboard.id, urlVal);
      setEditingSheetUrl(false);
      setSheetUrlMsg({ type: "ok", text: ar ? "تم حفظ رابط الملف" : "Sheet URL saved" });
    } catch (e) {
      setSheetUrlMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setSheetUrlSaving(false);
      setTimeout(() => setSheetUrlMsg(null), 4000);
    }
  }

  async function handleDelete(entry: ApiFinanceEntry) {
    const ok = window.confirm(ar
      ? `هل أنت متأكد من حذف «${entry.itemName}»؟ سيُحذف من جدول Airtable أيضاً.`
      : `Delete "${entry.itemName}"? This will also remove it from the Airtable sheet.`);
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

  async function handleApprove(entry: ApiFinanceEntry) {
    setUpdatingId(entry.id);
    try {
      const updated = await updateFinanceEntry(dashboard.id, entry.id, { approvalStatus: "approved" });
      setEntries(prev => prev.map(e => e.id === entry.id ? updated : e));
    } catch {}
    setUpdatingId(null);
  }

  function handleRejectOpen(entry: ApiFinanceEntry) {
    setRejectEntryId(entry.id);
    setRejectReason("");
    setShowRejectModal(true);
  }

  async function handleRejectSubmit() {
    if (!rejectEntryId) return;
    setRejectSubmitting(true);
    try {
      const updated = await updateFinanceEntry(dashboard.id, rejectEntryId, {
        approvalStatus: "rejected",
        rejectionReason: rejectReason,
      });
      setEntries(prev => prev.map(e => e.id === rejectEntryId ? updated : e));
      setShowRejectModal(false);
    } catch {}
    setRejectSubmitting(false);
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
    { label: ar ? "إجمالي الميزانية" : "Total Budget", value: totalBudget > 0 ? `${totalBudget.toLocaleString()} ${ar ? "ريال" : "SAR"}` : "—", color: "#4c8ef7" },
    { label: ar ? "إجمالي البنود" : "Total Items", value: `${totalEstimated.toLocaleString()} ${ar ? "ريال" : "SAR"}`, color: "var(--k-teal)" },
    { label: ar ? "المدفوع فعليًا" : "Paid So Far", value: `${totalSpent.toLocaleString()} ${ar ? "ريال" : "SAR"}`, color: "#f39c12" },
    { label: ar ? "المتبقي" : "Remaining", value: totalBudget > 0 ? `${remaining.toLocaleString()} ${ar ? "ريال" : "SAR"}` : "—", color: remaining >= 0 ? "#27ae60" : "#e74c3c" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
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
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {/* Open Finance Sheet button */}
            {dashboard.financeSheetUrl ? (
              <a
                href={dashboard.financeSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "rgba(39,174,96,0.1)", border: "1px solid rgba(39,174,96,0.35)", color: "#27ae60", fontSize: "0.88rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                📊 {ar ? "فتح ملف المالية" : "Open Finance Sheet"}
              </a>
            ) : (
              <span style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", alignSelf: "center", padding: "0 0.25rem" }}>
                {ar ? "لم يُربط ملف المالية بعد" : "No finance sheet linked yet"}
              </span>
            )}
            {canManage && (
              <button onClick={openAddModal}
                style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}>
                + {ar ? "إضافة بند" : "Add Entry"}
              </button>
            )}
          </div>
          {/* Admin: Edit Sheet URL inline */}
          {canEditSheet && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", alignItems: "flex-end" }}>
              {editingSheetUrl ? (
                <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                  <input
                    value={sheetUrlInput}
                    onChange={e => setSheetUrlInput(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/…"
                    style={{ ...input, width: 280, fontSize: "0.8rem", padding: "0.4rem 0.65rem" }}
                  />
                  <button onClick={handleSetSheetUrl} disabled={sheetUrlSaving}
                    style={{ ...btnBase, padding: "0.4rem 0.8rem", background: "var(--k-teal)", color: "#fff", border: "none", fontSize: "0.78rem", opacity: sheetUrlSaving ? 0.65 : 1 }}>
                    {sheetUrlSaving ? "…" : (ar ? "حفظ" : "Save")}
                  </button>
                  <button onClick={() => setEditingSheetUrl(false)}
                    style={{ ...btnBase, padding: "0.4rem 0.7rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}>
                    {ar ? "إلغاء" : "Cancel"}
                  </button>
                </div>
              ) : (
                <button onClick={() => { setSheetUrlInput(dashboard.financeSheetUrl ?? ""); setEditingSheetUrl(true); }}
                  style={{ ...btnBase, padding: "0.32rem 0.75rem", background: "none", border: "1px dashed var(--k-divider)", color: "var(--k-fg-muted)", fontSize: "0.74rem" }}>
                  ✏️ {ar ? "تعديل رابط ملف المالية" : "Edit Sheet URL"}
                </button>
              )}
              {sheetUrlMsg && (
                <span style={{ fontSize: "0.73rem", color: sheetUrlMsg.type === "ok" ? "var(--k-teal)" : "#e74c3c" }}>
                  {sheetUrlMsg.text}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.85rem" }}>
        {statCards.map(card => (
          <div key={card.label} style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.875rem", padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-faint)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.4rem" }}>{card.label}</div>
            <div style={{ fontSize: "1.3rem", fontWeight: 800, color: card.color, fontFamily: "'KFUPM Display', sans-serif" }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Budget Sources Breakdown */}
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
              : "No funding sources have been registered yet. They will appear here once added by the admin."}
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.6rem", marginBottom: "0.75rem" }}>
              {sources.map(src => {
                const meta = SOURCE_TYPE_META[src.sourceType] ?? SOURCE_TYPE_META.other;
                const amt = parseFloat(src.amount) || 0;
                return (
                  <div key={src.id} style={{ background: "var(--k-bg)", border: `1px solid ${meta.color}40`, borderRadius: "0.65rem", padding: "0.7rem 0.85rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.35rem" }}>
                      <span style={{ fontSize: "0.66rem", fontWeight: 700, padding: "0.12rem 0.5rem", borderRadius: "999px", background: `${meta.color}22`, color: meta.color }}>
                        {ar ? meta.ar : meta.en}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--k-fg)", marginBottom: "0.25rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {src.sourceName}
                    </div>
                    <div style={{ fontSize: "1rem", fontWeight: 800, color: meta.color, fontFamily: "'KFUPM Display', sans-serif" }}>
                      {amt.toLocaleString()} {ar ? "ريال" : "SAR"}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ padding: "0.6rem 0.95rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.55rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-teal)" }}>
                  {ar ? "إجمالي التمويل المعتمد" : "Total Confirmed Funding"}
                </span>
                <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--k-teal)", fontFamily: "'KFUPM Display', sans-serif" }}>
                  {sourcesTotal.toLocaleString()} {ar ? "ريال" : "SAR"}
                </span>
              </div>
              {sourcesPendingCount > 0 && (
                <div style={{ fontSize: "0.72rem", color: "#f39c12", marginTop: "0.25rem" }}>
                  {ar
                    ? `${sourcesPendingCount} مصدر قيد المراجعة — لا يُحتسب في الإجمالي حتى الاعتماد`
                    : `${sourcesPendingCount} source(s) pending approval — not counted until approved`}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div style={{ overflowX: "auto", borderRadius: "0.875rem", border: "1px solid var(--k-divider)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1100 }}>
          <thead>
            <tr style={{ background: "var(--k-bg-2)", borderBottom: "1px solid var(--k-divider)" }}>
              {[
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
                ar ? "حالة الموافقة" : "Approval",
                ar ? "إجراءات" : "Actions",
              ].map(h => (
                <th key={h} style={{ padding: "0.65rem 0.85rem", fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-muted)", textAlign: ar ? "right" : "left", whiteSpace: "nowrap", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={12} style={{ padding: "2.5rem", textAlign: "center", color: "var(--k-fg-muted)", fontSize: "0.9rem" }}>
                  {ar ? "لا توجد بنود مالية بعد" : "No finance entries yet"}
                </td>
              </tr>
            ) : entries.map((entry, idx) => {
              const ptKey = (PAYMENT_TYPE_META[entry.paymentType as PaymentTypeKey] ? entry.paymentType : "direct") as PaymentTypeKey;
              const pt = PAYMENT_TYPE_META[ptKey];
              const ap = APPROVAL_STATUS[entry.approvalStatus] ?? APPROVAL_STATUS.pending;
              const isPaid = entry.paymentStatus === "paid" || entry.paid;
              const totalDisplay = parseFloat(entry.total ?? "0") || (parseFloat(entry.cost ?? "0") * parseFloat(entry.quantity ?? "0")) || parseFloat(entry.estimatedCost) || 0;
              const costDisplay = parseFloat(entry.cost ?? "0") || parseFloat(entry.estimatedCost) || 0;
              const paidFromMeta = entry.paidFrom ? PAYMENT_TYPE_META[entry.paidFrom as PaymentTypeKey] : null;
              return (
                <tr key={entry.id} style={{ borderBottom: "1px solid var(--k-divider)", background: idx % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", fontWeight: 600, maxWidth: 180 }}>{entry.itemName}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{categoryLabel(entry.category)}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{entry.quantity}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.85rem", color: "var(--k-fg)", whiteSpace: "nowrap" }}>{costDisplay.toLocaleString()} {ar ? "ر" : "SAR"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", whiteSpace: "nowrap", fontWeight: 700 }}>{totalDisplay.toLocaleString()} {ar ? "ر" : "SAR"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.55rem", borderRadius: "999px", background: pt.bg, color: pt.color }}>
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
                      <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.18rem 0.5rem", borderRadius: "999px", background: paidFromMeta.bg, color: paidFromMeta.color }}>
                        {ar ? paidFromMeta.ar : paidFromMeta.en}
                      </span>
                    ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.78rem" }}>—</span>}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.78rem", color: "var(--k-fg-muted)", maxWidth: 200 }}>
                    {entry.paidFrom === "university" ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
                        {entry.recipientName && <span><strong>{ar ? "المستفيد:" : "Recipient:"}</strong> {entry.recipientName}</span>}
                        {entry.iban && <span style={{ fontFamily: "monospace", fontSize: "0.72rem" }}>{entry.iban}</span>}
                      </div>
                    ) : entry.responsiblePerson ? (
                      <span><strong>{ar ? "المسؤول:" : "Responsible:"}</strong> {entry.responsiblePerson}</span>
                    ) : "—"}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    {entry.attachmentUrl ? (
                      <a href={entry.attachmentUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--k-teal)", fontSize: "0.82rem" }}>
                        {ar ? "عرض" : "View"}
                      </a>
                    ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>—</span>}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.55rem", borderRadius: "999px", background: ap.bg, color: ap.color }}>
                      {ar ? ap.ar : ap.en}
                    </span>
                    {entry.rejectionReason && (
                      <div title={entry.rejectionReason} style={{ fontSize: "0.7rem", color: "#e74c3c", marginTop: "0.25rem", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {entry.rejectionReason}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                      {canManage && (
                        <>
                          <button
                            onClick={() => openEditModal(entry)}
                            style={{ ...btnBase, padding: "0.3rem 0.6rem", background: "rgba(76,142,247,0.1)", border: "1px solid rgba(76,142,247,0.3)", color: "#4c8ef7", fontSize: "0.74rem", borderRadius: "0.4rem" }}>
                            {ar ? "تعديل" : "Edit"}
                          </button>
                          <button
                            onClick={() => handleDelete(entry)}
                            disabled={updatingId === entry.id}
                            style={{ ...btnBase, padding: "0.3rem 0.6rem", background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.74rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}>
                            {ar ? "حذف" : "Delete"}
                          </button>
                        </>
                      )}
                      {canApprove && entry.approvalStatus === "pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(entry)}
                            disabled={updatingId === entry.id}
                            style={{ ...btnBase, padding: "0.3rem 0.6rem", background: "rgba(39,174,96,0.12)", border: "1px solid rgba(39,174,96,0.35)", color: "#27ae60", fontSize: "0.74rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}>
                            {ar ? "قبول" : "Approve"}
                          </button>
                          <button
                            onClick={() => handleRejectOpen(entry)}
                            disabled={updatingId === entry.id}
                            style={{ ...btnBase, padding: "0.3rem 0.6rem", background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.74rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}>
                            {ar ? "رفض" : "Reject"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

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
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "التكلفة للوحدة (ريال) *" : "Cost per Unit (SAR) *"}</label>
                <input style={input} type="number" min="0" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="500" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الإجمالي (محسوب)" : "Total (auto)"}</label>
                <div style={{ ...input, background: "var(--k-bg-2)", display: "flex", alignItems: "center", color: "var(--k-teal)", fontWeight: 700 }}>
                  {liveTotal.toLocaleString()} {ar ? "ريال" : "SAR"}
                </div>
              </div>
            </div>

            {/* Payment Type — radios with explanations */}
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

            {/* Payment Status */}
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

            {/* Conditional Paid-From fields */}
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

      {showRejectModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowRejectModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: "1.1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "#e74c3c", fontSize: "1.15rem" }}>
              {ar ? "رفض البند المالي" : "Reject Finance Entry"}
            </h3>
            <div>
              <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>
                {ar ? "سبب الرفض (اختياري)" : "Rejection Reason (optional)"}
              </label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder={ar ? "يرجى توضيح سبب الرفض…" : "Please explain the reason…"}
                rows={3}
                style={{ width: "100%", padding: "0.6rem 0.8rem", border: "1px solid var(--k-border)", borderRadius: "0.5rem", background: "var(--k-bg)", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", outline: "none", boxSizing: "border-box", resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowRejectModal(false)} style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button onClick={handleRejectSubmit} disabled={rejectSubmitting} style={{ ...btnBase, padding: "0.6rem 1.4rem", background: "rgba(231,76,60,0.15)", border: "1px solid rgba(231,76,60,0.4)", color: "#e74c3c", fontSize: "0.88rem", opacity: rejectSubmitting ? 0.6 : 1 }}>
                {rejectSubmitting ? (ar ? "جاري الرفض…" : "Rejecting…") : (ar ? "تأكيد الرفض" : "Confirm Reject")}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
