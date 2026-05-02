import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n";
import type {
  ApiInitiativeDashboard, ApiInitiativeNote, ApiInitiativeAlert,
  ApiActivityEntry, ApiTimelineSnapshot, ApiFinanceEntry,
} from "@/lib/api";
import type { ApiBudgetSource } from "@/lib/api";
import {
  fetchInitiativeNotes, createInitiativeNote, updateInitiativeNote, deleteInitiativeNote,
  fetchInitiativeAlerts, createInitiativeAlert, resolveInitiativeAlert,
  fetchInitiativeActivity, fetchTimelineSnapshot, fetchDashboardFinance,
  fetchBudgetSources,
} from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA } from "./placeholder-data";

const LIFECYCLE_META: Record<string, { ar: string; en: string; color: string; icon: string }> = {
  before_event: { ar: "ما قبل الحدث",     en: "Before Event", color: "#3498db", icon: "📋" },
  during_event: { ar: "خلال فترة الحدث", en: "During Event", color: "#f39c12", icon: "🎯" },
  after_event:  { ar: "ما بعد الحدث",     en: "After Event",  color: "#9b59b6", icon: "📊" },
};

const STATUS_META: Record<string, { ar: string; en: string; color: string; bg: string; border: string }> = {
  "مقبولة":  { ar: "مقبولة ✓", en: "Accepted ✓",  color: "#2ecc71", bg: "rgba(46,204,113,0.12)",  border: "rgba(46,204,113,0.4)" },
  "قيد المراجعة": { ar: "قيد المراجعة", en: "Under Review", color: "#f39c12", bg: "rgba(243,156,18,0.12)", border: "rgba(243,156,18,0.4)" },
  "مرفوضة":  { ar: "مرفوضة",  en: "Rejected",  color: "#e74c3c", bg: "rgba(231,76,60,0.12)",   border: "rgba(231,76,60,0.4)" },
};

