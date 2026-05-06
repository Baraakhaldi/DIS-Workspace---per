import React, { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import type {
  ApiInitiativeDashboard,
  ApiFinanceEntry,
  ApiInitiativeLog,
  ApiBudgetSource,
  EventLifecycleStage,
  ApiDeliverable,
} from "@/lib/api";
import {
  fetchDashboardFinanceAdmin,
  adminApproveFiance,
  adminRejectFinance,
  adminUpdateInitiativeStatus,
  adminToggleLock,
  adminMarkReviewed,
  adminAddSupervisionNote,
  fetchDashboardLogsAdmin,
  adminCreateFinanceEntry,
  createInitiativeAlert,
  createInitiativeResource,
  adminSetEventLifecycle,
  fetchBudgetSources,
  adminCreateBudgetSource,
  adminUpdateBudgetSource,
  adminDeleteBudgetSource,
  adminSyncFinanceSheet,
  fetchDeliverables,
  adminCreateDeliverable,
  adminUpdateDeliverable,
  adminDeleteDeliverable,
  type FinanceSheetSyncResult,
} from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA } from "./placeholder-data";

const LIFECYCLE_OPTIONS: { value: EventLifecycleStage; ar: string; en: string; color: string; icon: string }[] = [
  { value: "before_event", ar: "ما قبل الحدث",      en: "Before Event", color: "#3498db", icon: "📋" },
  { value: "during_event", ar: "خلال فترة الحدث",  en: "During Event", color: "#f39c12", icon: "🎯" },
  { value: "after_event",  ar: "ما بعد الحدث",      en: "After Event",  color: "#9b59b6", icon: "📊" },
];

const BUDGET_SOURCE_TYPES: { value: ApiBudgetSource["sourceType"]; ar: string; en: string; color: string }[] = [
  { value: "deanship",    ar: "العمادة",   en: "Deanship",    color: "#27ae60" },
  { value: "sponsorship", ar: "راعٍ",      en: "Sponsorship", color: "#e87c3e" },
  { value: "other",       ar: "أخرى",      en: "Other",       color: "#9b59b6" },
];


interface AdminSectionProps {
  dashboard: ApiInitiativeDashboard;
  onDashboardUpdated: (next: Partial<ApiInitiativeDashboard>) => void;
}

const STATUS_OPTIONS = [
  { value: "قيد المراجعة", ar: "قيد المراجعة", en: "Under Review", color: "#f39c12" },
  { value: "مقبولة",       ar: "مقبولة",       en: "Accepted",     color: "#2ecc71" },
  { value: "مرفوضة",       ar: "مرفوضة",       en: "Rejected",     color: "#e74c3c" },
];

const FINANCE_CATEGORIES = [
  { key: "operations",   ar: "العمليات",   en: "Operations" },
  { key: "marketing",    ar: "التسويق",    en: "Marketing" },
  { key: "logistics",    ar: "اللوجستيات", en: "Logistics" },
  { key: "tech",         ar: "التقنية",    en: "Tech" },
  { key: "media",        ar: "الإعلام",    en: "Media" },
  { key: "venue",        ar: "المكان",     en: "Venue" },
  { key: "hospitality",  ar: "الضيافة",    en: "Hospitality" },
  { key: "other",        ar: "أخرى",       en: "Other" },
];

const RESOURCE_CATEGORIES = [
  { key: "official",   ar: "رسمي",       en: "Official" },
  { key: "policy",     ar: "سياسة",      en: "Policy" },
  { key: "template",   ar: "نموذج",      en: "Template" },
  { key: "guideline",  ar: "إرشادات",    en: "Guideline" },
  { key: "reference",  ar: "مرجع",       en: "Reference" },
];

const btnBase: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  cursor: "pointer",
  borderRadius: "0.55rem",
  fontWeight: 700,
  transition: "all 0.15s",
};

const card: React.CSSProperties = {
  background: "var(--k-bg-2)",
  border: "1px solid var(--k-divider)",
  borderRadius: "1rem",
  padding: "1.25rem",
};

const sectionTitle: React.CSSProperties = {
  fontFamily: "'KFUPM Display', sans-serif",
  fontWeight: 800,
  fontSize: "1rem",
  color: "var(--k-fg)",
  marginBottom: "0.85rem",
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.55rem 0.75rem",
  background: "var(--k-bg)",
  border: "1px solid var(--k-border)",
  borderRadius: "0.5rem",
  color: "var(--k-fg)",
  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  fontSize: "0.84rem",
  boxSizing: "border-box" as const,
};

const labelStyle: React.CSSProperties = {
  fontSize: "0.74rem",
  fontWeight: 700,
  color: "var(--k-fg-muted)",
  marginBottom: "0.3rem",
  display: "block",
};

function fmtSAR(amount: number, ar: boolean): string {
  const fmt = ar
    ? new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 0 }).format(amount)
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
  return ar ? `${fmt} ريال` : `SAR ${fmt}`;
}

