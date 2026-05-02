import React, { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import type {
  ApiInitiativeDashboard,
  ApiFinanceEntry,
  ApiInitiativeLog,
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
} from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA } from "./placeholder-data";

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

  // ─── Status & lifecycle ───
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
  }, [dashboard.initiativeStatus, dashboard.editingLocked, dashboard.reviewedAt, dashboard.adminNotes]);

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

  useEffect(() => { loadFinance(); loadLogs(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [dashboard.id]);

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

      {/* Status & lifecycle */}
      <div style={card}>
        <div style={sectionTitle}>
          <span>🛡️</span>
          {ar ? "الحالة ودورة الحياة" : "Status & Lifecycle"}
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