function formatSAR(amount: number, ar: boolean): string {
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

const INITIATIVE_TYPES = [
  { key: "conference",  ar: "مؤتمر",      en: "Conference" },
  { key: "forum",       ar: "ملتقى",      en: "Forum" },
  { key: "competition", ar: "مسابقة",     en: "Competition" },
  { key: "exhibition",  ar: "معرض",       en: "Exhibition" },
  { key: "campaign",    ar: "حملة",       en: "Campaign" },
  { key: "other",       ar: "أخرى",       en: "Other" },
];

const BASE_CONTEXTS = [
  { key: "general",    ar: "عام",            en: "General",    color: "var(--k-fg-muted)" },
  { key: "timeline",   ar: "الجدول الزمني",   en: "Timeline",   color: "#3498db" },
  { key: "finance",    ar: "المالية",         en: "Finance",    color: "#27ae60" },
  { key: "team",       ar: "الفريق",          en: "Team",       color: "#9b59b6" },
  { key: "marketing",  ar: "التسويق",         en: "Marketing",  color: "#e67e22" },
  { key: "operations", ar: "العمليات",        en: "Operations", color: "#1abc9c" },
];

function getContextMeta(ctx: string, tracks: string[]): { ar: string; en: string; color: string } {
  const base = BASE_CONTEXTS.find(c => c.key === ctx);
  if (base) return base;
  const td = TRACK_PLACEHOLDER_DATA[ctx];
  if (td) return { ar: td.nameAr, en: td.nameEn, color: td.color };
  const inTracks = tracks.includes(ctx);
  if (inTracks) return { ar: ctx, en: ctx, color: "var(--k-teal)" };
  return { ar: ctx, en: ctx, color: "var(--k-fg-muted)" };
}

interface OverviewProps {
  dashboard: ApiInitiativeDashboard;
  onGoToTracks: () => void;
  onGoToTimeline: () => void;
  onAddMember: () => void;
  isAdmin?: boolean;
}

export default function OverviewSection({ dashboard, onGoToTracks, onGoToTimeline, onAddMember, isAdmin = false }: OverviewProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [notes, setNotes] = useState<ApiInitiativeNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteContext, setNoteContext] = useState("general");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteMsg, setNoteMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [editContext, setEditContext] = useState("general");

  const [alerts, setAlerts] = useState<ApiInitiativeAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [activity, setActivity] = useState<ApiActivityEntry[]>([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [snapshot, setSnapshot] = useState<ApiTimelineSnapshot | null>(null);
  const [snapshotLoading, setSnapshotLoading] = useState(true);

  const [financeEntries, setFinanceEntries] = useState<ApiFinanceEntry[]>([]);
  const [financeLoading, setFinanceLoading] = useState(true);
  const [budgetSources, setBudgetSources] = useState<ApiBudgetSource[]>([]);

  const [alertDraftAr, setAlertDraftAr] = useState("");
  const [alertDraftEn, setAlertDraftEn] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"info" | "warning" | "critical">("info");
  const [alertScope, setAlertScope] = useState<"general" | "track" | "finance" | "timeline">("general");
  const [alertSaving, setAlertSaving] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showAlertForm, setShowAlertForm] = useState(false);

  const isLeader = dashboard.userRole === "leader" || dashboard.userRole === "co_leader";
  const canManageAlerts = isAdmin || isLeader;

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeNotes(dashboard.id).then(data => {
      if (!cancelled) setNotes(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setNotesLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeAlerts(dashboard.id).then(data => {
      if (!cancelled) setAlerts(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setAlertsLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeActivity(dashboard.id, 10).then(data => {
      if (!cancelled) setActivity(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setActivityLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  useEffect(() => {
    let cancelled = false;
    fetchTimelineSnapshot(dashboard.id).then(data => {
      if (!cancelled) setSnapshot(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setSnapshotLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardFinance(dashboard.id).then(data => {
      if (!cancelled) setFinanceEntries(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setFinanceLoading(false);
    });
    fetchBudgetSources(dashboard.id).then(data => {
      if (!cancelled) setBudgetSources(data);
    }).catch(() => { /* sources optional */ });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  const initiativeBudget = num(dashboard.initiativeBudget);
  const sourcesTotal = budgetSources.reduce((s, x) => s + num(x.amount), 0);
  // Prefer admin-confirmed funding total (sum of registered sources) when available.
  const confirmedBudget = sourcesTotal > 0 ? sourcesTotal : initiativeBudget;
  const approvedEntries = financeEntries.filter(e => e.approvalStatus !== "rejected");
  const estimated = approvedEntries.reduce((s, e) => s + num(e.estimatedCost) * num(e.quantity || "1"), 0);
  const spent = approvedEntries
    .filter(e => e.paid)
    .reduce((s, e) => s + (num(e.actualCost) || num(e.estimatedCost) * num(e.quantity || "1")), 0);
  const budget = confirmedBudget > 0 ? confirmedBudget : estimated;
  const remaining = Math.max(0, budget - spent);
  const spentPercent = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;

  async function handleAddNote() {
    if (!noteDraft.trim()) return;
    setNoteSaving(true);
    try {
      const created = await createInitiativeNote(dashboard.id, { content: noteDraft.trim(), context: noteContext });
      setNotes(prev => [created, ...prev]);
      setNoteDraft("");
      setNoteMsg({ type: "ok", text: ar ? "تم حفظ الملاحظة" : "Note saved" });
      setTimeout(() => setNoteMsg(null), 3000);
    } catch {
      setNoteMsg({ type: "err", text: ar ? "حدث خطأ" : "Failed to save note" });
      setTimeout(() => setNoteMsg(null), 3000);
    } finally { setNoteSaving(false); }
  }

  async function handleDeleteNote(noteId: number) {
    try {
      await deleteInitiativeNote(dashboard.id, noteId);
      setNotes(prev => prev.filter(n => n.id !== noteId));
    } catch {
      setNoteMsg({ type: "err", text: ar ? "تعذر الحذف" : "Failed to delete" });
      setTimeout(() => setNoteMsg(null), 3000);
    }
  }

  function startEditNote(note: ApiInitiativeNote) {
    setEditingNoteId(note.id);
    setEditDraft(note.content);
    setEditContext(note.context);
  }

  function cancelEditNote() {
    setEditingNoteId(null);
    setEditDraft("");
    setEditContext("general");
  }

  async function handleSaveEdit(noteId: number) {
    if (!editDraft.trim()) return;
    setNoteSaving(true);
    try {
      const updated = await updateInitiativeNote(dashboard.id, noteId, { content: editDraft.trim(), context: editContext });
      setNotes(prev => prev.map(n => n.id === noteId ? updated : n));
      cancelEditNote();
      setNoteMsg({ type: "ok", text: ar ? "تم التحديث" : "Note updated" });
      setTimeout(() => setNoteMsg(null), 3000);
    } catch {
      setNoteMsg({ type: "err", text: ar ? "تعذر التحديث" : "Failed to update" });
      setTimeout(() => setNoteMsg(null), 3000);
    } finally { setNoteSaving(false); }
  }

  async function handleAddAlert() {
    if (!alertDraftAr.trim()) return;
    setAlertSaving(true);
    try {
      const created = await createInitiativeAlert(dashboard.id, {
        message: alertDraftAr.trim(),
        messageEn: alertDraftEn.trim(),
        severity: alertSeverity,
        scopeType: alertScope,
      });
      setAlerts(prev => [created, ...prev]);
      setAlertDraftAr("");
      setAlertDraftEn("");
      setAlertSeverity("info");
      setAlertScope("general");
      setShowAlertForm(false);
      setAlertMsg({ type: "ok", text: ar ? "تم إضافة التنبيه" : "Alert added" });
      setTimeout(() => setAlertMsg(null), 3000);
    } catch {
      setAlertMsg({ type: "err", text: ar ? "حدث خطأ" : "Failed to add alert" });
      setTimeout(() => setAlertMsg(null), 3000);
    } finally { setAlertSaving(false); }
  }

  async function handleResolveAlert(alertId: number) {
    try {
      const updated = await resolveInitiativeAlert(dashboard.id, alertId);
      setAlerts(prev => prev.filter(a => a.id !== updated.id));
    } catch {
      setAlertMsg({ type: "err", text: ar ? "تعذر الإغلاق" : "Failed to resolve alert" });
      setTimeout(() => setAlertMsg(null), 3000);
    }
  }

  const typeLabel = INITIATIVE_TYPES.find(t => t.key === dashboard.type);
  const tracks = dashboard.tracks ?? [];

  const trackContexts = tracks.map(tk => {
    const td = TRACK_PLACEHOLDER_DATA[tk];
    return { key: tk, ar: td?.nameAr ?? tk, en: td?.nameEn ?? tk, color: td?.color ?? "var(--k-teal)" };
  });

  const allContexts = [
    ...BASE_CONTEXTS,
    ...trackContexts.filter(tc => !BASE_CONTEXTS.some(b => b.key === tc.key)),
  ];

  const card: React.CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
  };

  const label: React.CSSProperties = {
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    color: "var(--k-fg-faint)",
    marginBottom: "0.4rem",
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "var(--k-fg-muted)",
    marginBottom: "0.75rem",
  };

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const createdDate = new Date(dashboard.createdAt);
  const createdStr = ar
    ? createdDate.toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })
    : createdDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* Identity Block */}
      <div style={{ ...card, background: "linear-gradient(135deg, var(--k-bg-2) 0%, rgba(26,171,181,0.06) 100%)" }}>
        <div style={label}>{ar ? "لوحة القيادة" : "Dashboard"}</div>
        <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "clamp(1.3rem, 3vw, 1.8rem)", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
          {dashboard.initiativeName}
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          {typeLabel && (
            <span style={{ padding: "0.3rem 0.9rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "999px", color: "var(--k-teal)", fontSize: "0.78rem", fontWeight: 700 }}>
              {ar ? typeLabel.ar : typeLabel.en}
            </span>
          )}
          {(() => {
            const statusKey = dashboard.initiativeStatus ?? "";
            const meta = STATUS_META[statusKey] ?? { ar: statusKey || (ar ? "غير محدد" : "Unknown"), en: statusKey || "Unknown", color: "var(--k-fg-muted)", bg: "var(--k-bg-3)", border: "var(--k-border)" };
            return (
              <span style={{ padding: "0.3rem 0.9rem", background: meta.bg, border: `1px solid ${meta.border}`, borderRadius: "999px", color: meta.color, fontSize: "0.78rem", fontWeight: 700 }}>
                {ar ? meta.ar : meta.en}
              </span>
            );
          })()}
          {(() => {
            const lc = LIFECYCLE_META[dashboard.eventLifecycle ?? "before_event"];
            return (
              <span style={{ padding: "0.3rem 0.85rem", background: `${lc.color}1f`, border: `1px solid ${lc.color}66`, borderRadius: "999px", color: lc.color, fontSize: "0.78rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <span>{lc.icon}</span> {ar ? lc.ar : lc.en}
              </span>
            );
          })()}
          {dashboard.editingLocked && (
            <span style={{ padding: "0.3rem 0.7rem", background: "rgba(231,76,60,0.12)", border: "1px solid rgba(231,76,60,0.4)", borderRadius: "999px", color: "#e74c3c", fontSize: "0.72rem", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
              🔒 {ar ? "مقفلة" : "Locked"}
            </span>
          )}
          <span style={{ fontSize: "0.75rem", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
            {ar ? `تاريخ الإنشاء: ${createdStr}` : `Created: ${createdStr}`}
          </span>
        </div>
      </div>

      {/* Active Tracks Strip */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "المسارات المفعّلة" : "Active Tracks"}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {tracks.map(tk => {
            const td = TRACK_PLACEHOLDER_DATA[tk];
            return (
              <span
                key={tk}
                style={{
                  padding: "0.35rem 0.85rem",
                  background: td ? `${td.color}15` : "var(--k-bg)",
                  border: `1px solid ${td ? `${td.color}60` : "var(--k-border)"}`,
                  borderRadius: "999px",
                  color: td ? td.color : "var(--k-fg)",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.3rem",
                }}
              >
                {td?.icon} {ar ? (td?.nameAr ?? tk) : (td?.nameEn ?? tk)}
              </span>
            );
          })}
          {tracks.length === 0 && (
            <span style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>
              {ar ? "لا توجد مسارات مفعّلة" : "No active tracks"}
            </span>
          )}
        </div>
      </div>

      {/* Finance Summary */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "ملخص الميزانية" : "Finance Summary"}</div>
        {financeLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : financeEntries.length === 0 && initiativeBudget === 0 ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", textAlign: "center" as const, padding: "1rem 0" }}>
            {ar ? "لا توجد بيانات مالية بعد" : "No finance data yet"}
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem" }}>
              {[
                { labelAr: initiativeBudget > 0 ? "الميزانية المخصصة" : "الميزانية التقديرية", labelEn: initiativeBudget > 0 ? "Allocated Budget" : "Estimated Budget", value: budget, color: "var(--k-teal)" },
                { labelAr: "المصروف", labelEn: "Spent", value: spent, color: "#e74c3c" },
                { labelAr: "المتبقي", labelEn: "Remaining", value: remaining, color: "#2ecc71" },
              ].map(stat => (
                <div key={stat.labelEn} style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem", textAlign: "center" as const }}>
                  <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginBottom: "0.4rem" }}>
                    {ar ? stat.labelAr : stat.labelEn}
                  </div>
                  <div style={{ fontSize: "1.1rem", fontWeight: 800, color: stat.color, fontFamily: "'KFUPM Display', sans-serif" }}>
                    {formatSAR(stat.value, ar)}
                  </div>
                </div>
              ))}
            </div>
            {budget > 0 && (
              <div style={{ marginTop: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--k-fg-faint)", marginBottom: "0.3rem" }}>
                  <span>{ar ? "نسبة الإنفاق" : "Spending Rate"}</span>
                  <span>{spentPercent}%</span>
                </div>
                <div style={{ height: 6, background: "var(--k-border)", borderRadius: "999px", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${spentPercent}%`, background: "linear-gradient(90deg, var(--k-teal), #2ecc71)", borderRadius: "999px", transition: "width 0.6s ease" }} />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Timeline Snapshot */}
      <div style={{ ...card, background: "linear-gradient(135deg, rgba(52,152,219,0.08) 0%, var(--k-bg-2) 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <div style={sectionTitle}>{ar ? "لمحة الجدول الزمني" : "Timeline Snapshot"}</div>
          <button onClick={onGoToTimeline} style={{ ...btnBase, padding: "0.25rem 0.7rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.72rem" }}>
            {ar ? "عرض الكل" : "View All"}
          </button>
        </div>
        {snapshotLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : !snapshot ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "تعذر تحميل البيانات" : "Failed to load"}</div>
        ) : (
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            {[
              { labelAr: "قادم قريباً", labelEn: "Due Soon", items: snapshot.upcoming, color: "#3498db", emptyAr: "لا توجد مهام قادمة", emptyEn: "No upcoming tasks" },
              { labelAr: "متأخرة", labelEn: "Overdue", items: snapshot.overdue, color: "#e74c3c", emptyAr: "لا توجد مهام متأخرة", emptyEn: "No overdue tasks" },
              { labelAr: "مكتملة مؤخراً", labelEn: "Recently Done", items: snapshot.recentDone, color: "#2ecc71", emptyAr: "لا توجد مهام مكتملة", emptyEn: "No completed tasks" },
            ].map(bucket => (
              <div key={bucket.labelEn} style={{ flex: "1 1 200px", background: "var(--k-bg)", border: `1px solid ${bucket.color}30`, borderRadius: "0.75rem", padding: "0.85rem" }}>
                <div style={{ fontSize: "0.7rem", color: bucket.color, fontWeight: 700, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <span style={{ width: 7, height: 7, borderRadius: "50%", background: bucket.color, display: "inline-block" }} />
                  {ar ? bucket.labelAr : bucket.labelEn}
                  <span style={{ marginInlineStart: "auto", background: `${bucket.color}18`, color: bucket.color, padding: "0.05rem 0.4rem", borderRadius: "999px", fontSize: "0.65rem" }}>
                    {bucket.items.length}
                  </span>
                </div>
                {bucket.items.length === 0 ? (
                  <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)" }}>{ar ? bucket.emptyAr : bucket.emptyEn}</div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    {bucket.items.map(task => (
                      <div key={task.id} style={{ fontSize: "0.77rem", color: "var(--k-fg-muted)", display: "flex", alignItems: "flex-start", gap: "0.3rem" }}>
                        <span style={{ color: bucket.color, flexShrink: 0 }}>•</span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {ar ? task.title : (task.titleEn || task.title)}
                        </span>
                        {task.dueDate && (
                          <span style={{ marginInlineStart: "auto", fontSize: "0.65rem", color: "var(--k-fg-faint)", flexShrink: 0 }}>
                            {task.dueDate}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alerts Panel */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem", flexWrap: "wrap" }}>
          <div style={sectionTitle}>{ar ? "التنبيهات" : "Alerts"}</div>
          {alerts.length > 0 && (
            <span style={{ fontSize: "0.68rem", padding: "0.05rem 0.45rem", background: "rgba(231,76,60,0.12)", color: "#e74c3c", border: "1px solid rgba(231,76,60,0.3)", borderRadius: "999px" }}>
              {alerts.length}
            </span>
          )}
          {canManageAlerts && (
            <button
              onClick={() => setShowAlertForm(v => !v)}
              style={{ ...btnBase, padding: "0.25rem 0.7rem", background: showAlertForm ? "var(--k-bg-3)" : "var(--k-teal-18)", border: `1px solid ${showAlertForm ? "var(--k-border)" : "var(--k-teal-45)"}`, color: showAlertForm ? "var(--k-fg-muted)" : "var(--k-teal)", fontSize: "0.72rem", marginInlineStart: "auto" }}
            >
              {showAlertForm ? (ar ? "إلغاء" : "Cancel") : (ar ? "+ تنبيه جديد" : "+ New Alert")}
            </button>
          )}
        </div>

        {/* Alert creation form */}
        {showAlertForm && canManageAlerts && (
          <div style={{ marginBottom: "1rem", padding: "0.9rem 1rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.65rem" }}>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
              {(["info", "warning", "critical"] as const).map(s => {
                const color = s === "critical" ? "#e74c3c" : s === "warning" ? "#e67e22" : "#3498db";
                const labelAr = s === "critical" ? "حرج" : s === "warning" ? "تحذير" : "معلومة";
                const labelEn = s === "critical" ? "Critical" : s === "warning" ? "Warning" : "Info";
                return (
                  <button key={s} onClick={() => setAlertSeverity(s)} style={{ ...btnBase, padding: "0.2rem 0.6rem", fontSize: "0.7rem", background: alertSeverity === s ? `${color}20` : "transparent", border: `1px solid ${alertSeverity === s ? color : "var(--k-border)"}`, color: alertSeverity === s ? color : "var(--k-fg-muted)" }}>
                    {ar ? labelAr : labelEn}
                  </button>
                );
              })}
              <span style={{ width: "1px", background: "var(--k-divider)", margin: "0 0.2rem" }} />
              {(["general", "timeline", "finance"] as const).map(sc => {
                const labelAr = sc === "timeline" ? "جدول زمني" : sc === "finance" ? "مالية" : "عام";
                const labelEn = sc === "timeline" ? "Timeline" : sc === "finance" ? "Finance" : "General";
                return (
                  <button key={sc} onClick={() => setAlertScope(sc)} style={{ ...btnBase, padding: "0.2rem 0.6rem", fontSize: "0.7rem", background: alertScope === sc ? "rgba(26,171,181,0.15)" : "transparent", border: `1px solid ${alertScope === sc ? "var(--k-teal)" : "var(--k-border)"}`, color: alertScope === sc ? "var(--k-teal)" : "var(--k-fg-muted)" }}>
                    {ar ? labelAr : labelEn}
                  </button>
                );
              })}
            </div>
            <input
              value={alertDraftAr}
              onChange={e => setAlertDraftAr(e.target.value)}
              placeholder={ar ? "نص التنبيه بالعربية *" : "Alert message in Arabic *"}
              style={{ width: "100%", padding: "0.45rem 0.7rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.45rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", boxSizing: "border-box", marginBottom: "0.35rem" }}
            />
            <input
              value={alertDraftEn}
              onChange={e => setAlertDraftEn(e.target.value)}
              placeholder={ar ? "نص التنبيه بالإنجليزية (اختياري)" : "Alert message in English (optional)"}
              style={{ width: "100%", padding: "0.45rem 0.7rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.45rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", boxSizing: "border-box", marginBottom: "0.45rem" }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <button
                onClick={handleAddAlert}
                disabled={alertSaving || !alertDraftAr.trim()}
                style={{ ...btnBase, padding: "0.4rem 1.1rem", background: alertDraftAr.trim() ? "var(--k-teal)" : "var(--k-bg-3)", color: "#fff", fontSize: "0.8rem", border: "none", opacity: alertSaving ? 0.7 : 1 }}
              >
                {alertSaving ? (ar ? "جاري الإضافة…" : "Adding…") : (ar ? "إضافة تنبيه" : "Add Alert")}
              </button>
              {alertMsg && <span style={{ fontSize: "0.78rem", color: alertMsg.type === "ok" ? "var(--k-teal)" : "#e74c3c" }}>{alertMsg.text}</span>}
            </div>
          </div>
        )}

        {alertsLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : alerts.length === 0 ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem", textAlign: "center" as const, padding: "1rem 0" }}>
            {ar ? "لا توجد تنبيهات نشطة" : "No active alerts"}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {alerts.map(alert => {
              const color = alert.severity === "critical" ? "#e74c3c" : alert.severity === "warning" ? "#e67e22" : "#3498db";
              const icon = alert.severity === "critical" ? "🔴" : alert.severity === "warning" ? "⚠️" : "ℹ️";
              const displayMsg = ar ? alert.message : (alert.messageEn || alert.message);
              return (
                <div key={alert.id} style={{ padding: "0.75rem 1rem", borderRadius: "0.65rem", background: `${color}08`, border: `1px solid ${color}35`, display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "1rem", flexShrink: 0, marginTop: "0.1rem" }}>{icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.84rem", color, marginBottom: "0.1rem" }}>{displayMsg}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)" }}>
                      {ar ? alert.scopeType : alert.scopeType} · {new Date(alert.createdAt).toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric" })}
                    </div>
                  </div>
                  {canManageAlerts && (
                    <button
                      onClick={() => handleResolveAlert(alert.id)}
                      title={ar ? "إغلاق التنبيه" : "Resolve alert"}
                      style={{ ...btnBase, padding: "0.2rem 0.5rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.7rem", flexShrink: 0 }}
                    >
                      ✓
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "آخر النشاطات" : "Recent Activity"}</div>
        {activityLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</div>
        ) : activity.length === 0 ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem", textAlign: "center" as const, padding: "0.75rem 0" }}>
            {ar ? "لا توجد نشاطات مسجّلة" : "No activity recorded yet"}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {activity.map((entry, idx) => {
              const dateStr = new Date(entry.createdAt).toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
              return (
                <div key={entry.id} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.65rem 0", borderBottom: idx < activity.length - 1 ? "1px solid var(--k-divider)" : "none" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--k-teal)", flexShrink: 0, marginTop: "0.35rem" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "0.84rem", color: "var(--k-fg)", fontWeight: 600 }}>
                      {ar ? entry.descriptionAr : entry.descriptionEn}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
                      {entry.actorName ?? (ar ? "النظام" : "System")} · {dateStr}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Notes — write UI for admin, read-only for others */}
      {(isAdmin || (!notesLoading && notes.length > 0)) && (
        <div style={{ ...card, background: "linear-gradient(135deg, var(--k-bg-2) 0%, rgba(26,171,181,0.04) 100%)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="var(--k-teal)" strokeWidth="1.4"/>
              <path d="M5 6h6M5 9h4" stroke="var(--k-teal)" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-teal)" }}>
              {ar ? "ملاحظات الإشراف" : "Admin Notes"}
            </span>
            {isAdmin && (
              <span style={{ fontSize: "0.68rem", fontWeight: 600, padding: "0.1rem 0.45rem", background: "var(--k-teal-18)", color: "var(--k-teal)", border: "1px solid var(--k-teal-45)", borderRadius: "999px", marginInlineStart: "0.25rem" }}>
                {ar ? "مشرف" : "Admin"}
              </span>
            )}
            {notes.length > 0 && (
              <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
                {notes.length} {ar ? "ملاحظة" : "note(s)"}
              </span>
            )}
          </div>

          {/* Write area — admin only */}
          {isAdmin && (
            <div style={{ marginBottom: notes.length > 0 ? "1rem" : 0 }}>
              {/* Context tag picker */}
              <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                {allContexts.map(ctx => (
                  <button
                    key={ctx.key}
                    onClick={() => setNoteContext(ctx.key)}
                    style={{
                      ...btnBase,
                      padding: "0.18rem 0.55rem",
                      fontSize: "0.7rem",
                      background: noteContext === ctx.key ? `${ctx.color}20` : "var(--k-bg)",
                      border: `1px solid ${noteContext === ctx.key ? ctx.color : "var(--k-border)"}`,
                      color: noteContext === ctx.key ? ctx.color : "var(--k-fg-muted)",
                    }}
                  >
                    {ar ? ctx.ar : ctx.en}
                  </button>
                ))}
              </div>

              <textarea
                value={noteDraft}
                onChange={e => setNoteDraft(e.target.value)}
                placeholder={ar ? "اكتب ملاحظتك الإشرافية هنا…" : "Write an admin note here…"}
                rows={3}
                style={{ width: "100%", padding: "0.5rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", resize: "vertical", boxSizing: "border-box" }}
              />

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.4rem" }}>
                <button
                  onClick={handleAddNote}
                  disabled={noteSaving || !noteDraft.trim()}
                  style={{ ...btnBase, padding: "0.5rem 1.25rem", background: noteDraft.trim() ? "var(--k-teal)" : "var(--k-bg-3)", border: "none", color: "#fff", fontSize: "0.82rem", opacity: noteSaving ? 0.7 : 1, flexShrink: 0 }}
                >
                  {noteSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة ملاحظة" : "Add Note")}
                </button>
                {noteMsg && (
                  <span style={{ fontSize: "0.8rem", color: noteMsg.type === "ok" ? "var(--k-teal)" : "var(--k-c-orange)" }}>
                    {noteMsg.text}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Notes list */}
          {!notesLoading && notes.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {notes.map(note => {
                const ctx = getContextMeta(note.context, tracks);
                const dateStr = ar
                  ? new Date(note.createdAt).toLocaleDateString("ar-SA", { month: "short", day: "numeric" })
                  : new Date(note.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                const isEditing = editingNoteId === note.id;
                return (
                  <div key={note.id} style={{
                    padding: "0.75rem 1rem",
                    background: isEditing ? "var(--k-bg-2)" : "var(--k-bg)",
                    border: `1px solid ${isEditing ? "var(--k-teal-45)" : "var(--k-border)"}`,
                    borderRadius: "0.65rem",
                    borderInlineStart: `3px solid ${ctx.color}`,
                  }}>
                    {isEditing ? (
                      <>
                        <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                          {allContexts.map(c => (
                            <button
                              key={c.key}
                              onClick={() => setEditContext(c.key)}
                              style={{
                                ...btnBase,
                                padding: "0.15rem 0.5rem",
                                fontSize: "0.68rem",
                                background: editContext === c.key ? `${c.color}20` : "var(--k-bg)",
                                border: `1px solid ${editContext === c.key ? c.color : "var(--k-border)"}`,
                                color: editContext === c.key ? c.color : "var(--k-fg-muted)",
                              }}
                            >
                              {ar ? c.ar : c.en}
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={editDraft}
                          onChange={e => setEditDraft(e.target.value)}
                          rows={3}
                          style={{ width: "100%", padding: "0.45rem 0.65rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.45rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", resize: "vertical", boxSizing: "border-box" }}
                        />
                        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.35rem" }}>
                          <button
                            onClick={() => handleSaveEdit(note.id)}
                            disabled={noteSaving || !editDraft.trim()}
                            style={{ ...btnBase, padding: "0.35rem 1rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.78rem", opacity: noteSaving ? 0.7 : 1, border: "none" }}
                          >
                            {noteSaving ? (ar ? "…" : "…") : (ar ? "حفظ" : "Save")}
                          </button>
                          <button
                            onClick={cancelEditNote}
                            style={{ ...btnBase, padding: "0.35rem 0.75rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}
                          >
                            {ar ? "إلغاء" : "Cancel"}
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, padding: "0.1rem 0.5rem", background: `${ctx.color}18`, color: ctx.color, border: `1px solid ${ctx.color}40`, borderRadius: "999px" }}>
                            {ar ? ctx.ar : ctx.en}
                          </span>
                          <span style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>{dateStr}</span>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => startEditNote(note)}
                                title={ar ? "تعديل" : "Edit"}
                                style={{ ...btnBase, padding: "0.1rem 0.35rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.68rem", lineHeight: 1 }}
                              >
                                ✎
                              </button>
                              <button
                                onClick={() => handleDeleteNote(note.id)}
                                title={ar ? "حذف" : "Delete"}
                                style={{ ...btnBase, padding: "0.1rem 0.3rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.68rem", lineHeight: 1 }}
                              >
                                ✕
                              </button>
                            </>
                          )}
                        </div>
                        <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--k-fg)", lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{note.content}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {notesLoading && (
            <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", textAlign: "center", padding: "0.75rem 0" }}>
              {ar ? "جاري التحميل…" : "Loading…"}
            </div>
          )}
          {!notesLoading && notes.length === 0 && !isAdmin && (
            <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", textAlign: "center", padding: "0.75rem 0" }}>
              {ar ? "لا توجد ملاحظات إشرافية بعد" : "No admin notes yet"}
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "إجراءات سريعة" : "Quick Actions"}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
          <button
            onClick={onGoToTimeline}
            style={{ ...btnBase, padding: "0.65rem 1.25rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg)", fontSize: "0.84rem", display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            🗓 {ar ? "الجدول الزمني" : "Go to Timeline"}
          </button>
          <button
            onClick={onGoToTracks}
            style={{ ...btnBase, padding: "0.65rem 1.25rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg)", fontSize: "0.84rem", display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            🛤 {ar ? "المسارات" : "Go to Tracks"}
          </button>
          <button
            onClick={onAddMember}
            style={{ ...btnBase, padding: "0.65rem 1.25rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.84rem", display: "flex", alignItems: "center", gap: "0.4rem" }}
          >
            ➕ {ar ? "إضافة عضو فريق" : "Add Team Member"}
          </button>
        </div>
      </div>
    </div>
  );
}
