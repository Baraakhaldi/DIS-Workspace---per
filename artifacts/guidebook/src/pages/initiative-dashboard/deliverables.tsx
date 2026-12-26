import React, { useEffect, useState } from "react";
import type { ApiInitiativeDashboard, ApiDeliverable, ApiDeliverableSubmission } from "@/lib/api";
import {
  fetchDeliverables,
  submitDeliverable,
  adminReviewDeliverable,
  getAuthHeaders, resolveFileUrl,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { useUpload } from "@workspace/object-storage-web";

type DeliverableStatus = "pending" | "submitted" | "needs_revision" | "approved" | "rejected" | "overdue";

const STATUS_META: Record<DeliverableStatus, { ar: string; en: string; color: string; bg: string }> = {
  pending:        { ar: "في الانتظار",    en: "Pending",       color: "#64748b", bg: "rgba(100,116,139,0.12)" },
  submitted:      { ar: "مُقدَّم",         en: "Submitted",     color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  needs_revision: { ar: "يحتاج مراجعة",  en: "Needs Revision", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  approved:       { ar: "معتمد",          en: "Approved",      color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  rejected:       { ar: "مرفوض",          en: "Rejected",      color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
  overdue:        { ar: "متأخر",          en: "Overdue",       color: "#e87c3e", bg: "rgba(232,124,62,0.12)" },
};

const OUTPUT_TYPE_META: Record<string, { ar: string; en: string; icon: string }> = {
  file:     { ar: "ملف",     en: "File",     icon: "📄" },
  link:     { ar: "رابط",    en: "Link",     icon: "🔗" },
  text:     { ar: "نص",      en: "Text",     icon: "✏️" },
  image:    { ar: "صورة",    en: "Image",    icon: "🖼️" },
  document: { ar: "وثيقة",   en: "Document", icon: "📋" },
  other:    { ar: "أخرى",    en: "Other",    icon: "📦" },
};

const STAGE_META: Record<string, { ar: string; en: string; color: string }> = {
  before_event: { ar: "ما قبل الحدث",   en: "Before Event", color: "#3498db" },
  during_event: { ar: "خلال فترة الحدث", en: "During Event", color: "#f39c12" },
  after_event:  { ar: "ما بعد الحدث",   en: "After Event",  color: "#9b59b6" },
};

const btnBase: React.CSSProperties = {
  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  cursor: "pointer",
  borderRadius: "0.55rem",
  fontWeight: 700,
  transition: "all 0.15s",
  border: "none",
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

interface WithSubmission extends ApiDeliverable {
  submission?: ApiDeliverableSubmission | null;
}

interface Props {
  dashboard: ApiInitiativeDashboard;
  isAdmin: boolean;
  userRole?: string;
}

function StatusBadge({ status, ar }: { status: DeliverableStatus; ar: boolean }) {
  const m = STATUS_META[status] ?? STATUS_META.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "0.25rem",
      padding: "0.2rem 0.6rem", borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700,
      color: m.color, background: m.bg,
    }}>
      {ar ? m.ar : m.en}
    </span>
  );
}

function SubmitForm({
  deliverable,
  existing,
  dashboardId,
  onSubmitted,
  ar,
}: {
  deliverable: ApiDeliverable;
  existing?: ApiDeliverableSubmission | null;
  dashboardId: number;
  onSubmitted: (sub: ApiDeliverableSubmission) => void;
  ar: boolean;
}) {
  const [text, setText] = useState(existing?.submittedText ?? "");
  const [link, setLink] = useState(existing?.submittedLinkUrl ?? "");
  const [note, setNote] = useState(existing?.submittedNote ?? "");
  const [fileUrl, setFileUrl] = useState(existing?.submittedFileUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const { uploadFile, isUploading } = useUpload({
    getHeaders: getAuthHeaders,
    onSuccess: (response) => setFileUrl(response.objectPath),
    onError: (e) => setMsg({ type: "err", text: e.message }),
  });

  const type = deliverable.outputType;
  const needsFile = type === "file" || type === "image" || type === "document";
  const needsLink = type === "link";
  const needsText = type === "text";

  async function handleSubmit() {
    setSaving(true); setMsg(null);
    try {
      const sub = await submitDeliverable(dashboardId, deliverable.id, {
        submittedText: text.trim() || undefined,
        submittedFileUrl: fileUrl.trim() || undefined,
        submittedLinkUrl: link.trim() || undefined,
        submittedNote: note.trim() || undefined,
      });
      setMsg({ type: "ok", text: ar ? "تم التقديم بنجاح" : "Submitted successfully" });
      onSubmitted(sub);
    } catch (e) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل التقديم" : "Submission failed") });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3500);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "0.75rem" }}>
      {needsFile && (
        <div>
          <label style={labelStyle}>{ar ? "رفع الملف" : "Upload File"}</label>
          {fileUrl ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <a href={resolveFileUrl(fileUrl)} target="_blank" rel="noreferrer" style={{ color: "var(--k-teal)", fontSize: "0.82rem" }}>
                {ar ? "عرض الملف" : "View File"}
              </a>
              <button onClick={() => setFileUrl("")} style={{ ...btnBase, padding: "0.2rem 0.5rem", background: "none", color: "var(--k-fg-muted)", fontSize: "0.75rem" }}>
                ×
              </button>
            </div>
          ) : (
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
              <input type="file" style={{ display: "none" }} onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadFile(f);
              }} />
              <span style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
                {isUploading ? (ar ? "جاري الرفع…" : "Uploading…") : (ar ? "اختر ملفاً" : "Choose File")}
              </span>
            </label>
          )}
        </div>
      )}

      {needsLink && (
        <div>
          <label style={labelStyle}>{ar ? "الرابط" : "Link URL"}</label>
          <input style={inputStyle} value={link} onChange={e => setLink(e.target.value)}
            placeholder={ar ? "https://..." : "https://..."} dir="ltr" />
        </div>
      )}

      {needsText && (
        <div>
          <label style={labelStyle}>{ar ? "المحتوى النصي" : "Text Content"}</label>
          <textarea style={{ ...inputStyle, minHeight: 80, resize: "vertical" as const }}
            value={text} onChange={e => setText(e.target.value)}
            placeholder={ar ? "اكتب المحتوى هنا…" : "Write content here…"} />
        </div>
      )}

      {type === "other" && (
        <div>
          <label style={labelStyle}>{ar ? "رفع ملف أو أدخل رابطاً" : "Upload File or Enter Link"}</label>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {!fileUrl && (
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <input type="file" style={{ display: "none" }} onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile(f);
                }} />
                <span style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
                  {isUploading ? (ar ? "جاري الرفع…" : "Uploading…") : (ar ? "رفع ملف" : "Upload File")}
                </span>
              </label>
            )}
            {fileUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <a href={resolveFileUrl(fileUrl)} target="_blank" rel="noreferrer" style={{ color: "var(--k-teal)", fontSize: "0.82rem" }}>{ar ? "عرض الملف" : "View File"}</a>
                <button onClick={() => setFileUrl("")} style={{ ...btnBase, padding: "0.2rem 0.5rem", background: "none", color: "var(--k-fg-muted)", fontSize: "0.75rem" }}>×</button>
              </div>
            )}
            <input style={inputStyle} value={link} onChange={e => setLink(e.target.value)} placeholder={ar ? "أو أدخل رابطاً…" : "Or enter a link…"} dir="ltr" />
          </div>
        </div>
      )}

      <div>
        <label style={labelStyle}>{ar ? "ملاحظة (اختياري)" : "Note (optional)"}</label>
        <textarea style={{ ...inputStyle, minHeight: 60, resize: "vertical" as const }}
          value={note} onChange={e => setNote(e.target.value)}
          placeholder={ar ? "أي ملاحظات إضافية…" : "Any additional notes…"} />
      </div>

      {msg && (
        <div style={{ padding: "0.55rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.82rem",
          background: msg.type === "ok" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
          border: `1px solid ${msg.type === "ok" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
          color: msg.type === "ok" ? "#22c55e" : "#ef4444" }}>
          {msg.text}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={saving || isUploading}
        style={{ ...btnBase, padding: "0.65rem 1.25rem", background: saving ? "rgba(26,171,181,0.4)" : "var(--k-teal)", color: "#fff", fontSize: "0.88rem", alignSelf: "flex-start" }}
      >
        {saving ? (ar ? "جاري التقديم…" : "Submitting…") : (ar ? "تقديم" : "Submit")}
      </button>
    </div>
  );
}

function AdminReviewPanel({
  submission,
  dashboardId,
  deliverableId,
  onReviewed,
  ar,
}: {
  submission: ApiDeliverableSubmission;
  dashboardId: number;
  deliverableId: number;
  onReviewed: (sub: ApiDeliverableSubmission) => void;
  ar: boolean;
}) {
  const [action, setAction] = useState<"approve" | "reject" | "revision" | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleReview() {
    if (!action) return;
    if ((action === "reject" || action === "revision") && !note.trim()) {
      setMsg({ type: "err", text: ar ? "يرجى إدخال سبب" : "Please enter a reason" });
      return;
    }
    setSaving(true); setMsg(null);
    try {
      const updated = await adminReviewDeliverable(dashboardId, deliverableId, { action, reviewNote: note.trim() || undefined });
      onReviewed(updated);
      setAction(null); setNote("");
      setMsg({ type: "ok", text: ar ? "تمت المراجعة" : "Reviewed" });
    } catch (e) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : (ar ? "فشل" : "Failed") });
    } finally {
      setSaving(false);
      setTimeout(() => setMsg(null), 3000);
    }
  }

  if (submission.status !== "submitted" && submission.status !== "needs_revision") return null;

  return (
    <div style={{ marginTop: "0.75rem", padding: "0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "0.65rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--k-fg-muted)" }}>{ar ? "مراجعة التقديم" : "Review Submission"}</div>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {[
          { key: "approve" as const, arLabel: "اعتماد", enLabel: "Approve", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
          { key: "revision" as const, arLabel: "يحتاج مراجعة", enLabel: "Needs Revision", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
          { key: "reject" as const, arLabel: "رفض", enLabel: "Reject", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
        ].map(opt => (
          <button key={opt.key} onClick={() => setAction(action === opt.key ? null : opt.key)}
            style={{ ...btnBase, padding: "0.35rem 0.85rem", fontSize: "0.8rem",
              background: action === opt.key ? opt.bg : "var(--k-bg-2)",
              border: `1px solid ${action === opt.key ? opt.color : "var(--k-border)"}`,
              color: action === opt.key ? opt.color : "var(--k-fg-muted)" }}>
            {ar ? opt.arLabel : opt.enLabel}
          </button>
        ))}
      </div>
      {action && action !== "approve" && (
        <div>
          <label style={labelStyle}>{ar ? (action === "revision" ? "تعليق المراجعة" : "سبب الرفض") : (action === "revision" ? "Revision Comment" : "Rejection Reason")}</label>
          <textarea style={{ ...inputStyle, minHeight: 60, resize: "vertical" as const }}
            value={note} onChange={e => setNote(e.target.value)}
            placeholder={ar ? "أدخل سبباً أو تعليقاً…" : "Enter reason or comment…"} />
        </div>
      )}
      {action && (
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button onClick={handleReview} disabled={saving}
            style={{ ...btnBase, padding: "0.45rem 1rem", background: saving ? "rgba(26,171,181,0.4)" : "var(--k-teal)", color: "#fff", fontSize: "0.82rem" }}>
            {saving ? (ar ? "جاري…" : "Saving…") : (ar ? "تأكيد" : "Confirm")}
          </button>
          <button onClick={() => { setAction(null); setNote(""); }}
            style={{ ...btnBase, padding: "0.45rem 0.75rem", background: "none", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
            {ar ? "إلغاء" : "Cancel"}
          </button>
        </div>
      )}
      {msg && (
        <div style={{ fontSize: "0.8rem", color: msg.type === "ok" ? "#22c55e" : "#ef4444" }}>{msg.text}</div>
      )}
    </div>
  );
}

function DeliverableCard({
  item,
  dashboardId,
  isAdmin,
  isLeader,
  ar,
  onSubUpdated,
}: {
  item: WithSubmission;
  dashboardId: number;
  isAdmin: boolean;
  isLeader: boolean;
  ar: boolean;
  onSubUpdated: (deliverableId: number, sub: ApiDeliverableSubmission) => void;
}) {
  const [open, setOpen] = useState(false);
  const status = (item.submission?.status ?? item.effectiveStatus ?? "pending") as DeliverableStatus;
  const sm = STATUS_META[status] ?? STATUS_META.pending;
  const outputMeta = OUTPUT_TYPE_META[item.outputType] ?? OUTPUT_TYPE_META.other;
  const canSubmit = isLeader && (status === "pending" || status === "needs_revision" || status === "rejected" || status === "overdue");
  const canReview = isAdmin && item.submission?.status === "submitted";

  return (
    <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", overflow: "hidden" }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ ...btnBase, width: "100%", padding: "1rem 1.25rem", background: "none", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", textAlign: "inherit" as const }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: "1.25rem" }}>{outputMeta.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "0.9rem", color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {ar ? item.titleAr : (item.titleEn || item.titleAr)}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.2rem", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", fontWeight: 600 }}>
                {ar ? outputMeta.ar : outputMeta.en}
              </span>
              {item.deadline && (
                <span style={{ fontSize: "0.72rem", color: status === "overdue" ? "#e87c3e" : "var(--k-fg-faint)" }}>
                  {ar ? "الموعد:" : "Due:"} {item.deadline}
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
          <StatusBadge status={status} ar={ar} />
          <span style={{ color: "var(--k-fg-faint)", fontSize: "0.75rem" }}>{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {open && (
        <div style={{ padding: "0 1.25rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {item.description && (
            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--k-fg-muted)", lineHeight: 1.6 }}>
              {item.description}
            </p>
          )}
          {item.templateUrl && (
            <a href={item.templateUrl} target="_blank" rel="noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", color: "var(--k-teal)", fontSize: "0.82rem", fontWeight: 600 }}>
              📎 {ar ? "تحميل النموذج" : "Download Template"}
            </a>
          )}

          {item.submission && (
            <div style={{ padding: "0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "0.65rem" }}>
              <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.5rem" }}>
                {ar ? "التقديم الحالي" : "Current Submission"}
              </div>
              {item.submission.submittedText && (
                <p style={{ margin: "0 0 0.35rem", fontSize: "0.84rem", color: "var(--k-fg)" }}>{item.submission.submittedText}</p>
              )}
              {item.submission.submittedFileUrl && (
                <a href={item.submission.submittedFileUrl} target="_blank" rel="noreferrer"
                  style={{ color: "var(--k-teal)", fontSize: "0.82rem", display: "block", marginBottom: "0.35rem" }}>
                  📄 {ar ? "عرض الملف" : "View File"}
                </a>
              )}
              {item.submission.submittedLinkUrl && (
                <a href={item.submission.submittedLinkUrl} target="_blank" rel="noreferrer"
                  style={{ color: "var(--k-teal)", fontSize: "0.82rem", display: "block", marginBottom: "0.35rem" }}>
                  🔗 {item.submission.submittedLinkUrl}
                </a>
              )}
              {item.submission.submittedNote && (
                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--k-fg-muted)", fontStyle: "italic" }}>{item.submission.submittedNote}</p>
              )}
              {item.submission.reviewNote && (
                <div style={{ marginTop: "0.5rem", padding: "0.5rem 0.65rem", background: "var(--k-c-amber-bg)", border: "1px solid var(--k-c-amber-border)", borderRadius: "0.4rem", fontSize: "0.8rem", color: "var(--k-c-amber)" }}>
                  💬 {item.submission.reviewNote}
                </div>
              )}
            </div>
          )}

          {canSubmit && (
            <SubmitForm
              deliverable={item}
              existing={item.submission}
              dashboardId={dashboardId}
              ar={ar}
              onSubmitted={(sub) => onSubUpdated(item.id, sub)}
            />
          )}

          {canReview && item.submission && (
            <AdminReviewPanel
              submission={item.submission}
              dashboardId={dashboardId}
              deliverableId={item.id}
              ar={ar}
              onReviewed={(sub) => onSubUpdated(item.id, sub)}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function DeliverablesSection({ dashboard, isAdmin, userRole }: Props) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const isLeader = isAdmin || userRole === "leader" || userRole === "submitter";

  const [items, setItems] = useState<WithSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDeliverables(dashboard.id)
      .then(setItems)
      .catch(e => setError(e instanceof Error ? e.message : (ar ? "فشل التحميل" : "Load failed")))
      .finally(() => setLoading(false));
  }, [dashboard.id, ar]);

  function handleSubUpdated(deliverableId: number, sub: ApiDeliverableSubmission) {
    setItems(prev => prev.map(d => d.id === deliverableId ? { ...d, submission: sub } : d));
  }

  const STAGES: Array<{ key: string; meta: typeof STAGE_META[string] }> = [
    { key: "before_event", meta: STAGE_META.before_event },
    { key: "during_event", meta: STAGE_META.during_event },
    { key: "after_event",  meta: STAGE_META.after_event  },
  ];

  const groupedByStage = STAGES.map(s => ({
    ...s,
    deliverables: items.filter(d => d.eventStage === s.key),
  })).filter(g => g.deliverables.length > 0);

  const totalCount = items.length;
  const approvedCount = items.filter(d => d.submission?.status === "approved").length;
  const pendingCount = items.filter(d => d.effectiveStatus === "pending" || d.effectiveStatus === "overdue").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.35rem" }}>
          {ar ? "المتطلبات الإلزامية" : "Required Deliverables"}
        </div>
        <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "var(--k-fg)", margin: 0 }}>
          {ar ? "المتطلبات الإلزامية" : "Required Deliverables"}
        </h2>
        <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: "0.4rem 0 0" }}>
          {ar ? "المتطلبات التي يجب تسليمها في كل مرحلة من مراحل الفعالية" : "Deliverables required at each stage of the event"}
        </p>
      </div>

      {totalCount > 0 && (
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {[
            { label: ar ? "الإجمالي" : "Total", value: totalCount, color: "var(--k-fg-muted)" },
            { label: ar ? "معتمد" : "Approved", value: approvedCount, color: "#22c55e" },
            { label: ar ? "متبقي" : "Pending", value: pendingCount, color: "#f59e0b" },
          ].map(s => (
            <div key={s.label} style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.75rem", padding: "0.75rem 1.25rem" }}>
              <div style={{ fontSize: "1.25rem", fontWeight: 800, color: s.color, fontFamily: "'KFUPM Display', sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
      )}

      {error && (
        <div style={{ padding: "0.75rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "0.65rem", color: "#ef4444", fontSize: "0.84rem" }}>
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div style={{
          padding: "3rem 1.5rem", background: "var(--k-bg-2)", border: "1px dashed var(--k-divider)",
          borderRadius: "1rem", textAlign: "center",
        }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>📋</div>
          <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", marginBottom: "0.4rem" }}>
            {ar ? "لا توجد متطلبات بعد" : "No Deliverables Yet"}
          </div>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: 0 }}>
            {ar ? "سيقوم الإدارة بإضافة المتطلبات الإلزامية من قسم الإدارة" : "Admin will add required deliverables from the Admin section"}
          </p>
        </div>
      )}

      {groupedByStage.map(group => (
        <div key={group.key}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "0.75rem" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: group.meta.color, flexShrink: 0 }} />
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "0.95rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? group.meta.ar : group.meta.en}
            </h3>
            <span style={{ fontSize: "0.75rem", color: "var(--k-fg-faint)", background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "999px", padding: "0.1rem 0.5rem" }}>
              {group.deliverables.length}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {group.deliverables.map(d => (
              <DeliverableCard
                key={d.id}
                item={d}
                dashboardId={dashboard.id}
                isAdmin={isAdmin}
                isLeader={isLeader}
                ar={ar}
                onSubUpdated={handleSubUpdated}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
