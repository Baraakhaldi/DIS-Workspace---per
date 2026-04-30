import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard, ApiInitiativeNote } from "@/lib/api";
import {
  fetchInitiativeNotes, createInitiativeNote, updateInitiativeNote, deleteInitiativeNote,
} from "@/lib/api";
import {
  FINANCE_PLACEHOLDER,
  TIMELINE_PLACEHOLDER,
  SAMPLE_ALERTS,
  SAMPLE_LOGS,
  TRACK_PLACEHOLDER_DATA,
} from "./placeholder-data";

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

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeNotes(dashboard.id).then(data => {
      if (!cancelled) setNotes(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setNotesLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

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
          <span style={{ padding: "0.3rem 0.9rem", background: "rgba(46,204,113,0.12)", border: "1px solid rgba(46,204,113,0.4)", borderRadius: "999px", color: "#2ecc71", fontSize: "0.78rem", fontWeight: 700 }}>
            {ar ? "مقبولة ✓" : "Accepted ✓"}
          </span>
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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem" }}>
          {[
            { labelAr: "الميزانية التقديرية", labelEn: "Estimated Budget", valueAr: FINANCE_PLACEHOLDER.estimatedAr, valueEn: FINANCE_PLACEHOLDER.estimatedEn, color: "var(--k-teal)" },
            { labelAr: "المصروف", labelEn: "Spent", valueAr: FINANCE_PLACEHOLDER.spentAr, valueEn: FINANCE_PLACEHOLDER.spentEn, color: "#e74c3c" },
            { labelAr: "المتبقي", labelEn: "Remaining", valueAr: FINANCE_PLACEHOLDER.remainingAr, valueEn: FINANCE_PLACEHOLDER.remainingEn, color: "#2ecc71" },
          ].map(stat => (
            <div key={stat.labelEn} style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem", textAlign: "center" as const }}>
              <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginBottom: "0.4rem" }}>
                {ar ? stat.labelAr : stat.labelEn}
              </div>
              <div style={{ fontSize: "1.1rem", fontWeight: 800, color: stat.color, fontFamily: "'KFUPM Display', sans-serif" }}>
                {ar ? stat.valueAr : stat.valueEn}
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--k-fg-faint)", marginBottom: "0.3rem" }}>
            <span>{ar ? "نسبة الإنفاق" : "Spending Rate"}</span>
            <span>{FINANCE_PLACEHOLDER.spentPercent}%</span>
          </div>
          <div style={{ height: 6, background: "var(--k-border)", borderRadius: "999px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${FINANCE_PLACEHOLDER.spentPercent}%`, background: "linear-gradient(90deg, var(--k-teal), #2ecc71)", borderRadius: "999px", transition: "width 0.6s ease" }} />
          </div>
        </div>
      </div>

      {/* Timeline Snapshot */}
      <div style={{ ...card, background: "linear-gradient(135deg, rgba(52,152,219,0.08) 0%, var(--k-bg-2) 100%)" }}>
        <div style={sectionTitle}>{ar ? "لمحة الجدول الزمني" : "Timeline Snapshot"}</div>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 200px", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", marginBottom: "0.25rem" }}>{ar ? "المرحلة الحالية" : "Current Phase"}</div>
            <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--k-fg)" }}>{ar ? TIMELINE_PLACEHOLDER.currentPhaseAr : TIMELINE_PLACEHOLDER.currentPhaseEn}</div>
          </div>
          <div style={{ flex: "1 1 200px", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", marginBottom: "0.25rem" }}>{ar ? "الموعد النهائي" : "Deadline"}</div>
            <div style={{ fontSize: "1rem", fontWeight: 700, color: "#e67e22" }}>{ar ? TIMELINE_PLACEHOLDER.deadlineAr : TIMELINE_PLACEHOLDER.deadlineEn}</div>
          </div>
          <div style={{ flex: "1 1 200px", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", marginBottom: "0.25rem" }}>{ar ? "المرحلة التالية" : "Next Phase"}</div>
            <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--k-teal)" }}>{ar ? TIMELINE_PLACEHOLDER.nextPhaseAr : TIMELINE_PLACEHOLDER.nextPhaseEn}</div>
          </div>
        </div>
      </div>

      {/* Alerts Panel */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "التنبيهات" : "Alerts"}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          {SAMPLE_ALERTS.map(alert => (
            <div key={alert.id} style={{ padding: "0.75rem 1rem", borderRadius: "0.65rem", background: alert.type === "warning" ? "rgba(230,126,34,0.08)" : "rgba(52,152,219,0.08)", border: `1px solid ${alert.type === "warning" ? "rgba(230,126,34,0.35)" : "rgba(52,152,219,0.35)"}`, display: "flex", gap: "0.65rem", alignItems: "flex-start" }}>
              <span style={{ fontSize: "1rem", flexShrink: 0, marginTop: "0.1rem" }}>{alert.type === "warning" ? "⚠️" : "ℹ️"}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.84rem", color: alert.type === "warning" ? "#e67e22" : "#3498db", marginBottom: "0.15rem" }}>{ar ? alert.titleAr : alert.titleEn}</div>
                <div style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)" }}>{ar ? alert.bodyAr : alert.bodyEn}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Logs Strip */}
      <div style={card}>
        <div style={sectionTitle}>{ar ? "آخر النشاطات" : "Recent Activity"}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {SAMPLE_LOGS.map((log, idx) => (
            <div key={log.id} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.65rem 0", borderBottom: idx < SAMPLE_LOGS.length - 1 ? "1px solid var(--k-divider)" : "none" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--k-teal)", flexShrink: 0, marginTop: "0.35rem" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "0.84rem", color: "var(--k-fg)", fontWeight: 600 }}>{ar ? log.actionAr : log.actionEn}</div>
                <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>{ar ? log.actorAr : log.actorEn} · {ar ? log.timestampAr : log.timestampEn}</div>
              </div>
            </div>
          ))}
        </div>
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