function num(s: string | null | undefined): number {
  if (!s) return 0;
  const n = Number(String(s).replace(/[^\d.\-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export default function AdminSection({ dashboard, onDashboardUpdated }: AdminSectionProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  // ─── Event lifecycle (Before/During/After event) ───
  const [lifecycle, setLifecycle] = useState<EventLifecycleStage>(dashboard.eventLifecycle ?? "before_event");
  const [lifecycleSaving, setLifecycleSaving] = useState(false);
  const [lifecycleMsg, setLifecycleMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // ─── Initiative review status ───
  const [status, setStatus] = useState(dashboard.initiativeStatus ?? "قيد المراجعة");
  const [statusSaving, setStatusSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [locked, setLocked] = useState(dashboard.editingLocked ?? false);
  const [lockSaving, setLockSaving] = useState(false);

  const [reviewedAt, setReviewedAt] = useState(dashboard.reviewedAt ?? null);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [lockMsg, setLockMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [supervisionDraft, setSupervisionDraft] = useState(dashboard.adminNotes ?? "");
  const [supervisionSaving, setSupervisionSaving] = useState(false);
  const [supervisionMsg, setSupervisionMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [financeMsg, setFinanceMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Resync local state when parent dashboard updates externally (e.g. another admin edited it).
  useEffect(() => {
    setStatus(dashboard.initiativeStatus ?? "قيد المراجعة");
    setLocked(dashboard.editingLocked ?? false);
    setReviewedAt(dashboard.reviewedAt ?? null);
    setSupervisionDraft(dashboard.adminNotes ?? "");
    setLifecycle(dashboard.eventLifecycle ?? "before_event");
  }, [dashboard.initiativeStatus, dashboard.editingLocked, dashboard.reviewedAt, dashboard.adminNotes, dashboard.eventLifecycle]);

  // ─── Finance approvals ───
  const [financeEntries, setFinanceEntries] = useState<ApiFinanceEntry[]>([]);
  const [financeLoading, setFinanceLoading] = useState(true);
  const [financeBusyId, setFinanceBusyId] = useState<number | null>(null);
  const [rejectDraft, setRejectDraft] = useState<Record<number, string>>({});

  // ─── Add official budget item ───
  const [budgetItem, setBudgetItem] = useState("");
  const [budgetCat, setBudgetCat] = useState("operations");
  const [budgetQty, setBudgetQty] = useState("1");
  const [budgetCost, setBudgetCost] = useState("");
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetMsg, setBudgetMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // ─── Airtable sync ───
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<FinanceSheetSyncResult | null>(null);
  const [syncError, setSyncError] = useState("");

  // ─── Budget sources (Deanship / Sponsorship / Other) ───
  const [sources, setSources] = useState<ApiBudgetSource[]>([]);
  const [sourcesLoading, setSourcesLoading] = useState(true);
  const [srcType, setSrcType] = useState<ApiBudgetSource["sourceType"]>("deanship");
  const [srcName, setSrcName] = useState("");
  const [srcAmount, setSrcAmount] = useState("");
  const [srcSaving, setSrcSaving] = useState(false);
  const [srcMsg, setSrcMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [srcDeletingId, setSrcDeletingId] = useState<number | null>(null);
  const [srcEditingId, setSrcEditingId] = useState<number | null>(null);
  const [srcEditDraft, setSrcEditDraft] = useState<{ sourceType: ApiBudgetSource["sourceType"]; sourceName: string; amount: string }>({ sourceType: "deanship", sourceName: "", amount: "" });
  const [srcEditSaving, setSrcEditSaving] = useState(false);


  // ─── Add official alert ───
  const [alertAr, setAlertAr] = useState("");
  const [alertEn, setAlertEn] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"info" | "warning" | "critical">("warning");
  const [alertScope, setAlertScope] = useState<"general" | "track" | "finance" | "timeline">("general");
  const [alertScopeKey, setAlertScopeKey] = useState("");
  const [alertSaving, setAlertSaving] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // ─── Add official resource ───
  const [resTitleAr, setResTitleAr] = useState("");
  const [resTitleEn, setResTitleEn] = useState("");
  const [resDesc, setResDesc] = useState("");
  const [resCat, setResCat] = useState("official");
  const [resUrl, setResUrl] = useState("");
  const [resSaving, setResSaving] = useState(false);
  const [resMsg, setResMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // ─── Deliverables management ───
  const [deliverables, setDeliverables] = useState<ApiDeliverable[]>([]);
  const [delivLoading, setDelivLoading] = useState(true);
  const [delivTitleAr, setDelivTitleAr] = useState("");
  const [delivTitleEn, setDelivTitleEn] = useState("");
  const [delivDesc, setDelivDesc] = useState("");
  const [delivOutputType, setDelivOutputType] = useState("file");
  const [delivDeadline, setDelivDeadline] = useState("");
  const [delivStage, setDelivStage] = useState("before_event");
  const [delivTemplateUrl, setDelivTemplateUrl] = useState("");
  const [delivSaving, setDelivSaving] = useState(false);
  const [delivMsg, setDelivMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [delivDeletingId, setDelivDeletingId] = useState<number | null>(null);
  const [delivEditingId, setDelivEditingId] = useState<number | null>(null);
  const [delivEditDraft, setDelivEditDraft] = useState<{
    titleAr: string; titleEn: string; description: string;
    outputType: string; deadline: string; eventStage: string; templateUrl: string;
  }>({ titleAr: "", titleEn: "", description: "", outputType: "file", deadline: "", eventStage: "before_event", templateUrl: "" });
  const [delivEditSaving, setDelivEditSaving] = useState(false);

  // ─── Audit logs ───
  const [logs, setLogs] = useState<ApiInitiativeLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  // ─── Loaders ───
  async function loadFinance() {
    setFinanceLoading(true);
    try {
      const data = await fetchDashboardFinanceAdmin(dashboard.id);
      setFinanceEntries(data);
    } catch (e) {
      setFinanceMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل تحميل المالية" : "Failed to load finance") });
      setTimeout(() => setFinanceMsg(null), 3500);
    }
    finally { setFinanceLoading(false); }
  }
  async function loadLogs() {
    setLogsLoading(true);
    try {
      const data = await fetchDashboardLogsAdmin(dashboard.id);
      setLogs(data);
    } catch { /* logs are non-critical */ }
    finally { setLogsLoading(false); }
  }
  async function loadSources() {
    setSourcesLoading(true);
    try {
      const data = await fetchBudgetSources(dashboard.id);
      setSources(data);
    } catch { /* non-critical */ }
    finally { setSourcesLoading(false); }
  }

  async function loadDeliverables() {
    setDelivLoading(true);
    try {
      const data = await fetchDeliverables(dashboard.id);
      setDeliverables(data);
    } catch { /* non-critical */ }
    finally { setDelivLoading(false); }
  }

  useEffect(() => { loadFinance(); loadLogs(); loadSources(); loadDeliverables(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [dashboard.id]);

  // ─── Handlers (lifecycle + budget sources) ───
  async function handleSyncAirtable() {
    setSyncing(true); setSyncError(""); setSyncResult(null);
    try {
      const result = await adminSyncFinanceSheet(dashboard.id);
      setSyncResult(result);
    } catch (e) {
      setSyncError(e instanceof Error ? e.message : (ar ? "تعذّر المزامنة" : "Sync failed"));
    } finally {
      setSyncing(false);
    }
  }

  async function handleLifecycleSave(next: EventLifecycleStage) {
    if (next === lifecycle) return;
    setLifecycleSaving(true);
    setLifecycleMsg(null);
    try {
      const res = await adminSetEventLifecycle(dashboard.id, next);
      setLifecycle(res.eventLifecycle);
      onDashboardUpdated({ eventLifecycle: res.eventLifecycle });
      setLifecycleMsg({ type: "ok", text: ar ? "تم تحديث المرحلة" : "Stage updated" });
      loadLogs();
    } catch (e) {
      setLifecycleMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التحديث" : "Update failed") });
    } finally {
      setLifecycleSaving(false);
      setTimeout(() => setLifecycleMsg(null), 3500);
    }
  }

  async function handleAddSource() {
    const amt = srcAmount.trim();
    if (!srcName.trim() || !amt) return;
    if (isNaN(Number(amt)) || Number(amt) < 0) {
      setSrcMsg({ type: "err", text: ar ? "المبلغ يجب أن يكون رقماً موجباً" : "Amount must be a non-negative number" });
      setTimeout(() => setSrcMsg(null), 3500);
      return;
    }
    setSrcSaving(true);
    setSrcMsg(null);
    try {
      const created = await adminCreateBudgetSource(dashboard.id, {
        sourceType: srcType,
        sourceName: srcName.trim(),
        amount: amt,
      });
      setSources(prev => [created, ...prev]);
      setSrcName(""); setSrcAmount("");
      setSrcMsg({ type: "ok", text: ar ? "تمت إضافة المصدر بنجاح" : "Source added successfully" });
      loadLogs();
    } catch (e) {
      setSrcMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الإضافة" : "Add failed") });
    } finally {
      setSrcSaving(false);
      setTimeout(() => setSrcMsg(null), 3500);
    }
  }

  async function handleDeleteSource(id: number) {
    setSrcDeletingId(id);
    try {
      await adminDeleteBudgetSource(dashboard.id, id);
      setSources(prev => prev.filter(s => s.id !== id));
      loadLogs();
    } catch (e) {
      setSrcMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحذف" : "Delete failed") });
      setTimeout(() => setSrcMsg(null), 3500);
    } finally {
      setSrcDeletingId(null);
    }
  }

  function startEditSource(src: ApiBudgetSource) {
    setSrcEditingId(src.id);
    setSrcEditDraft({ sourceType: src.sourceType, sourceName: src.sourceName, amount: src.amount });
  }

  async function handleSaveEditSource() {
    if (!srcEditingId) return;
    const amt = srcEditDraft.amount.trim();
    if (!srcEditDraft.sourceName.trim() || !amt || isNaN(Number(amt)) || Number(amt) < 0) {
      setSrcMsg({ type: "err", text: ar ? "تحقق من الاسم والمبلغ" : "Check name and amount" });
      setTimeout(() => setSrcMsg(null), 3500);
      return;
    }
    setSrcEditSaving(true);
    try {
      const updated = await adminUpdateBudgetSource(dashboard.id, srcEditingId, srcEditDraft);
      setSources(prev => prev.map(s => s.id === srcEditingId ? updated : s));
      setSrcEditingId(null);
      setSrcMsg({ type: "ok", text: ar ? "تم التحديث" : "Updated" });
      loadLogs();
    } catch (e) {
      setSrcMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التحديث" : "Update failed") });
    } finally {
      setSrcEditSaving(false);
      setTimeout(() => setSrcMsg(null), 3500);
    }
  }

  // ─── Handlers ───
  async function handleStatusSave(newStatus: string) {
    setStatusSaving(true);
    setStatusMsg(null);
    try {
      const res = await adminUpdateInitiativeStatus(dashboard.id, newStatus);
      setStatus(res.initiativeStatus);
      onDashboardUpdated({ initiativeStatus: res.initiativeStatus });
      setStatusMsg({ type: "ok", text: ar ? "تم تحديث الحالة" : "Status updated" });
      loadLogs();
    } catch (e) {
      setStatusMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التحديث" : "Update failed") });
    } finally {
      setStatusSaving(false);
      setTimeout(() => setStatusMsg(null), 3500);
    }
  }

  async function handleLockToggle() {
    setLockSaving(true);
    setLockMsg(null);
    try {
      const res = await adminToggleLock(dashboard.id, !locked);
      setLocked(res.editingLocked);
      onDashboardUpdated({ editingLocked: res.editingLocked });
      setLockMsg({ type: "ok", text: res.editingLocked ? (ar ? "تم القفل" : "Locked") : (ar ? "تم الفتح" : "Unlocked") });
      loadLogs();
    } catch (e) {
      setLockMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التبديل" : "Toggle failed") });
    } finally {
      setLockSaving(false);
      setTimeout(() => setLockMsg(null), 3500);
    }
  }

  async function handleMarkReviewed() {
    setReviewSaving(true);
    setReviewMsg(null);
    try {
      const res = await adminMarkReviewed(dashboard.id);
      setReviewedAt(res.reviewedAt);
      onDashboardUpdated({ reviewedAt: res.reviewedAt });
      setReviewMsg({ type: "ok", text: ar ? "تمت المراجعة" : "Reviewed" });
      loadLogs();
    } catch (e) {
      setReviewMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التحديث" : "Update failed") });
    } finally {
      setReviewSaving(false);
      setTimeout(() => setReviewMsg(null), 3500);
    }
  }

  async function handleSaveSupervision() {
    if (!supervisionDraft.trim()) return;
    setSupervisionSaving(true);
    setSupervisionMsg(null);
    try {
      const res = await adminAddSupervisionNote(dashboard.id, supervisionDraft.trim());
      onDashboardUpdated({ adminNotes: res.adminNotes });
      setSupervisionMsg({ type: "ok", text: ar ? "تمت الإضافة" : "Added" });
      loadLogs();
    } catch (e) {
      setSupervisionMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setSupervisionSaving(false);
      setTimeout(() => setSupervisionMsg(null), 3500);
    }
  }

  async function handleApproveFinance(entryId: number) {
    setFinanceBusyId(entryId);
    setFinanceMsg(null);
    try {
      const updated = await adminApproveFiance(dashboard.id, entryId);
      setFinanceEntries(prev => prev.map(e => e.id === entryId ? updated : e));
      loadLogs();
    } catch (e) {
      setFinanceMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الاعتماد" : "Approval failed") });
      setTimeout(() => setFinanceMsg(null), 3500);
    }
    finally { setFinanceBusyId(null); }
  }

  async function handleRejectFinance(entryId: number) {
    const reason = (rejectDraft[entryId] ?? "").trim();
    if (!reason) return;
    setFinanceBusyId(entryId);
    setFinanceMsg(null);
    try {
      const updated = await adminRejectFinance(dashboard.id, entryId, reason);
      setFinanceEntries(prev => prev.map(e => e.id === entryId ? updated : e));
      setRejectDraft(prev => { const n = { ...prev }; delete n[entryId]; return n; });
      loadLogs();
    } catch (e) {
      setFinanceMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الرفض" : "Rejection failed") });
      setTimeout(() => setFinanceMsg(null), 3500);
    }
    finally { setFinanceBusyId(null); }
  }

  async function handleAddBudget() {
    if (!budgetItem.trim() || !budgetCost.trim()) return;
    setBudgetSaving(true);
    setBudgetMsg(null);
    try {
      const created = await adminCreateFinanceEntry(dashboard.id, {
        itemName: budgetItem.trim(),
        category: budgetCat,
        quantity: budgetQty || "1",
        estimatedCost: budgetCost,
        paymentType: "transfer",
        paid: false,
        approvalStatus: "approved",
      });
      setFinanceEntries(prev => [created, ...prev]);
      setBudgetItem(""); setBudgetCost(""); setBudgetQty("1");
      setBudgetMsg({ type: "ok", text: ar ? "تمت الإضافة الرسمية" : "Officially added" });
      loadLogs();
    } catch (e) {
      setBudgetMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setBudgetSaving(false);
      setTimeout(() => setBudgetMsg(null), 3500);
    }
  }

  async function handleAddAlert() {
    if (!alertAr.trim()) return;
    setAlertSaving(true);
    setAlertMsg(null);
    try {
      await createInitiativeAlert(dashboard.id, {
        message: alertAr.trim(),
        messageEn: alertEn.trim() || alertAr.trim(),
        severity: alertSeverity,
        scopeType: alertScope,
        scopeKey: alertScope === "general" ? undefined : (alertScopeKey || undefined),
      });
      setAlertAr(""); setAlertEn(""); setAlertScopeKey("");
      setAlertMsg({ type: "ok", text: ar ? "تم إصدار التنبيه" : "Alert issued" });
      loadLogs();
    } catch (e) {
      setAlertMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الإصدار" : "Issue failed") });
    } finally {
      setAlertSaving(false);
      setTimeout(() => setAlertMsg(null), 3500);
    }
  }

  async function handleAddDeliverable() {
    if (!delivTitleAr.trim()) return;
    setDelivSaving(true); setDelivMsg(null);
    try {
      const d = await adminCreateDeliverable(dashboard.id, {
        titleAr: delivTitleAr.trim(),
        titleEn: delivTitleEn.trim(),
        description: delivDesc.trim(),
        outputType: delivOutputType,
        deadline: delivDeadline.trim() || null,
        eventStage: delivStage,
        templateUrl: delivTemplateUrl.trim() || null,
      });
      setDeliverables(prev => [...prev, d]);
      setDelivTitleAr(""); setDelivTitleEn(""); setDelivDesc(""); setDelivDeadline(""); setDelivTemplateUrl("");
      setDelivMsg({ type: "ok", text: ar ? "تمت إضافة المتطلب" : "Deliverable added" });
      loadLogs();
    } catch (e) {
      setDelivMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setDelivSaving(false);
      setTimeout(() => setDelivMsg(null), 3500);
    }
  }

  async function handleDeleteDeliverable(id: number, titleAr: string) {
    const confirmed = window.confirm(ar ? `حذف «${titleAr}»؟` : `Delete "${titleAr}"?`);
    if (!confirmed) return;
    setDelivDeletingId(id);
    try {
      await adminDeleteDeliverable(dashboard.id, id);
      setDeliverables(prev => prev.filter(d => d.id !== id));
      loadLogs();
    } catch (e) {
      setDelivMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحذف" : "Delete failed") });
      setTimeout(() => setDelivMsg(null), 3500);
    } finally {
      setDelivDeletingId(null);
    }
  }

  function startEditDeliverable(d: ApiDeliverable) {
    setDelivEditingId(d.id);
    setDelivEditDraft({
      titleAr: d.titleAr,
      titleEn: d.titleEn ?? "",
      description: d.description ?? "",
      outputType: d.outputType,
      deadline: d.deadline ?? "",
      eventStage: d.eventStage,
      templateUrl: d.templateUrl ?? "",
    });
  }

  async function handleSaveEditDeliverable() {
    if (!delivEditingId) return;
    setDelivEditSaving(true);
    try {
      const updated = await adminUpdateDeliverable(dashboard.id, delivEditingId, {
        titleAr: delivEditDraft.titleAr.trim(),
        titleEn: delivEditDraft.titleEn.trim(),
        description: delivEditDraft.description.trim(),
        outputType: delivEditDraft.outputType,
        deadline: delivEditDraft.deadline.trim() || null,
        eventStage: delivEditDraft.eventStage,
        templateUrl: delivEditDraft.templateUrl.trim() || null,
      });
      setDeliverables(prev => prev.map(d => d.id === delivEditingId ? { ...d, ...updated } : d));
      setDelivEditingId(null);
      setDelivMsg({ type: "ok", text: ar ? "تم تحديث المتطلب" : "Deliverable updated" });
      setTimeout(() => setDelivMsg(null), 3000);
      loadLogs();
    } catch (e) {
      setDelivMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التحديث" : "Update failed") });
      setTimeout(() => setDelivMsg(null), 3500);
    } finally {
      setDelivEditSaving(false);
    }
  }

  async function handleAddResource() {
    if (!resTitleAr.trim()) return;
    setResSaving(true);
    setResMsg(null);
    try {
      await createInitiativeResource(dashboard.id, {
        title: resTitleAr.trim(),
        titleEn: resTitleEn.trim() || resTitleAr.trim(),
        description: resDesc.trim(),
        category: resCat,
        url: resUrl.trim() || null,
      });
      setResTitleAr(""); setResTitleEn(""); setResDesc(""); setResUrl("");
      setResMsg({ type: "ok", text: ar ? "تمت إضافة المورد الرسمي" : "Official resource added" });
      loadLogs();
    } catch (e) {
      setResMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل الحفظ" : "Save failed") });
    } finally {
      setResSaving(false);
      setTimeout(() => setResMsg(null), 3500);
    }
  }

  // ─── Derived ───
  const pendingFinance = financeEntries.filter(e => (e.approvalStatus ?? "pending") === "pending");
  const auditLogs = logs.filter(l => l.category === "admin" || l.category === "finance" || l.category === "approval");
  const trackOptions = (dashboard.tracks ?? []).map(k => ({ key: k, label: ar ? (TRACK_PLACEHOLDER_DATA[k]?.nameAr ?? k) : (TRACK_PLACEHOLDER_DATA[k]?.nameEn ?? k) }));
  const lastReviewedStr = reviewedAt ? new Date(reviewedAt).toLocaleString(ar ? "ar-SA" : "en-US") : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, var(--k-bg-2) 0%, rgba(245,158,11,0.06) 100%)",
        border: "1px solid var(--k-c-amber-border)",
        borderRadius: "1rem",
        padding: "1.25rem",
      }}>
        <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--k-c-amber)", marginBottom: "0.4rem" }}>
          {ar ? "حصري للمشرفين" : "Admin Only"}
        </div>
        <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
          {ar ? "قسم الإدارة" : "Admin Section"}
        </h2>
        <p style={{ color: "var(--k-fg-muted)", fontSize: "0.85rem", margin: "0.4rem 0 0", lineHeight: 1.5 }}>
          {ar
            ? "أدوات الإشراف والمراجعة والاعتماد. جميع الإجراءات تُسجَّل في السجلات وتظهر في الأقسام العادية."
            : "Supervision, review, and approval tools. All actions are logged and visible in the matching normal sections."}
        </p>
      </div>

      {/* Section divider: Lifecycle */}
      <div style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--k-fg-faint)", borderTop: "1px dashed var(--k-divider)", paddingTop: "0.85rem", marginTop: "0.25rem" }}>
        {ar ? "١. مرحلة دورة حياة الحدث" : "1. Event Lifecycle Stage"}
      </div>

      {/* Event Lifecycle (Before / During / After) */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>🔁</span>
          {ar ? "مرحلة الفعالية الحالية" : "Current Event Stage"}
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", margin: "0 0 0.85rem" }}>
          {ar
            ? "حدّد المرحلة الحالية للفعالية. يظهر هذا للأعضاء في صفحة النظرة العامة."
            : "Set the current event lifecycle stage. Visible to members in the Overview section."}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.5rem" }}>
          {LIFECYCLE_OPTIONS.map(opt => {
            const active = lifecycle === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleLifecycleSave(opt.value)}
                disabled={lifecycleSaving || active}
                style={{
                  ...btnBase,
                  padding: "0.55rem 1rem",
                  background: active ? `${opt.color}22` : "var(--k-bg)",
                  border: `1.5px solid ${active ? opt.color : "var(--k-border)"}`,
                  color: active ? opt.color : "var(--k-fg-muted)",
                  fontSize: "0.84rem",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  opacity: lifecycleSaving && !active ? 0.5 : 1,
                }}
              >
                <span>{opt.icon}</span>
                {ar ? opt.ar : opt.en}
                {active && <span>✓</span>}
              </button>
            );
          })}
        </div>
        {lifecycleMsg && (
          <div style={{ fontSize: "0.78rem", color: lifecycleMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
            {lifecycleMsg.text}
          </div>
        )}
      </div>

      {/* Section divider: Initiative Review Status */}
      <div style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--k-fg-faint)", borderTop: "1px dashed var(--k-divider)", paddingTop: "0.85rem", marginTop: "0.25rem" }}>
        {ar ? "٢. حالة مراجعة المبادرة وأدوات الإشراف" : "2. Initiative Review & Supervision"}
      </div>

      {/* Initiative review status */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>🛡️</span>
          {ar ? "حالة مراجعة المبادرة" : "Initiative Review Status"}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
          {STATUS_OPTIONS.map(opt => {
            const active = status === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => handleStatusSave(opt.value)}
                disabled={statusSaving || active}
                style={{
                  ...btnBase,
                  padding: "0.45rem 0.95rem",
                  background: active ? `${opt.color}22` : "var(--k-bg)",
                  border: `1.5px solid ${active ? opt.color : "var(--k-border)"}`,
                  color: active ? opt.color : "var(--k-fg-muted)",
                  fontSize: "0.82rem",
                  opacity: statusSaving && !active ? 0.5 : 1,
                }}
              >
                {ar ? opt.ar : opt.en} {active && "✓"}
              </button>
            );
          })}
        </div>
        {statusMsg && (
          <div style={{ fontSize: "0.78rem", color: statusMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)", marginBottom: "0.75rem" }}>
            {statusMsg.text}
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginBottom: "0.75rem" }}>
          <button
            onClick={handleLockToggle}
            disabled={lockSaving}
            style={{
              ...btnBase,
              padding: "0.55rem 1rem",
              background: locked ? "rgba(231,76,60,0.12)" : "var(--k-bg)",
              border: `1.5px solid ${locked ? "rgba(231,76,60,0.5)" : "var(--k-border)"}`,
              color: locked ? "#e74c3c" : "var(--k-fg-muted)",
              fontSize: "0.82rem",
              opacity: lockSaving ? 0.6 : 1,
            }}
          >
            {locked
              ? (ar ? "🔓 فتح التحرير" : "🔓 Unlock Editing")
              : (ar ? "🔒 قفل لوحة المبادرة" : "🔒 Lock Dashboard")}
          </button>
          <button
            onClick={handleMarkReviewed}
            disabled={reviewSaving}
            style={{
              ...btnBase,
              padding: "0.55rem 1rem",
              background: "var(--k-teal-18)",
              border: "1.5px solid var(--k-teal-45)",
              color: "var(--k-teal)",
              fontSize: "0.82rem",
              opacity: reviewSaving ? 0.6 : 1,
            }}
          >
            ✓ {ar ? "تم المراجعة الآن" : "Mark Reviewed Now"}
          </button>
          {lastReviewedStr && (
            <span style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)", alignSelf: "center" }}>
              {ar ? "آخر مراجعة:" : "Last reviewed:"} {lastReviewedStr}
            </span>
          )}
        </div>
        {(lockMsg || reviewMsg) && (
          <div style={{ display: "flex", gap: "1rem", fontSize: "0.78rem" }}>
            {lockMsg && (
              <span style={{ color: lockMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>{lockMsg.text}</span>
            )}
            {reviewMsg && (
              <span style={{ color: reviewMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>{reviewMsg.text}</span>
            )}
          </div>
        )}
      </div>

      {/* Admin supervision note (single, persistent) */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>📝</span>
          {ar ? "ملاحظة الإشراف الرئيسية" : "Master Supervision Note"}
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", margin: "0 0 0.65rem" }}>
          {ar
            ? "ملاحظة عامة يراها فريق الإشراف فقط. تُلحَق إلى السجل التراكمي."
            : "General note visible only to the admin team. Appended to a cumulative log."}
        </p>
        <textarea
          value={supervisionDraft}
          onChange={e => setSupervisionDraft(e.target.value)}
          rows={4}
          placeholder={ar ? "اكتب ملاحظة الإشراف…" : "Write a supervision note…"}
          style={{ ...inputStyle, resize: "vertical" as const }}
        />
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginTop: "0.5rem" }}>
          <button
            onClick={handleSaveSupervision}
            disabled={supervisionSaving || !supervisionDraft.trim()}
            style={{
              ...btnBase,
              padding: "0.55rem 1.2rem",
              background: supervisionDraft.trim() ? "var(--k-teal)" : "var(--k-bg-3)",
              border: "none",
              color: "#fff",
              fontSize: "0.84rem",
              opacity: supervisionSaving ? 0.7 : 1,
            }}
          >
            {supervisionSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة إلى السجل" : "Append to Log")}
          </button>
          {supervisionMsg && (
            <span style={{ fontSize: "0.78rem", color: supervisionMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
              {supervisionMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* Pending finance approvals */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>💰</span>
          {ar ? "طلبات مالية بانتظار الاعتماد" : "Pending Finance Approvals"}
          <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
            {pendingFinance.length} {ar ? "طلب" : "request(s)"}
          </span>
        </div>
        {financeMsg && (
          <div style={{ fontSize: "0.78rem", color: financeMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)", marginBottom: "0.55rem" }}>
            {financeMsg.text}
          </div>
        )}
        {financeLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : pendingFinance.length === 0 ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", textAlign: "center" as const, padding: "1rem 0" }}>
            {ar ? "لا توجد طلبات بانتظار الاعتماد" : "No pending approval requests"}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {pendingFinance.map(entry => {
              const total = num(entry.estimatedCost) * num(entry.quantity || "1");
              const busy = financeBusyId === entry.id;
              return (
                <div key={entry.id} style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.65rem", padding: "0.85rem 1rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", marginBottom: "0.4rem" }}>
                    <span style={{ fontSize: "0.88rem", color: "var(--k-fg)", fontWeight: 700 }}>{entry.itemName}</span>
                    <span style={{ fontSize: "0.7rem", padding: "0.1rem 0.45rem", background: "var(--k-bg-3)", border: "1px solid var(--k-border)", borderRadius: "999px", color: "var(--k-fg-muted)" }}>
                      {entry.category}
                    </span>
                    <span style={{ fontSize: "0.78rem", color: "var(--k-teal)", fontWeight: 700, marginInlineStart: "auto" }}>
                      {fmtSAR(total, ar)}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)", marginBottom: "0.55rem" }}>
                    {ar ? "الكمية:" : "Qty:"} {entry.quantity} · {ar ? "تكلفة الوحدة:" : "Unit cost:"} {fmtSAR(num(entry.estimatedCost), ar)}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      onClick={() => handleApproveFinance(entry.id)}
                      disabled={busy}
                      style={{
                        ...btnBase,
                        padding: "0.4rem 0.85rem",
                        background: "rgba(46,204,113,0.15)",
                        border: "1px solid rgba(46,204,113,0.5)",
                        color: "#2ecc71",
                        fontSize: "0.78rem",
                        opacity: busy ? 0.6 : 1,
                      }}
                    >
                      ✓ {ar ? "اعتماد" : "Approve"}
                    </button>
                    <input
                      value={rejectDraft[entry.id] ?? ""}
                      onChange={e => setRejectDraft(prev => ({ ...prev, [entry.id]: e.target.value }))}
                      placeholder={ar ? "سبب الرفض…" : "Rejection reason…"}
                      style={{ ...inputStyle, padding: "0.35rem 0.6rem", fontSize: "0.78rem", flex: 1, minWidth: 160 }}
                    />
                    <button
                      onClick={() => handleRejectFinance(entry.id)}
                      disabled={busy || !(rejectDraft[entry.id] ?? "").trim()}
                      style={{
                        ...btnBase,
                        padding: "0.4rem 0.85rem",
                        background: "rgba(231,76,60,0.15)",
                        border: "1px solid rgba(231,76,60,0.5)",
                        color: "#e74c3c",
                        fontSize: "0.78rem",
                        opacity: (busy || !(rejectDraft[entry.id] ?? "").trim()) ? 0.5 : 1,
                      }}
                    >
                      ✕ {ar ? "رفض" : "Reject"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section divider: Finance & Budget Sources */}
      <div style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--k-fg-faint)", borderTop: "1px dashed var(--k-divider)", paddingTop: "0.85rem", marginTop: "0.25rem" }}>
        {ar ? "٤. مصادر التمويل والميزانية" : "4. Funding Sources & Budget"}
      </div>

      {/* Budget Sources */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>💰</span>
          {ar ? "مصادر التمويل" : "Budget Sources"}
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", margin: "0 0 0.85rem" }}>
          {ar
            ? "أضف مصادر تمويل المبادرة (عمادة شؤون الطلاب، الرعاة، أو غيرها). يتم احتساب الإجمالي تلقائياً ويظهر في قسم المالية."
            : "Add the initiative's funding sources (Deanship, Sponsors, or Other). The total is computed automatically and shown in the Finance section."}
        </p>

        {/* Add new source form */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr auto", gap: "0.55rem", alignItems: "end", marginBottom: "0.65rem" }}>
          <div>
            <label style={labelStyle}>{ar ? "نوع المصدر" : "Source Type"}</label>
            <select value={srcType} onChange={e => setSrcType(e.target.value as ApiBudgetSource["sourceType"])} style={inputStyle}>
              {BUDGET_SOURCE_TYPES.map(t => <option key={t.value} value={t.value}>{ar ? t.ar : t.en}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "اسم المصدر" : "Source Name"}</label>
            <input value={srcName} onChange={e => setSrcName(e.target.value)} style={inputStyle} placeholder={ar ? "مثال: شركة أرامكو" : "e.g. Aramco"} />
          </div>
          <div>
            <label style={labelStyle}>{ar ? "المبلغ (ريال)" : "Amount (SAR)"}</label>
            <input value={srcAmount} onChange={e => setSrcAmount(e.target.value)} type="number" min="0" style={inputStyle} placeholder="0" />
          </div>
          <button
            onClick={handleAddSource}
            disabled={srcSaving || !srcName.trim() || !srcAmount.trim()}
            style={{
              ...btnBase,
              padding: "0.55rem 1.1rem",
              background: (srcName.trim() && srcAmount.trim()) ? "var(--k-teal)" : "var(--k-bg-3)",
              border: "none",
              color: "#fff",
              fontSize: "0.82rem",
              opacity: srcSaving ? 0.7 : 1,
            }}
          >
            {srcSaving ? (ar ? "جاري…" : "Saving…") : (ar ? "+ إضافة" : "+ Add")}
          </button>
        </div>

        {srcMsg && (
          <div style={{ fontSize: "0.78rem", color: srcMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)", marginBottom: "0.65rem" }}>
            {srcMsg.text}
          </div>
        )}

        {/* Sources list + total */}
        {sourcesLoading ? (
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", padding: "0.85rem 0" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : sources.length === 0 ? (
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", padding: "0.85rem 0", textAlign: "center", border: "1px dashed var(--k-divider)", borderRadius: "0.6rem" }}>
            {ar ? "لا توجد مصادر تمويل مسجّلة بعد." : "No funding sources registered yet."}
          </div>
        ) : (
          <>
            {(() => {
              const total = sources.reduce((s, x) => s + (Number(x.amount) || 0), 0);
              return (
                <div style={{ padding: "0.65rem 0.95rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.6rem", marginBottom: "0.65rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--k-teal)" }}>
                      {ar ? "إجمالي مصادر التمويل" : "Total Funding Sources"}
                    </span>
                    <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--k-teal)", fontFamily: "'KFUPM Display', sans-serif" }}>
                      {total.toLocaleString()} {ar ? "ريال" : "SAR"}
                    </span>
                  </div>
                </div>
              );
            })()}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {sources.map(src => {
                const meta = BUDGET_SOURCE_TYPES.find(t => t.value === src.sourceType) ?? BUDGET_SOURCE_TYPES[2];
                const isEditing = srcEditingId === src.id;
                return (
                  <div key={src.id} style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.55rem", padding: "0.6rem 0.75rem" }}>
                    {isEditing ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: "0.45rem" }}>
                          <select
                            value={srcEditDraft.sourceType}
                            onChange={e => setSrcEditDraft(d => ({ ...d, sourceType: e.target.value as ApiBudgetSource["sourceType"] }))}
                            style={inputStyle}
                          >
                            {BUDGET_SOURCE_TYPES.map(t => <option key={t.value} value={t.value}>{ar ? t.ar : t.en}</option>)}
                          </select>
                          <input
                            value={srcEditDraft.sourceName}
                            onChange={e => setSrcEditDraft(d => ({ ...d, sourceName: e.target.value }))}
                            style={inputStyle}
                            placeholder={ar ? "اسم المصدر" : "Source name"}
                          />
                          <input
                            type="number" min="0"
                            value={srcEditDraft.amount}
                            onChange={e => setSrcEditDraft(d => ({ ...d, amount: e.target.value }))}
                            style={inputStyle}
                            placeholder="0"
                          />
                        </div>
                        <div style={{ display: "flex", gap: "0.45rem" }}>
                          <button onClick={handleSaveEditSource} disabled={srcEditSaving}
                            style={{ ...btnBase, padding: "0.32rem 0.85rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.78rem", opacity: srcEditSaving ? 0.7 : 1 }}>
                            {srcEditSaving ? "…" : (ar ? "حفظ" : "Save")}
                          </button>
                          <button onClick={() => setSrcEditingId(null)}
                            style={{ ...btnBase, padding: "0.32rem 0.7rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}>
                            {ar ? "إلغاء" : "Cancel"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.18rem 0.55rem", borderRadius: "999px", background: `${meta.color}22`, color: meta.color, whiteSpace: "nowrap" }}>
                          {ar ? meta.ar : meta.en}
                        </span>
                        <span style={{ fontSize: "0.86rem", color: "var(--k-fg)", fontWeight: 600, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 80 }}>
                          {src.sourceName}
                        </span>
                        <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--k-fg)", whiteSpace: "nowrap" }}>
                          {Number(src.amount).toLocaleString()} {ar ? "ر" : "SAR"}
                        </span>
                        <button
                          onClick={() => startEditSource(src)}
                          title={ar ? "تعديل" : "Edit"}
                          style={{ ...btnBase, padding: "0.22rem 0.5rem", background: "rgba(76,142,247,0.08)", border: "1px solid rgba(76,142,247,0.3)", color: "#4c8ef7", fontSize: "0.72rem" }}
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDeleteSource(src.id)}
                          disabled={srcDeletingId === src.id}
                          title={ar ? "حذف" : "Delete"}
                          style={{ ...btnBase, padding: "0.22rem 0.5rem", background: "rgba(100,100,100,0.08)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.72rem", opacity: srcDeletingId === src.id ? 0.5 : 1 }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Add official budget item */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>➕</span>
          {ar ? "إضافة بند ميزانية رسمي" : "Add Official Budget Item"}
        </div>
        <p style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", margin: "0 0 0.75rem" }}>
          {ar ? "يُضاف بحالة معتمدة مباشرةً ويظهر في قسم المالية." : "Added as approved immediately and visible in the Finance section."}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 80px 1fr", gap: "0.55rem", alignItems: "end" }}>
          <div>
            <label style={labelStyle}>{ar ? "اسم البند" : "Item Name"}</label>
            <input value={budgetItem} onChange={e => setBudgetItem(e.target.value)} style={inputStyle} placeholder={ar ? "مثال: حجز قاعة" : "e.g. Hall booking"} />
          </div>
          <div>
            <label style={labelStyle}>{ar ? "التصنيف" : "Category"}</label>
            <select value={budgetCat} onChange={e => setBudgetCat(e.target.value)} style={inputStyle}>
              {FINANCE_CATEGORIES.map(c => <option key={c.key} value={c.key}>{ar ? c.ar : c.en}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "الكمية" : "Qty"}</label>
            <input value={budgetQty} onChange={e => setBudgetQty(e.target.value)} type="number" min="1" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{ar ? "التكلفة (ريال)" : "Cost (SAR)"}</label>
            <input value={budgetCost} onChange={e => setBudgetCost(e.target.value)} type="number" min="0" style={inputStyle} placeholder="0" />
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", marginTop: "0.75rem" }}>
          <button
            onClick={handleAddBudget}
            disabled={budgetSaving || !budgetItem.trim() || !budgetCost.trim()}
            style={{
              ...btnBase,
              padding: "0.55rem 1.2rem",
              background: (budgetItem.trim() && budgetCost.trim()) ? "var(--k-teal)" : "var(--k-bg-3)",
              border: "none",
              color: "#fff",
              fontSize: "0.82rem",
              opacity: budgetSaving ? 0.7 : 1,
            }}
          >
            {budgetSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة رسمياً" : "Add Officially")}
          </button>
          {budgetMsg && (
            <span style={{ fontSize: "0.78rem", color: budgetMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
              {budgetMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* Airtable Finance Sync */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>🔄</span>
          {ar ? "مزامنة المالية مع Airtable" : "Sync Finance with Airtable"}
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", margin: "0 0 0.85rem" }}>
          {ar
            ? "اضغط لمزامنة جميع بنود المالية مع جدول Airtable. يتم رفع البيانات من الموقع إلى Airtable وسحب أي تعديلات تمت على Airtable."
            : "Push all finance entries to Airtable and pull back any edits made directly in Airtable."}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <button
            onClick={handleSyncAirtable}
            disabled={syncing}
            style={{ ...btnBase, padding: "0.55rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.82rem", opacity: syncing ? 0.6 : 1 }}
          >
            {syncing ? (ar ? "جاري المزامنة…" : "Syncing…") : (ar ? "🔄 مزامنة مع Airtable" : "🔄 Sync with Airtable")}
          </button>
          {syncError && (
            <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)" }}>{syncError}</span>
          )}
        </div>
        {syncResult && (
          <div style={{ marginTop: "0.75rem", padding: "0.75rem 1rem", background: "rgba(39,174,96,0.08)", border: "1px solid rgba(39,174,96,0.3)", borderRadius: "0.6rem", fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.55, position: "relative" }}>
            <button onClick={() => setSyncResult(null)} style={{ position: "absolute", top: "0.35rem", insetInlineEnd: "0.5rem", background: "transparent", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "0.9rem" }}>✕</button>
            <div style={{ fontWeight: 700, color: "#27ae60", marginBottom: "0.3rem" }}>✅ {ar ? "تمت المزامنة" : "Sync complete"}</div>
            {ar
              ? `رُفع ${syncResult.pushed} مدخل إلى Airtable${syncResult.failed > 0 ? ` (${syncResult.failed} فشلت)` : ""} — سُحب ${syncResult.pulled} تعديل من Airtable — ${syncResult.airtableRowCount} سجل في الجدول الحي.`
              : `Pushed ${syncResult.pushed} entries to Airtable${syncResult.failed > 0 ? ` (${syncResult.failed} failed)` : ""} — pulled ${syncResult.pulled} edits from Airtable — ${syncResult.airtableRowCount} rows in the live table.`}
          </div>
        )}
      </div>

      {/* Add official alert */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>📢</span>
          {ar ? "إصدار تنبيه رسمي" : "Issue Official Alert"}
        </div>
        <p style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", margin: "0 0 0.75rem" }}>
          {ar ? "يظهر في قسم النظرة العامة لأعضاء المبادرة." : "Visible in the Overview section to all initiative members."}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem", marginBottom: "0.55rem" }}>
          <div>
            <label style={labelStyle}>{ar ? "الرسالة (عربي)" : "Message (Arabic)"}</label>
            <input value={alertAr} onChange={e => setAlertAr(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{ar ? "الرسالة (إنجليزي)" : "Message (English)"}</label>
            <input value={alertEn} onChange={e => setAlertEn(e.target.value)} style={inputStyle} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.55rem", marginBottom: "0.55rem" }}>
          <div>
            <label style={labelStyle}>{ar ? "الخطورة" : "Severity"}</label>
            <select value={alertSeverity} onChange={e => setAlertSeverity(e.target.value as "info" | "warning" | "critical")} style={inputStyle}>
              <option value="info">{ar ? "معلومة" : "Info"}</option>
              <option value="warning">{ar ? "تحذير" : "Warning"}</option>
              <option value="critical">{ar ? "حرج" : "Critical"}</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "النطاق" : "Scope"}</label>
            <select value={alertScope} onChange={e => setAlertScope(e.target.value as "general" | "track" | "finance" | "timeline")} style={inputStyle}>
              <option value="general">{ar ? "عام" : "General"}</option>
              <option value="track">{ar ? "مسار" : "Track"}</option>
              <option value="finance">{ar ? "مالية" : "Finance"}</option>
              <option value="timeline">{ar ? "جدول" : "Timeline"}</option>
            </select>
          </div>
          {alertScope === "track" && (
            <div>
              <label style={labelStyle}>{ar ? "المسار" : "Track"}</label>
              <select value={alertScopeKey} onChange={e => setAlertScopeKey(e.target.value)} style={inputStyle}>
                <option value="">{ar ? "اختر…" : "Select…"}</option>
                {trackOptions.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <button
            onClick={handleAddAlert}
            disabled={alertSaving || !alertAr.trim()}
            style={{
              ...btnBase,
              padding: "0.55rem 1.2rem",
              background: alertAr.trim() ? "var(--k-c-amber)" : "var(--k-bg-3)",
              border: "none",
              color: "#fff",
              fontSize: "0.82rem",
              opacity: alertSaving ? 0.7 : 1,
            }}
          >
            {alertSaving ? (ar ? "جاري الإصدار…" : "Issuing…") : (ar ? "إصدار التنبيه" : "Issue Alert")}
          </button>
          {alertMsg && (
            <span style={{ fontSize: "0.78rem", color: alertMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
              {alertMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* ── Section divider: Deliverables ── */}
      <div style={{ fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--k-fg-faint)", borderTop: "1px dashed var(--k-divider)", paddingTop: "0.85rem", marginTop: "0.25rem" }}>
        {ar ? "٧. المتطلبات الإلزامية" : "7. Required Deliverables"}
      </div>

      {/* Deliverables management */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>📋</span>
          {ar ? "إدارة المتطلبات الإلزامية" : "Manage Required Deliverables"}
          <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
            {deliverables.length}
          </span>
        </div>
        <p style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", margin: "0 0 0.75rem" }}>
          {ar
            ? "أضف المتطلبات التي يجب على فريق المبادرة تقديمها. يمكن للقائد ومدير المبادرة مشاهدتها وتقديم الملفات والروابط."
            : "Add deliverables that the initiative team must submit. Leaders can view and submit files/links against each one."}
        </p>

        {/* Existing deliverables list */}
        {delivLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem", marginBottom: "0.75rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : deliverables.length === 0 ? (
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", padding: "0.65rem 0", marginBottom: "0.5rem" }}>
            {ar ? "لا توجد متطلبات مضافة بعد." : "No deliverables added yet."}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.85rem" }}>
            {deliverables.map(d => {
              const stageMeta: Record<string, { ar: string; color: string }> = {
                before_event: { ar: "ما قبل الحدث", color: "#3498db" },
                during_event: { ar: "خلال الحدث", color: "#f39c12" },
                after_event:  { ar: "ما بعد الحدث", color: "#9b59b6" },
              };
              const sm = stageMeta[d.eventStage] ?? stageMeta.before_event;
              const sub = d.submission;
              const subStatus: Record<string, string> = { pending: "⏳", submitted: "📤", needs_revision: "✏️", approved: "✅", rejected: "❌", overdue: "🔴" };
              const displayStatus = sub ? sub.status : d.effectiveStatus;
              const isEditing = delivEditingId === d.id;
              return (
                <div key={d.id} style={{ background: "var(--k-bg)", border: `1px solid ${isEditing ? "var(--k-teal)" : "var(--k-border)"}`, borderRadius: "0.65rem", overflow: "hidden" }}>
                  {/* Row header — always visible */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", padding: "0.55rem 0.75rem" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {d.titleAr}{d.titleEn ? ` / ${d.titleEn}` : ""}
                      </div>
                      <div style={{ display: "flex", gap: "0.4rem", alignItems: "center", marginTop: "0.2rem", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "0.68rem", fontWeight: 600, padding: "0.1rem 0.4rem", borderRadius: "999px", background: `${sm.color}22`, color: sm.color }}>
                          {ar ? sm.ar : d.eventStage.replace(/_/g, " ")}
                        </span>
                        <span style={{ fontSize: "0.68rem", color: "var(--k-fg-faint)" }}>{d.outputType}</span>
                        {d.deadline && <span style={{ fontSize: "0.68rem", color: "var(--k-fg-faint)" }}>📅 {d.deadline}</span>}
                        <span style={{ fontSize: "0.72rem" }}>{subStatus[displayStatus] ?? "?"} {displayStatus}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => isEditing ? setDelivEditingId(null) : startEditDeliverable(d)}
                      style={{ ...btnBase, padding: "0.28rem 0.6rem", background: isEditing ? "rgba(26,171,181,0.1)" : "var(--k-bg-2)", border: `1px solid ${isEditing ? "var(--k-teal)" : "var(--k-border)"}`, color: isEditing ? "var(--k-teal)" : "var(--k-fg-muted)", fontSize: "0.72rem" }}>
                      {isEditing ? (ar ? "إلغاء" : "Cancel") : (ar ? "تعديل" : "Edit")}
                    </button>
                    <button
                      onClick={() => handleDeleteDeliverable(d.id, d.titleAr)}
                      disabled={delivDeletingId === d.id}
                      style={{ ...btnBase, padding: "0.28rem 0.6rem", background: "rgba(231,76,60,0.08)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.72rem", opacity: delivDeletingId === d.id ? 0.5 : 1 }}>
                      {delivDeletingId === d.id ? "…" : (ar ? "حذف" : "Del")}
                    </button>
                  </div>

                  {/* Inline edit form — visible when editing this row */}
                  {isEditing && (
                    <div style={{ padding: "0.75rem 0.85rem 0.85rem", borderTop: "1px solid var(--k-border)", display: "flex", flexDirection: "column", gap: "0.5rem", background: "var(--k-bg-2)" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                        <div>
                          <label style={labelStyle}>{ar ? "العنوان (عربي) *" : "Title (Arabic) *"}</label>
                          <input value={delivEditDraft.titleAr} onChange={e => setDelivEditDraft(p => ({ ...p, titleAr: e.target.value }))} style={inputStyle} />
                        </div>
                        <div>
                          <label style={labelStyle}>{ar ? "العنوان (إنجليزي)" : "Title (English)"}</label>
                          <input value={delivEditDraft.titleEn} onChange={e => setDelivEditDraft(p => ({ ...p, titleEn: e.target.value }))} style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <label style={labelStyle}>{ar ? "الوصف" : "Description"}</label>
                        <textarea value={delivEditDraft.description} onChange={e => setDelivEditDraft(p => ({ ...p, description: e.target.value }))} rows={2} style={{ ...inputStyle, resize: "vertical" as const }} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                        <div>
                          <label style={labelStyle}>{ar ? "نوع المخرج" : "Output Type"}</label>
                          <select value={delivEditDraft.outputType} onChange={e => setDelivEditDraft(p => ({ ...p, outputType: e.target.value }))} style={inputStyle}>
                            <option value="file">{ar ? "ملف" : "File"}</option>
                            <option value="document">{ar ? "وثيقة" : "Document"}</option>
                            <option value="image">{ar ? "صورة" : "Image"}</option>
                            <option value="link">{ar ? "رابط" : "Link"}</option>
                            <option value="text">{ar ? "نص" : "Text"}</option>
                            <option value="other">{ar ? "أخرى" : "Other"}</option>
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>{ar ? "مرحلة الفعالية" : "Event Stage"}</label>
                          <select value={delivEditDraft.eventStage} onChange={e => setDelivEditDraft(p => ({ ...p, eventStage: e.target.value }))} style={inputStyle}>
                            <option value="before_event">{ar ? "ما قبل الحدث" : "Before Event"}</option>
                            <option value="during_event">{ar ? "خلال الحدث" : "During Event"}</option>
                            <option value="after_event">{ar ? "ما بعد الحدث" : "After Event"}</option>
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>{ar ? "الموعد النهائي" : "Deadline"}</label>
                          <input type="date" value={delivEditDraft.deadline} onChange={e => setDelivEditDraft(p => ({ ...p, deadline: e.target.value }))} style={inputStyle} />
                        </div>
                      </div>
                      <div>
                        <label style={labelStyle}>{ar ? "رابط القالب" : "Template URL"}</label>
                        <input type="url" value={delivEditDraft.templateUrl} onChange={e => setDelivEditDraft(p => ({ ...p, templateUrl: e.target.value }))} placeholder="https://…" dir="ltr" style={inputStyle} />
                      </div>
                      <div style={{ display: "flex", gap: "0.65rem", alignItems: "center" }}>
                        <button
                          onClick={handleSaveEditDeliverable}
                          disabled={delivEditSaving || !delivEditDraft.titleAr.trim()}
                          style={{ ...btnBase, padding: "0.45rem 1rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.8rem", opacity: delivEditSaving ? 0.6 : 1 }}>
                          {delivEditSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ التعديلات" : "Save Changes")}
                        </button>
                        <button onClick={() => setDelivEditingId(null)} style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-bg-3)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                          {ar ? "إلغاء" : "Cancel"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Add new deliverable form */}
        <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.65rem", padding: "0.85rem 1rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          <div style={{ fontSize: "0.73rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.15rem" }}>{ar ? "إضافة متطلب جديد" : "Add new deliverable"}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem" }}>
            <div>
              <label style={labelStyle}>{ar ? "العنوان (عربي) *" : "Title (Arabic) *"}</label>
              <input value={delivTitleAr} onChange={e => setDelivTitleAr(e.target.value)} style={inputStyle} placeholder={ar ? "تقرير ما قبل الفعالية" : "Pre-event report"} />
            </div>
            <div>
              <label style={labelStyle}>{ar ? "العنوان (إنجليزي)" : "Title (English)"}</label>
              <input value={delivTitleEn} onChange={e => setDelivTitleEn(e.target.value)} style={inputStyle} placeholder="Pre-event report" />
            </div>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "الوصف" : "Description"}</label>
            <textarea value={delivDesc} onChange={e => setDelivDesc(e.target.value)} rows={2} style={{ ...inputStyle, resize: "vertical" as const }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.55rem" }}>
            <div>
              <label style={labelStyle}>{ar ? "نوع المخرج" : "Output Type"}</label>
              <select value={delivOutputType} onChange={e => setDelivOutputType(e.target.value)} style={inputStyle}>
                <option value="file">{ar ? "ملف" : "File"}</option>
                <option value="document">{ar ? "وثيقة" : "Document"}</option>
                <option value="image">{ar ? "صورة" : "Image"}</option>
                <option value="link">{ar ? "رابط" : "Link"}</option>
                <option value="text">{ar ? "نص" : "Text"}</option>
                <option value="other">{ar ? "أخرى" : "Other"}</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>{ar ? "مرحلة الفعالية" : "Event Stage"}</label>
              <select value={delivStage} onChange={e => setDelivStage(e.target.value)} style={inputStyle}>
                <option value="before_event">{ar ? "ما قبل الحدث" : "Before Event"}</option>
                <option value="during_event">{ar ? "خلال الحدث" : "During Event"}</option>
                <option value="after_event">{ar ? "ما بعد الحدث" : "After Event"}</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>{ar ? "الموعد النهائي" : "Deadline"}</label>
              <input type="date" value={delivDeadline} onChange={e => setDelivDeadline(e.target.value)} style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "رابط القالب (اختياري)" : "Template URL (optional)"}</label>
            <input value={delivTemplateUrl} onChange={e => setDelivTemplateUrl(e.target.value)} type="url" placeholder="https://…" dir="ltr" style={inputStyle} />
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <button
              onClick={handleAddDeliverable}
              disabled={delivSaving || !delivTitleAr.trim()}
              style={{ ...btnBase, padding: "0.55rem 1.2rem", background: delivTitleAr.trim() ? "var(--k-teal)" : "var(--k-bg-3)", border: "none", color: "#fff", fontSize: "0.82rem", opacity: delivSaving ? 0.7 : 1 }}>
              {delivSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة المتطلب" : "Add Deliverable")}
            </button>
            {delivMsg && (
              <span style={{ fontSize: "0.78rem", color: delivMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
                {delivMsg.text}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Add official resource */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>📎</span>
          {ar ? "إضافة مورد رسمي" : "Add Official Resource"}
        </div>
        <p style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", margin: "0 0 0.75rem" }}>
          {ar ? "يظهر في قسم المكتبة لأعضاء المبادرة." : "Visible in the Resources section to all initiative members."}
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem", marginBottom: "0.55rem" }}>
          <div>
            <label style={labelStyle}>{ar ? "العنوان (عربي)" : "Title (Arabic)"}</label>
            <input value={resTitleAr} onChange={e => setResTitleAr(e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>{ar ? "العنوان (إنجليزي)" : "Title (English)"}</label>
            <input value={resTitleEn} onChange={e => setResTitleEn(e.target.value)} style={inputStyle} />
          </div>
        </div>
        <div style={{ marginBottom: "0.55rem" }}>
          <label style={labelStyle}>{ar ? "الوصف" : "Description"}</label>
          <textarea value={resDesc} onChange={e => setResDesc(e.target.value)} rows={2} style={{ ...inputStyle, resize: "vertical" as const }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "0.55rem", marginBottom: "0.55rem" }}>
          <div>
            <label style={labelStyle}>{ar ? "التصنيف" : "Category"}</label>
            <select value={resCat} onChange={e => setResCat(e.target.value)} style={inputStyle}>
              {RESOURCE_CATEGORIES.map(c => <option key={c.key} value={c.key}>{ar ? c.ar : c.en}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>{ar ? "الرابط" : "Link URL"}</label>
            <input value={resUrl} onChange={e => setResUrl(e.target.value)} type="url" placeholder="https://…" style={inputStyle} />
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <button
            onClick={handleAddResource}
            disabled={resSaving || !resTitleAr.trim()}
            style={{
              ...btnBase,
              padding: "0.55rem 1.2rem",
              background: resTitleAr.trim() ? "var(--k-teal)" : "var(--k-bg-3)",
              border: "none",
              color: "#fff",
              fontSize: "0.82rem",
              opacity: resSaving ? 0.7 : 1,
            }}
          >
            {resSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة المورد" : "Add Resource")}
          </button>
          {resMsg && (
            <span style={{ fontSize: "0.78rem", color: resMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
              {resMsg.text}
            </span>
          )}
        </div>
      </div>

      {/* Audit log */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>📜</span>
          {ar ? "سجل المراجعة الإداري" : "Admin Audit Log"}
          <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
            {auditLogs.length}
          </span>
        </div>
        {logsLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : auditLogs.length === 0 ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", textAlign: "center" as const, padding: "0.75rem 0" }}>
            {ar ? "لا توجد سجلات إدارية بعد" : "No admin records yet"}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 0, maxHeight: 360, overflowY: "auto" }}>
            {auditLogs.slice(0, 50).map((log, idx) => {
              const dateStr = new Date(log.createdAt).toLocaleString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
              return (
                <div key={log.id} style={{ display: "flex", gap: "0.65rem", padding: "0.55rem 0", borderBottom: idx < auditLogs.length - 1 ? "1px solid var(--k-divider)" : "none" }}>
                  <span style={{ fontSize: "0.7rem", padding: "0.1rem 0.4rem", background: "var(--k-bg-3)", border: "1px solid var(--k-border)", borderRadius: "999px", color: "var(--k-fg-faint)", height: "fit-content", flexShrink: 0 }}>
                    {log.category}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.82rem", color: "var(--k-fg)", fontWeight: 600 }}>{log.action}</div>
                    {log.detail && (
                      <div style={{ fontSize: "0.74rem", color: "var(--k-fg-muted)", marginTop: "0.1rem", wordBreak: "break-word" as const }}>{log.detail}</div>
                    )}
                    <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
                      {log.actorName ?? (ar ? "النظام" : "System")} · {dateStr}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
