import { useState, useEffect, useCallback } from "react";
import { useRoute, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { isAdminAuthenticated, getStoredAdminRole } from "./admin-login";
import {
  fetchDashboardBySlugAdmin, adminUpdateInitiativeStatus,
  adminToggleLock, adminMarkReviewed,
  adminApproveFiance, adminRejectFinance, adminRejectInitiative,
  fetchDashboardFinanceAdmin, fetchTeamPositionsAdmin, fetchDashboardLogsAdmin,
  fetchInitiativeNotes, createInitiativeNote, deleteInitiativeNote,
  type ApiFinanceEntry, type ApiAdminDashboardDetail, type ApiTeamPosition, type ApiInitiativeLog, type ApiInitiativeNote,
} from "@/lib/api";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";

const SESSION_KEY = "k_admin_auth";

const STATUS_OPTIONS = ["مقترحة", "قيد الدراسة", "مقبولة", "مرفوضة", "مؤجلة"];

const STATUS_PAL: Record<string, { bg: string; c: string; b: string }> = {
  "مقترحة":      { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { bg: "var(--k-c-amber-bg)",  c: "var(--k-c-amber)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { bg: "var(--k-c-orange-bg)", c: "var(--k-c-orange)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { bg: "var(--k-bg-2)",        c: "var(--k-fg-60)",    b: "var(--k-divider)"         },
};

const STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  "مقترحة":      { ar: "مقترحة",      en: "Proposed" },
  "قيد الدراسة": { ar: "قيد الدراسة", en: "Under Review" },
  "مقبولة":      { ar: "مقبولة",      en: "Accepted" },
  "مرفوضة":      { ar: "مرفوضة",      en: "Rejected" },
  "مؤجلة":       { ar: "مؤجلة",       en: "Deferred" },
};

const TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  conference:  { ar: "مؤتمر",   en: "Conference" },
  forum:       { ar: "ملتقى",   en: "Forum" },
  competition: { ar: "مسابقة",  en: "Competition" },
  exhibition:  { ar: "معرض",    en: "Exhibition" },
  campaign:    { ar: "حملة",    en: "Campaign" },
  other:       { ar: "أخرى",    en: "Other" },
};

function formatDate(iso: string, ar: boolean) {
  try {
    return new Date(iso).toLocaleDateString(ar ? "ar-SA" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  } catch { return iso; }
}

export default function AdminInitiativeDetailPage() {
  const [, params] = useRoute<{ slug: string }>("/admin/dashboard/acceptance/:slug");
  const slug = params?.slug ?? "";
  const [, setLocation] = useLocation();
  const { dir, lang } = useLanguage();
  const ar = lang === "ar";

  const [detail, setDetail] = useState<ApiAdminDashboardDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [financeEntries, setFinanceEntries] = useState<ApiFinanceEntry[]>([]);
  const [teamPositions, setTeamPositions] = useState<ApiTeamPosition[]>([]);
  const [dashboardLogs, setDashboardLogs] = useState<ApiInitiativeLog[]>([]);
  const [logsTab, setLogsTab] = useState<"all" | "admin" | "finance" | "task">("admin");

  const [statusDraft, setStatusDraft] = useState("");
  const [statusSaving, setStatusSaving] = useState(false);
  const [lockSaving, setLockSaving] = useState(false);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectSaving, setRejectSaving] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [notes, setNotes] = useState<ApiInitiativeNote[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteContext, setNoteContext] = useState("general");
  const [noteSaving, setNoteSaving] = useState(false);

  const showMsg = (type: "ok" | "err", text: string) => {
    setActionMsg({ type, text });
    setTimeout(() => setActionMsg(null), 3000);
  };

  const load = useCallback(async () => {
    if (!slug) return;
    try {
      const d = await fetchDashboardBySlugAdmin(slug);
      setDetail(d);
      setStatusDraft(d.initiativeStatus ?? "");
      const [finance, team, logs, notesList] = await Promise.all([
        fetchDashboardFinanceAdmin(d.id),
        fetchTeamPositionsAdmin(d.id).catch(() => [] as ApiTeamPosition[]),
        fetchDashboardLogsAdmin(d.id).catch(() => [] as ApiInitiativeLog[]),
        fetchInitiativeNotes(d.id).catch(() => [] as ApiInitiativeNote[]),
      ]);
      setFinanceEntries(finance);
      setTeamPositions(team);
      setDashboardLogs(logs);
      setNotes(notesList);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("403") || msg.includes("Forbidden")) setError("forbidden");
      else setError("not_found");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!isAdminAuthenticated()) { setLocation("/admin"); return; }
    const role = getStoredAdminRole();
    if (role !== "super_admin" && role !== "admin") { setLocation("/admin/dashboard"); return; }
    load();
  }, [setLocation, load]);

  async function handleChangeStatus() {
    if (!detail || !statusDraft || statusDraft === detail.initiativeStatus) return;
    setStatusSaving(true);
    try {
      const updated = await adminUpdateInitiativeStatus(detail.id, statusDraft);
      setDetail(d => d ? { ...d, initiativeStatus: updated.initiativeStatus } : d);
      showMsg("ok", ar ? "تم تغيير الحالة بنجاح" : "Status updated successfully");
    } catch {
      showMsg("err", ar ? "حدث خطأ أثناء تغيير الحالة" : "Failed to change status");
    } finally { setStatusSaving(false); }
  }

  async function handleToggleLock() {
    if (!detail) return;
    setLockSaving(true);
    try {
      const updated = await adminToggleLock(detail.id, !detail.editingLocked);
      setDetail(d => d ? { ...d, editingLocked: updated.editingLocked } : d);
      showMsg("ok", ar
        ? (updated.editingLocked ? "تم قفل التحرير" : "تم فتح التحرير")
        : (updated.editingLocked ? "Editing locked" : "Editing unlocked"));
    } catch {
      showMsg("err", ar ? "حدث خطأ" : "Failed");
    } finally { setLockSaving(false); }
  }

  async function handleMarkReviewed() {
    if (!detail) return;
    setReviewSaving(true);
    try {
      await adminMarkReviewed(detail.id);
      setDetail(d => d ? { ...d, reviewedAt: new Date().toISOString() } : d);
      showMsg("ok", ar ? "تم وضع علامة مراجعة" : "Marked as reviewed");
    } catch {
      showMsg("err", ar ? "حدث خطأ" : "Failed");
    } finally { setReviewSaving(false); }
  }

  async function handleAddNote() {
    if (!detail || !noteDraft.trim()) return;
    setNoteSaving(true);
    try {
      const created = await createInitiativeNote(detail.id, { content: noteDraft.trim(), context: noteContext });
      setNotes(prev => [created, ...prev]);
      setNoteDraft("");
      showMsg("ok", ar ? "تم حفظ الملاحظة" : "Note saved");
    } catch {
      showMsg("err", ar ? "حدث خطأ أثناء الحفظ" : "Failed to save note");
    } finally { setNoteSaving(false); }
  }

  async function handleDeleteNote(noteId: number) {
    if (!detail) return;
    try {
      await deleteInitiativeNote(detail.id, noteId);
      setNotes(prev => prev.filter(n => n.id !== noteId));
    } catch {
      showMsg("err", ar ? "حدث خطأ أثناء الحذف" : "Failed to delete note");
    }
  }

  async function handleRejectInitiative() {
    if (!detail || !rejectReason.trim()) return;
    setRejectSaving(true);
    try {
      const updated = await adminRejectInitiative(detail.id, rejectReason.trim());
      setDetail(d => d ? { ...d, adminRejected: updated.adminRejected, adminRejectionReason: updated.adminRejectionReason, reviewedAt: updated.reviewedAt } : d);
      setRejectReason("");
      showMsg("ok", ar ? "تم رفض المبادرة" : "Initiative rejected");
    } catch {
      showMsg("err", ar ? "حدث خطأ" : "Failed");
    } finally { setRejectSaving(false); }
  }

  async function handleFinanceApprove(entryId: number) {
    if (!detail) return;
    try {
      const updated = await adminApproveFiance(detail.id, entryId);
      setFinanceEntries(prev => prev.map(e => e.id === entryId ? updated : e));
      showMsg("ok", ar ? "تمت الموافقة" : "Approved");
    } catch { showMsg("err", ar ? "حدث خطأ" : "Failed"); }
  }

  async function handleFinanceReject(entryId: number) {
    const reason = prompt(ar ? "سبب الرفض:" : "Rejection reason:");
    if (!reason || !detail) return;
    try {
      const updated = await adminRejectFinance(detail.id, entryId, reason);
      setFinanceEntries(prev => prev.map(e => e.id === entryId ? updated : e));
      showMsg("ok", ar ? "تم الرفض" : "Rejected");
    } catch { showMsg("err", ar ? "حدث خطأ" : "Failed"); }
  }

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const card: React.CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
  };

  if (loading) return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div style={{ color: "var(--k-fg-muted)" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
    </div>
  );

  if (error) return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div style={{ fontSize: "3rem" }}>🔒</div>
      <h2 style={{ color: "var(--k-fg)", margin: 0 }}>{error === "forbidden" ? (ar ? "غير مصرح" : "Unauthorized") : (ar ? "غير موجود" : "Not Found")}</h2>
      <button onClick={() => setLocation("/admin/dashboard/initiatives")} style={{ ...btnBase, padding: "0.65rem 1.5rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.9rem" }}>
        {ar ? "العودة للقائمة" : "Back to List"}
      </button>
    </div>
  );

  if (!detail) return null;

  const pal = STATUS_PAL[detail.initiativeStatus ?? ""] ?? STATUS_PAL["مقترحة"];
  const typeLabel = TYPE_LABELS[detail.type ?? ""];

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "var(--k-nav-bg)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--k-nav-border)",
        padding: "0 1.5rem",
        height: 60,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={() => setLocation("/admin/dashboard/initiatives")}
            style={{ ...btnBase, background: "transparent", border: "none", padding: "0.4rem", color: "var(--k-fg-muted)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.35rem" }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d={ar ? "M6 3l5 5-5 5" : "M10 3L5 8l5 5"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {ar ? "قائمة المبادرات" : "Initiative List"}
          </button>
          <span style={{ color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>/</span>
          <span style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "0.95rem", color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 220 }}>
            {detail.initiativeName}
          </span>
          <span style={{
            padding: "0.15rem 0.6rem",
            background: pal.bg, color: pal.c, border: `1px solid ${pal.b}`,
            borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0,
          }}>
            {ar ? STATUS_LABELS[detail.initiativeStatus ?? ""]?.ar : STATUS_LABELS[detail.initiativeStatus ?? ""]?.en}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </div>

      {/* Action message */}
      {actionMsg && (
        <div style={{
          position: "fixed", top: 70, insetInlineEnd: "1.5rem", zIndex: 300,
          padding: "0.75rem 1.25rem",
          background: actionMsg.type === "ok" ? "var(--k-teal-18)" : "var(--k-c-orange-bg)",
          border: `1px solid ${actionMsg.type === "ok" ? "var(--k-teal-45)" : "var(--k-c-orange-border)"}`,
          color: actionMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)",
          borderRadius: "0.75rem",
          fontSize: "0.88rem", fontWeight: 600,
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
        }}>
          {actionMsg.text}
        </div>
      )}

      <div style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box", display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        {/* Main column */}
        <div style={{ flex: "1 1 400px", display: "flex", flexDirection: "column", gap: "1.25rem", minWidth: 0 }}>
          {/* Overview card */}
          <div style={{ ...card, background: "linear-gradient(135deg, var(--k-bg-2) 0%, rgba(26,171,181,0.06) 100%)" }}>
            <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--k-fg-faint)", marginBottom: "0.4rem" }}>
              {ar ? "لوحة المبادرة" : "Initiative Dashboard"} — {ar ? "عرض المشرف" : "Admin View"}
            </div>
            <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "clamp(1.2rem, 3vw, 1.7rem)", color: "var(--k-fg)", margin: 0 }}>
              {detail.initiativeName}
            </h1>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
              {typeLabel && (
                <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-teal-18)", color: "var(--k-teal)", border: "1px solid var(--k-teal-45)", borderRadius: "999px", fontWeight: 700 }}>
                  {ar ? typeLabel.ar : typeLabel.en}
                </span>
              )}
              <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-bg)", color: "var(--k-fg-muted)", border: "1px solid var(--k-border)", borderRadius: "999px" }}>
                {detail.trackCount} {ar ? "مسارات" : "tracks"}
              </span>
              {detail.editingLocked && (
                <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-c-orange-bg)", color: "var(--k-c-orange)", border: "1px solid var(--k-c-orange-border)", borderRadius: "999px", fontWeight: 700 }}>
                  🔒 {ar ? "محقون التحرير" : "Edit Locked"}
                </span>
              )}
              {detail.reviewedAt && !detail.adminRejected && (
                <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-c-teal-bg)", color: "var(--k-c-teal)", border: "1px solid var(--k-c-teal-border)", borderRadius: "999px", fontWeight: 700 }}>
                  ✓ {ar ? "تمت المراجعة" : "Reviewed"}
                </span>
              )}
              {detail.adminRejected && (
                <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-c-orange-bg)", color: "var(--k-c-orange)", border: "1px solid var(--k-c-orange-border)", borderRadius: "999px", fontWeight: 700 }}>
                  ✗ {ar ? "مرفوضة إشرافياً" : "Rejected by Admin"}
                </span>
              )}
            </div>
            {detail.adminRejected && detail.adminRejectionReason && (
              <div style={{ marginTop: "0.75rem", padding: "0.6rem 0.9rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", fontSize: "0.82rem", color: "var(--k-c-orange)" }}>
                <span style={{ fontWeight: 700 }}>{ar ? "سبب الرفض: " : "Rejection reason: "}</span>
                {detail.adminRejectionReason}
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
              <InfoBlock label={ar ? "قائد المبادرة" : "Initiative Leader"} value={detail.leaderName || "—"} />
              <InfoBlock label={ar ? "البريد الإلكتروني" : "Email"} value={detail.leaderEmail || "—"} />
              <InfoBlock label={ar ? "تاريخ الإنشاء" : "Created At"} value={formatDate(detail.createdAt, ar)} />
              {detail.reviewedAt && <InfoBlock label={ar ? "تاريخ المراجعة" : "Reviewed At"} value={formatDate(detail.reviewedAt, ar)} />}
            </div>
          </div>

          {/* Phases Timeline */}
          {detail.phases && detail.phases.length > 0 && (
            <div style={card}>
              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
                📅 {ar ? "مراحل المبادرة" : "Initiative Phases"} ({detail.phases.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {detail.phases.map(phase => {
                  const phaseColor =
                    phase.status === "completed" ? { bg: "var(--k-c-teal-bg)", c: "var(--k-c-teal)", b: "var(--k-c-teal-border)" } :
                    phase.status === "active"    ? { bg: "var(--k-c-blue-bg)", c: "var(--k-c-blue)", b: "var(--k-c-blue-border)" } :
                    { bg: "var(--k-bg)", c: "var(--k-fg-muted)", b: "var(--k-border)" };
                  return (
                    <div key={phase.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem" }}>
                      <div>
                        <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--k-fg)" }}>
                          {ar ? phase.name : (phase.nameEn || phase.name)}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)" }}>
                          {phase.startDate} → {phase.endDate}
                        </div>
                      </div>
                      <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.12rem 0.5rem", background: phaseColor.bg, color: phaseColor.c, border: `1px solid ${phaseColor.b}`, borderRadius: "999px", whiteSpace: "nowrap" }}>
                        {phase.status === "completed" ? (ar ? "مكتملة" : "Completed") :
                         phase.status === "active" ? (ar ? "نشطة" : "Active") :
                         (ar ? "قادمة" : "Upcoming")}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Finance entries */}
          {financeEntries.length > 0 && (
            <div style={card}>
              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
                {ar ? "البنود المالية" : "Finance Entries"} ({financeEntries.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {financeEntries.slice(0, 8).map(e => {
                  const approvalPal =
                    e.approvalStatus === "approved" ? { bg: "var(--k-c-teal-bg)", c: "var(--k-c-teal)", b: "var(--k-c-teal-border)" } :
                    e.approvalStatus === "rejected" ? { bg: "var(--k-c-orange-bg)", c: "var(--k-c-orange)", b: "var(--k-c-orange-border)" } :
                    { bg: "var(--k-c-amber-bg)", c: "var(--k-c-amber)", b: "var(--k-c-amber-border)" };
                  return (
                    <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.itemName}</div>
                        <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)" }}>{e.estimatedCost} {ar ? "ريال" : "SAR"}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 }}>
                        <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "0.12rem 0.5rem", background: approvalPal.bg, color: approvalPal.c, border: `1px solid ${approvalPal.b}`, borderRadius: "999px" }}>
                          {e.approvalStatus === "approved" ? (ar ? "موافق" : "Approved") :
                           e.approvalStatus === "rejected" ? (ar ? "مرفوض" : "Rejected") :
                           (ar ? "معلق" : "Pending")}
                        </span>
                        {e.approvalStatus === "pending" && (
                          <>
                            <button onClick={() => handleFinanceApprove(e.id)} style={{ ...btnBase, padding: "0.2rem 0.5rem", background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)", color: "var(--k-c-teal)", fontSize: "0.72rem" }}>
                              {ar ? "موافقة" : "Approve"}
                            </button>
                            <button onClick={() => handleFinanceReject(e.id)} style={{ ...btnBase, padding: "0.2rem 0.5rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", color: "var(--k-c-orange)", fontSize: "0.72rem" }}>
                              {ar ? "رفض" : "Reject"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {/* Team Structure */}
          {teamPositions.length > 0 && (
            <div style={card}>
              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
                👥 {ar ? "الهيكل التنظيمي" : "Team Structure"} ({teamPositions.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {teamPositions.map(pos => (
                  <div key={pos.id} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    gap: "0.75rem", padding: "0.45rem 0.75rem",
                    background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem",
                    paddingInlineStart: `${0.75 + (pos.layer ?? 0) * 1.25}rem`,
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ar ? pos.title : (pos.titleEn || pos.title)}
                      </div>
                      {pos.trackKey && (
                        <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>{pos.trackKey}</div>
                      )}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: pos.assignedUserName ? "var(--k-fg)" : "var(--k-fg-faint)", flexShrink: 0, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {pos.assignedUserName ?? pos.assignedNameOverride ?? (ar ? "—" : "—")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audit Logs */}
          {(() => {
            const filtered = dashboardLogs.filter(l =>
              logsTab === "all" ? true :
              logsTab === "admin" ? l.category === "admin" :
              logsTab === "finance" ? l.category === "finance" :
              l.category === "task"
            );
            return (
              <div style={card}>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
                  📋 {ar ? "سجل العمليات" : "Audit Log"}
                </div>
                <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                  {(["admin", "all", "finance", "task"] as const).map(tab => (
                    <button key={tab} onClick={() => setLogsTab(tab)} style={{
                      ...btnBase,
                      padding: "0.25rem 0.65rem", fontSize: "0.76rem",
                      background: logsTab === tab ? "var(--k-teal-18)" : "var(--k-bg)",
                      border: `1px solid ${logsTab === tab ? "var(--k-teal-45)" : "var(--k-border)"}`,
                      color: logsTab === tab ? "var(--k-teal)" : "var(--k-fg-muted)",
                    }}>
                      {tab === "admin" ? (ar ? "المشرف" : "Admin") :
                       tab === "all" ? (ar ? "الكل" : "All") :
                       tab === "finance" ? (ar ? "المالية" : "Finance") :
                       (ar ? "المهام" : "Tasks")}
                    </button>
                  ))}
                </div>
                {filtered.length === 0 ? (
                  <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", textAlign: "center", padding: "1rem 0" }}>
                    {ar ? "لا توجد سجلات" : "No logs"}
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", maxHeight: 320, overflowY: "auto" }}>
                    {filtered.slice(0, 50).map(log => (
                      <div key={log.id} style={{ display: "flex", gap: "0.6rem", padding: "0.4rem 0.6rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.4rem", alignItems: "flex-start" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg)" }}>{log.action.replace(/_/g, " ")}</div>
                          {log.actorName && <div style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)" }}>{log.actorName}</div>}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", flexShrink: 0, whiteSpace: "nowrap" }}>
                          {new Date(log.createdAt).toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Admin Actions panel */}
        <div style={{ flex: "0 0 300px", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ ...card, background: "linear-gradient(135deg, var(--k-bg-2), rgba(26,171,181,0.05))" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--k-teal)", marginBottom: "0.75rem" }}>
              🛡️ {ar ? "إجراءات المشرف" : "Admin Actions"}
            </div>

            {/* Change Status */}
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.4rem" }}>
                {ar ? "تغيير الحالة" : "Change Status"}
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select
                  value={statusDraft}
                  onChange={e => setStatusDraft(e.target.value)}
                  style={{ flex: 1, padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem" }}
                >
                  {STATUS_OPTIONS.map(s => (
                    <option key={s} value={s}>{ar ? STATUS_LABELS[s]?.ar : STATUS_LABELS[s]?.en}</option>
                  ))}
                </select>
                <button
                  onClick={handleChangeStatus}
                  disabled={statusSaving || statusDraft === detail.initiativeStatus}
                  style={{ ...btnBase, padding: "0.5rem 0.8rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.82rem", opacity: (statusSaving || statusDraft === detail.initiativeStatus) ? 0.5 : 1 }}
                >
                  {statusSaving ? "…" : (ar ? "حفظ" : "Save")}
                </button>
              </div>
            </div>

            {/* Admin Notes */}
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.5rem" }}>
                {ar ? "الملاحظات الإشرافية" : "Admin Notes"}
                {notes.length > 0 && (
                  <span style={{ marginInlineStart: "0.4rem", fontSize: "0.72rem", color: "var(--k-fg-faint)", fontWeight: 500 }}>
                    ({notes.length})
                  </span>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                {[
                  { key: "general", ar: "عام", en: "General" },
                  { key: "timeline", ar: "الجدول", en: "Timeline" },
                  { key: "finance", ar: "المالية", en: "Finance" },
                  { key: "team", ar: "الفريق", en: "Team" },
                  { key: "marketing", ar: "التسويق", en: "Marketing" },
                  { key: "operations", ar: "العمليات", en: "Operations" },
                ].map(ctx => (
                  <button
                    key={ctx.key}
                    onClick={() => setNoteContext(ctx.key)}
                    style={{
                      ...btnBase, padding: "0.18rem 0.55rem", fontSize: "0.7rem",
                      background: noteContext === ctx.key ? "var(--k-teal-18)" : "var(--k-bg)",
                      border: `1px solid ${noteContext === ctx.key ? "var(--k-teal-45)" : "var(--k-border)"}`,
                      color: noteContext === ctx.key ? "var(--k-teal)" : "var(--k-fg-muted)",
                    }}
                  >
                    {ar ? ctx.ar : ctx.en}
                  </button>
                ))}
              </div>
              <textarea
                value={noteDraft}
                onChange={e => setNoteDraft(e.target.value)}
                placeholder={ar ? "اكتب ملاحظتك هنا…" : "Write a note…"}
                rows={3}
                style={{ width: "100%", padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", resize: "vertical", boxSizing: "border-box" }}
              />
              <button
                onClick={handleAddNote}
                disabled={noteSaving || !noteDraft.trim()}
                style={{ ...btnBase, marginTop: "0.4rem", width: "100%", padding: "0.5rem", background: noteDraft.trim() ? "var(--k-teal)" : "var(--k-bg-3)", border: "none", color: "#fff", fontSize: "0.82rem", opacity: noteSaving ? 0.7 : 1 }}
              >
                {noteSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة ملاحظة" : "Add Note")}
              </button>
              {notes.length > 0 && (
                <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: 260, overflowY: "auto" }}>
                  {notes.map(n => {
                    const ctxColors: Record<string, string> = { general: "var(--k-fg-muted)", timeline: "#3498db", finance: "#27ae60", team: "#9b59b6", marketing: "#e67e22", operations: "#1abc9c" };
                    const ctxColor = ctxColors[n.context] ?? "var(--k-fg-muted)";
                    const ctxLabel: Record<string, { ar: string; en: string }> = { general: { ar: "عام", en: "General" }, timeline: { ar: "الجدول", en: "Timeline" }, finance: { ar: "المالية", en: "Finance" }, team: { ar: "الفريق", en: "Team" }, marketing: { ar: "التسويق", en: "Marketing" }, operations: { ar: "العمليات", en: "Operations" } };
                    const label = ctxLabel[n.context] ?? { ar: n.context, en: n.context };
                    const dateStr = new Date(n.createdAt).toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric" });
                    return (
                      <div key={n.id} style={{
                        padding: "0.6rem 0.75rem",
                        background: "var(--k-bg)",
                        border: "1px solid var(--k-border)",
                        borderRadius: "0.5rem",
                        borderInlineStart: `3px solid ${ctxColor}`,
                        position: "relative",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.3rem" }}>
                          <span style={{ fontSize: "0.66rem", fontWeight: 700, padding: "0.08rem 0.4rem", background: `${ctxColor}18`, color: ctxColor, border: `1px solid ${ctxColor}40`, borderRadius: "999px" }}>
                            {ar ? label.ar : label.en}
                          </span>
                          <span style={{ fontSize: "0.68rem", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>{dateStr}</span>
                          <button
                            onClick={() => handleDeleteNote(n.id)}
                            title={ar ? "حذف" : "Delete"}
                            style={{ ...btnBase, padding: "0.1rem 0.3rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.68rem", lineHeight: 1 }}
                          >
                            ✕
                          </button>
                        </div>
                        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--k-fg)", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{n.content}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Lock/Unlock */}
            <div style={{ marginBottom: "0.75rem" }}>
              <button
                onClick={handleToggleLock}
                disabled={lockSaving}
                style={{ ...btnBase, width: "100%", padding: "0.55rem", background: detail.editingLocked ? "var(--k-c-orange-bg)" : "var(--k-bg-2)", border: `1px solid ${detail.editingLocked ? "var(--k-c-orange-border)" : "var(--k-border)"}`, color: detail.editingLocked ? "var(--k-c-orange)" : "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {lockSaving ? "…" : detail.editingLocked
                  ? (ar ? "🔓 فتح التحرير" : "🔓 Unlock Editing")
                  : (ar ? "🔒 قفل التحرير" : "🔒 Lock Editing")}
              </button>
            </div>

            {/* Mark Reviewed */}
            <div style={{ marginBottom: "0.75rem" }}>
              <button
                onClick={handleMarkReviewed}
                disabled={reviewSaving || !!detail.reviewedAt}
                style={{ ...btnBase, width: "100%", padding: "0.55rem", background: detail.reviewedAt ? "var(--k-c-teal-bg)" : "var(--k-bg-2)", border: `1px solid ${detail.reviewedAt ? "var(--k-c-teal-border)" : "var(--k-border)"}`, color: detail.reviewedAt ? "var(--k-c-teal)" : "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {reviewSaving ? "…" : detail.reviewedAt
                  ? (ar ? "✓ تمت المراجعة" : "✓ Already Reviewed")
                  : (ar ? "وضع علامة مراجعة" : "Mark as Reviewed")}
              </button>
            </div>

            {/* Reject Initiative with Reason */}
            <div style={{ borderTop: "1px solid var(--k-divider)", paddingTop: "0.75rem" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--k-c-orange)", marginBottom: "0.4rem" }}>
                {ar ? "رفض المبادرة بسبب" : "Reject Initiative with Reason"}
              </div>
              {detail.adminRejected ? (
                <div style={{ fontSize: "0.8rem", color: "var(--k-c-orange)", padding: "0.4rem 0.6rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem" }}>
                  ✗ {ar ? "تم الرفض" : "Already rejected"}
                </div>
              ) : (
                <>
                  <textarea
                    value={rejectReason}
                    onChange={e => setRejectReason(e.target.value)}
                    placeholder={ar ? "سبب الرفض…" : "Reason for rejection…"}
                    rows={2}
                    style={{ width: "100%", padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.82rem", resize: "vertical", boxSizing: "border-box" }}
                  />
                  <button
                    onClick={handleRejectInitiative}
                    disabled={rejectSaving || !rejectReason.trim()}
                    style={{ ...btnBase, marginTop: "0.4rem", width: "100%", padding: "0.5rem", background: rejectReason.trim() ? "var(--k-c-orange)" : "var(--k-bg-3)", border: "none", color: "#fff", fontSize: "0.82rem", opacity: rejectSaving ? 0.7 : 1 }}
                  >
                    {rejectSaving ? (ar ? "جاري الرفض…" : "Rejecting…") : (ar ? "رفض المبادرة" : "Reject Initiative")}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--k-fg-faint)", marginBottom: "0.2rem" }}>
        {label}
      </div>
      <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--k-fg)" }}>{value}</div>
    </div>
  );
}
