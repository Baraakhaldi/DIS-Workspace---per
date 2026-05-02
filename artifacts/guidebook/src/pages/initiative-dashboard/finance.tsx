import React, { useEffect, useState } from "react";
import type { ApiInitiativeDashboard, ApiFinanceEntry, ApiBudgetSource } from "@/lib/api";
import {
  fetchDashboardFinance,
  createFinanceEntry,
  updateFinanceEntry,
  fetchBudgetSources,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { canManageFinance, canApproveFinance } from "./permissions";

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

const PAYMENT_TYPES: Record<string, { ar: string; en: string; color: string; bg: string }> = {
  university: { ar: "جامعة", en: "University", color: "#4c8ef7", bg: "rgba(76,142,247,0.12)" },
  custody:    { ar: "عهدة", en: "Custody",    color: "#9b59b6", bg: "rgba(155,89,182,0.12)" },
  direct:     { ar: "مباشر", en: "Direct",    color: "#e87c3e", bg: "rgba(232,124,62,0.12)" },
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
  estimatedCost: string;
  actualCost: string;
  paymentType: string;
  paid: boolean;
  paidBy: string;
}

const emptyForm = (): EntryFormState => ({
  itemName: "", category: "", quantity: "1", estimatedCost: "",
  actualCost: "", paymentType: "direct", paid: false, paidBy: "",
});

export default function FinanceSection({ dashboard, userRole }: FinanceProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [entries, setEntries] = useState<ApiFinanceEntry[]>([]);
  const [sources, setSources] = useState<ApiBudgetSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<EntryFormState>(emptyForm());
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectEntryId, setRejectEntryId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const canManage = canManageFinance(userRole);
  const canApprove = canApproveFinance(userRole);

  useEffect(() => {
    Promise.all([
      fetchDashboardFinance(dashboard.id).then(setEntries),
      fetchBudgetSources(dashboard.id).then(setSources).catch(() => { /* sources optional */ }),
    ])
      .catch(() => setError(ar ? "تعذّر تحميل بيانات الميزانية" : "Failed to load finance data"))
      .finally(() => setLoading(false));
  }, [dashboard.id]);

  const sourcesTotal = sources.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
  const initiativeBudget = parseFloat(dashboard.initiativeBudget ?? "0") || 0;
  // Prefer admin-confirmed source totals if available; fall back to initiative budget field.
  const totalBudget = sourcesTotal > 0 ? sourcesTotal : initiativeBudget;
  const totalEstimated = entries.reduce((sum, e) => sum + (parseFloat(e.estimatedCost) || 0), 0);
  const totalActual = entries.reduce((sum, e) => sum + (parseFloat(e.actualCost ?? "0") || 0), 0);
  const remaining = totalBudget > 0 ? totalBudget - totalEstimated : totalEstimated - totalActual;

  async function handleAddEntry() {
    if (!form.itemName.trim()) { setFormError(ar ? "اسم البند مطلوب" : "Item name required"); return; }
    if (!form.estimatedCost.trim()) { setFormError(ar ? "التكلفة التقديرية مطلوبة" : "Estimated cost required"); return; }
    setFormSubmitting(true);
    setFormError("");
    try {
      const created = await createFinanceEntry(dashboard.id, {
        itemName: form.itemName,
        category: form.category,
        quantity: form.quantity,
        estimatedCost: form.estimatedCost,
        actualCost: form.actualCost || undefined,
        paymentType: form.paymentType,
        paid: form.paid,
        paidBy: form.paidBy || undefined,
      } as Partial<ApiFinanceEntry>);
      setEntries(prev => [...prev, created]);
      setShowAddModal(false);
      setForm(emptyForm());
    } catch (e: unknown) {
      setFormError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred"));
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleApprove(entry: ApiFinanceEntry) {
    setUpdatingId(entry.id);
    try {
      const updated = await updateFinanceEntry(dashboard.id, entry.id, { approvalStatus: "approved" } as Partial<ApiFinanceEntry>);
      setEntries(prev => prev.map(e => e.id === entry.id ? updated : e));
    } catch {}
    setUpdatingId(null);
  }

  async function handleRejectOpen(entry: ApiFinanceEntry) {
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
      } as Partial<ApiFinanceEntry>);
      setEntries(prev => prev.map(e => e.id === rejectEntryId ? updated : e));
      setShowRejectModal(false);
    } catch {}
    setRejectSubmitting(false);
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
    { label: ar ? "إجمالي الميزانية" : "Total Budget", value: totalBudget > 0 ? `${totalBudget.toLocaleString()} ${ar ? "ريال" : "SAR"}` : (ar ? "—" : "—"), color: "#4c8ef7" },
    { label: ar ? "إجمالي التقديري" : "Total Estimated", value: `${totalEstimated.toLocaleString()} ${ar ? "ريال" : "SAR"}`, color: "var(--k-teal)" },
    { label: ar ? "الإنفاق الفعلي" : "Total Spent", value: `${totalActual.toLocaleString()} ${ar ? "ريال" : "SAR"}`, color: "#f39c12" },
    { label: ar ? "المتبقي" : "Remaining", value: `${remaining.toLocaleString()} ${ar ? "ريال" : "SAR"}`, color: remaining >= 0 ? "#27ae60" : "#e74c3c" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            {ar ? "إدارة المالية" : "Finance Tracker"}
          </div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "ميزانية المبادرة وبنود الصرف" : "Initiative Budget & Expenses"}
          </h2>
        </div>
        {canManage && (
          <button
            onClick={() => { setShowAddModal(true); setForm(emptyForm()); setFormError(""); }}
            style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}
          >
            + {ar ? "إضافة بند" : "Add Entry"}
          </button>
        )}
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 0.95rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.55rem" }}>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-teal)" }}>
                {ar ? "إجمالي التمويل المعتمد" : "Total Confirmed Funding"}
              </span>
              <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--k-teal)", fontFamily: "'KFUPM Display', sans-serif" }}>
                {sourcesTotal.toLocaleString()} {ar ? "ريال" : "SAR"}
              </span>
            </div>
          </>
        )}
      </div>

      <div style={{ overflowX: "auto", borderRadius: "0.875rem", border: "1px solid var(--k-divider)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
          <thead>
            <tr style={{ background: "var(--k-bg-2)", borderBottom: "1px solid var(--k-divider)" }}>
              {[
                ar ? "اسم البند" : "Item Name",
                ar ? "الفئة/المسار" : "Category/Track",
                ar ? "الكمية" : "Qty",
                ar ? "التكلفة التقديرية" : "Est. Cost",
                ar ? "التكلفة الفعلية" : "Actual Cost",
                ar ? "نوع الدفع" : "Payment Type",
                ar ? "مدفوع؟" : "Paid?",
                ar ? "مُدفوع من" : "Paid By",
                ar ? "حالة التحويل" : "Transfer Status",
                ar ? "حالة الموافقة" : "Approval Status",
                ar ? "سبب الرفض" : "Rejection Reason",
                ar ? "إثبات" : "Proof",
                ...(canApprove ? [ar ? "إجراءات" : "Actions"] : []),
              ].map(h => (
                <th key={h} style={{ padding: "0.65rem 0.85rem", fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-muted)", textAlign: ar ? "right" : "left", whiteSpace: "nowrap", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={canApprove ? 13 : 12} style={{ padding: "2.5rem", textAlign: "center", color: "var(--k-fg-muted)", fontSize: "0.9rem" }}>
                  {ar ? "لا توجد بنود مالية بعد" : "No finance entries yet"}
                </td>
              </tr>
            ) : entries.map((entry, idx) => {
              const pt = PAYMENT_TYPES[entry.paymentType] ?? PAYMENT_TYPES.direct;
              const ap = APPROVAL_STATUS[entry.approvalStatus] ?? APPROVAL_STATUS.pending;
              return (
                <tr key={entry.id} style={{ borderBottom: "1px solid var(--k-divider)", background: idx % 2 === 0 ? "transparent" : "rgba(255,255,255,0.015)" }}>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", fontWeight: 600, whiteSpace: "nowrap", maxWidth: 200 }}>{entry.itemName}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{categoryLabel(entry.category)}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{entry.quantity}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: "var(--k-fg)", whiteSpace: "nowrap" }}>{parseFloat(entry.estimatedCost).toLocaleString()} {ar ? "ر" : "SAR"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.88rem", color: entry.actualCost ? "var(--k-fg)" : "var(--k-fg-faint)", whiteSpace: "nowrap" }}>
                    {entry.actualCost ? `${parseFloat(entry.actualCost).toLocaleString()} ${ar ? "ر" : "SAR"}` : "—"}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.55rem", borderRadius: "999px", background: pt.bg, color: pt.color }}>
                      {ar ? pt.ar : pt.en}
                    </span>
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "0.88rem" }}>{entry.paid ? "✅" : "❌"}</span>
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{entry.paidBy ?? "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.82rem", color: "var(--k-fg-muted)", whiteSpace: "nowrap" }}>{entry.transferStatus ?? "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, padding: "0.2rem 0.55rem", borderRadius: "999px", background: ap.bg, color: ap.color }}>
                      {ar ? ap.ar : ap.en}
                    </span>
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", fontSize: "0.78rem", color: "var(--k-fg-muted)", maxWidth: 160 }}>
                    {entry.rejectionReason ? (
                      <span title={entry.rejectionReason} style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.rejectionReason}</span>
                    ) : "—"}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                    {entry.proofUrl ? (
                      <a href={entry.proofUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--k-teal)", fontSize: "0.82rem" }}>
                        {ar ? "عرض" : "View"}
                      </a>
                    ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>—</span>}
                  </td>
                  {canApprove && (
                    <td style={{ padding: "0.7rem 0.85rem", whiteSpace: "nowrap" }}>
                      {entry.approvalStatus === "pending" ? (
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button
                            onClick={() => handleApprove(entry)}
                            disabled={updatingId === entry.id}
                            style={{ ...btnBase, padding: "0.3rem 0.65rem", background: "rgba(39,174,96,0.12)", border: "1px solid rgba(39,174,96,0.35)", color: "#27ae60", fontSize: "0.75rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}
                          >
                            {ar ? "قبول" : "Approve"}
                          </button>
                          <button
                            onClick={() => handleRejectOpen(entry)}
                            disabled={updatingId === entry.id}
                            style={{ ...btnBase, padding: "0.3rem 0.65rem", background: "rgba(231,76,60,0.1)", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.75rem", borderRadius: "0.4rem", opacity: updatingId === entry.id ? 0.6 : 1 }}
                          >
                            {ar ? "رفض" : "Reject"}
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)" }}>—</span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 540, display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "90vh", overflowY: "auto" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>
              {ar ? "إضافة بند مالي" : "Add Finance Entry"}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "اسم البند*" : "Item Name*"}</label>
                <input style={input} value={form.itemName} onChange={e => setForm(f => ({ ...f, itemName: e.target.value }))} placeholder={ar ? "إيجار القاعة" : "Venue rental"} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الفئة/المسار" : "Category/Track"}</label>
                <select style={input} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                  <option value="">{ar ? "— اختر —" : "— Select —"}</option>
                  {CATEGORY_TRACKS.map(c => <option key={c.key} value={c.key}>{ar ? c.ar : c.en}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الكمية" : "Quantity"}</label>
                <input style={input} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="1" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "التكلفة التقديرية (ريال)*" : "Estimated Cost (SAR)*"}</label>
                <input style={input} type="number" value={form.estimatedCost} onChange={e => setForm(f => ({ ...f, estimatedCost: e.target.value }))} placeholder="5000" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "التكلفة الفعلية (اختياري)" : "Actual Cost (optional)"}</label>
                <input style={input} type="number" value={form.actualCost} onChange={e => setForm(f => ({ ...f, actualCost: e.target.value }))} placeholder="0" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "نوع الدفع" : "Payment Type"}</label>
                <select style={input} value={form.paymentType} onChange={e => setForm(f => ({ ...f, paymentType: e.target.value }))}>
                  <option value="university">{ar ? "جامعة" : "University"}</option>
                  <option value="custody">{ar ? "عهدة" : "Custody"}</option>
                  <option value="direct">{ar ? "مباشر" : "Direct"}</option>
                </select>
              </div>
              <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <input type="checkbox" id="paid-check" checked={form.paid} onChange={e => setForm(f => ({ ...f, paid: e.target.checked }))} style={{ width: "1rem", height: "1rem", cursor: "pointer" }} />
                <label htmlFor="paid-check" style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", cursor: "pointer" }}>{ar ? "تم الدفع" : "Paid"}</label>
              </div>
              {form.paid && (
                <div style={{ gridColumn: "1/-1" }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "مُدفوع من" : "Paid By"}</label>
                  <input style={input} value={form.paidBy} onChange={e => setForm(f => ({ ...f, paidBy: e.target.value }))} placeholder={ar ? "اسم المسؤول" : "Responsible person"} />
                </div>
              )}
            </div>
            {formError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{formError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowAddModal(false)} style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button onClick={handleAddEntry} disabled={formSubmitting} style={{ ...btnBase, padding: "0.6rem 1.4rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", opacity: formSubmitting ? 0.7 : 1 }}>
                {formSubmitting ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة" : "Add")}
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
