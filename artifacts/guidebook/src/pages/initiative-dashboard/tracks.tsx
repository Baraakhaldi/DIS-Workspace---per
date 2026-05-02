import React, { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard, ApiInitiativePhase, ApiInitiativeTask } from "@/lib/api";
import { fetchDashboardPhases } from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA, type TrackData } from "./placeholder-data";

const isLeaderRole = (role: string) => role === "leader" || role === "submitter";

interface TracksProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

const STATUS_STYLES: Record<string, { bg: string; border: string; color: string; labelAr: string; labelEn: string }> = {
  pending:     { bg: "rgba(127,140,141,0.1)", border: "rgba(127,140,141,0.4)", color: "#7f8c8d", labelAr: "قيد الانتظار", labelEn: "Pending" },
  in_progress: { bg: "rgba(52,152,219,0.1)",  border: "rgba(52,152,219,0.4)",  color: "#3498db", labelAr: "جارٍ التنفيذ", labelEn: "In Progress" },
  done:        { bg: "rgba(46,204,113,0.1)",  border: "rgba(46,204,113,0.4)",  color: "#2ecc71", labelAr: "مكتمل",       labelEn: "Done" },
};

interface AssignLeadModalProps {
  trackKey: string;
  trackNameAr: string;
  trackNameEn: string;
  currentLead: string;
  onSave: (email: string) => void;
  onClose: () => void;
}

function AssignLeadModal({ trackNameAr, trackNameEn, currentLead, onSave, onClose }: AssignLeadModalProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [email, setEmail] = useState(currentLead);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 420, fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
        <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: "0 0 0.4rem" }}>
          {ar ? "تعيين قائد المسار" : "Assign Track Lead"}
        </h3>
        <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", margin: "0 0 1.25rem" }}>
          {ar ? `مسار: ${trackNameAr}` : `Track: ${trackNameEn}`}
        </p>
        <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.4rem" }}>
          {ar ? "البريد الإلكتروني" : "Email Address"}
        </label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="example@kfupm.edu.sa"
          style={{
            width: "100%",
            padding: "0.65rem 0.9rem",
            borderRadius: "0.65rem",
            border: "1.5px solid var(--k-border)",
            background: "var(--k-bg)",
            color: "var(--k-fg)",
            fontSize: "0.88rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            outline: "none",
            boxSizing: "border-box",
          }}
        />
        <div style={{ display: "flex", gap: "0.65rem", marginTop: "1.25rem", justifyContent: "flex-end" }}>
          <button
            onClick={onClose}
            style={{ padding: "0.6rem 1.2rem", borderRadius: "0.6rem", border: "1px solid var(--k-border)", background: "transparent", color: "var(--k-fg-muted)", fontSize: "0.84rem", cursor: "pointer", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontWeight: 600 }}
          >
            {ar ? "إلغاء" : "Cancel"}
          </button>
          <button
            onClick={() => onSave(email)}
            style={{ padding: "0.6rem 1.2rem", borderRadius: "0.6rem", border: "none", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", cursor: "pointer", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontWeight: 700 }}
          >
            {ar ? "حفظ" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface TrackDetailPanelProps {
  trackData: TrackData;
  tasks: ApiInitiativeTask[];
  isActive: boolean;
  lead: string;
  canEditLead: boolean;
  onClose: () => void;
  onAssignLead: () => void;
}

function TrackDetailPanel({ trackData, tasks, isActive, lead, canEditLead, onClose, onAssignLead }: TrackDetailPanelProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <>
      <div
        style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.45)" }}
        onClick={onClose}
      />
      <div style={{
        position: "fixed",
        top: 0,
        [ar ? "left" : "right"]: 0,
        bottom: 0,
        zIndex: 101,
        width: "min(480px, 95vw)",
        background: "var(--k-bg-2)",
        borderInlineStart: "1px solid var(--k-divider)",
        overflowY: "auto",
        padding: "1.75rem 1.5rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
          <span style={{ fontSize: "2rem", lineHeight: 1 }}>{trackData.icon}</span>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.2rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? trackData.nameAr : trackData.nameEn}
            </h2>
            <span style={{
              display: "inline-block", marginTop: "0.3rem", padding: "0.2rem 0.65rem",
              background: isActive ? "rgba(46,204,113,0.1)" : "rgba(127,140,141,0.1)",
              border: `1px solid ${isActive ? "rgba(46,204,113,0.4)" : "rgba(127,140,141,0.3)"}`,
              borderRadius: "999px",
              color: isActive ? "#2ecc71" : "#7f8c8d",
              fontSize: "0.72rem", fontWeight: 700,
            }}>
              {isActive ? (ar ? "نشط" : "Active") : (ar ? "إعداد" : "Setting Up")}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "1.2rem", padding: "0.2rem", lineHeight: 1 }}
          >
            ✕
          </button>
        </div>

        {/* Purpose */}
        <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-faint)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {ar ? "هدف المسار" : "Track Purpose"}
          </div>
          <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.6 }}>
            {ar ? trackData.purposeAr : trackData.purposeEn}
          </p>
        </div>

        {/* Lead */}
        <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.75rem", padding: "1rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-faint)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {ar ? "قائد المسار" : "Track Lead"}
          </div>
          {lead ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: `${trackData.color}25`, border: `1.5px solid ${trackData.color}60`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem" }}>
                👤
              </div>
              <span style={{ fontSize: "0.88rem", color: "var(--k-fg)", fontWeight: 600 }}>{lead}</span>
              {canEditLead && (
                <button onClick={onAssignLead} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-teal)", fontSize: "0.78rem", fontWeight: 700, marginInlineStart: "auto" }}>
                  {ar ? "تغيير" : "Change"}
                </button>
              )}
            </div>
          ) : canEditLead ? (
            <button
              onClick={onAssignLead}
              style={{ background: "none", border: "1.5px dashed var(--k-border)", borderRadius: "0.65rem", cursor: "pointer", color: "var(--k-teal)", fontSize: "0.84rem", fontWeight: 700, padding: "0.5rem 0.9rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", width: "100%", textAlign: ar ? "right" : "left" as const }}
            >
              + {ar ? "تعيين قائد" : "Assign Lead"}
            </button>
          ) : (
            <div style={{ fontSize: "0.84rem", color: "var(--k-fg-faint)", fontStyle: "italic" }}>
              {ar ? "لم يُعيَّن قائد" : "No lead assigned"}
            </div>
          )}
        </div>

        {/* Internal Teams */}
        <div>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.65rem" }}>
            {ar ? "الفرق الداخلية المقترحة" : "Suggested Internal Teams"}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {(ar ? trackData.internalTeamsAr : trackData.internalTeamsEn).map(team => (
              <span
                key={team}
                style={{ padding: "0.35rem 0.8rem", background: `${trackData.color}12`, border: `1px solid ${trackData.color}40`, borderRadius: "999px", color: trackData.color, fontSize: "0.78rem", fontWeight: 600 }}
              >
                {team}
              </span>
            ))}
          </div>
        </div>

        {/* Real Tasks */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.65rem" }}>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)" }}>
              {ar ? "المهام" : "Tasks"}
            </div>
            <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>
              {tasks.length} {ar ? "مهمة" : "tasks"}
            </span>
          </div>
          {tasks.length === 0 ? (
            <div style={{ background: "var(--k-bg)", border: "1.5px dashed var(--k-border)", borderRadius: "0.65rem", padding: "1.5rem 1rem", textAlign: "center" as const, color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>
              {ar ? "لا توجد مهام لهذا المسار بعد" : "No tasks for this track yet"}
              <div style={{ fontSize: "0.74rem", marginTop: "0.4rem", color: "var(--k-fg-faint)" }}>
                {ar ? "أضف المهام من قسم الجدول الزمني" : "Add tasks from the Timeline section"}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {tasks.map(task => {
                const st = STATUS_STYLES[task.status] ?? STATUS_STYLES.pending;
                return (
                  <div
                    key={task.id}
                    style={{ background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.65rem", padding: "0.75rem 0.9rem", display: "flex", gap: "0.65rem", alignItems: "flex-start" }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.84rem", color: "var(--k-fg)", fontWeight: 600 }}>
                        {ar ? task.title : (task.titleEn || task.title)}
                      </div>
                      {(task.assigneeName || task.dueDate) && (
                        <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.2rem" }}>
                          {task.assigneeName ?? ""}{task.assigneeName && task.dueDate ? " · " : ""}{task.dueDate ?? ""}
                        </div>
                      )}
                    </div>
                    <span style={{ padding: "0.2rem 0.55rem", background: st.bg, border: `1px solid ${st.border}`, borderRadius: "999px", color: st.color, fontSize: "0.7rem", fontWeight: 700, flexShrink: 0 }}>
                      {ar ? st.labelAr : st.labelEn}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function TracksSection({ dashboard, userRole }: TracksProps) {
  const canEditLead = isLeaderRole(userRole);
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [leads, setLeads] = useState<Record<string, string>>({});
  const [assigningLead, setAssigningLead] = useState<string | null>(null);

  const [phases, setPhases] = useState<ApiInitiativePhase[]>([]);
  const [phasesLoading, setPhasesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardPhases(dashboard.id).then(data => {
      if (!cancelled) setPhases(data);
    }).catch(() => {}).finally(() => {
      if (!cancelled) setPhasesLoading(false);
    });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  const allTasks: ApiInitiativeTask[] = useMemo(
    () => phases.flatMap(p => p.tasks ?? []),
    [phases],
  );

  const tasksByTrack: Record<string, ApiInitiativeTask[]> = useMemo(() => {
    const map: Record<string, ApiInitiativeTask[]> = {};
    for (const t of allTasks) {
      const key = t.trackKey ?? "other";
      (map[key] ??= []).push(t);
    }
    return map;
  }, [allTasks]);

  function trackStats(trackKey: string) {
    const tasks = tasksByTrack[trackKey] ?? [];
    const total = tasks.length;
    const done = tasks.filter(t => t.status === "done").length;
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, progress, isActive: total > 0 };
  }

  const tracks = dashboard.tracks ?? [];
  const selectedTrackData = selectedTrack ? TRACK_PLACEHOLDER_DATA[selectedTrack] : null;
  const selectedTrackTasks = selectedTrack ? (tasksByTrack[selectedTrack] ?? []) : [];
  const selectedTrackStats = selectedTrack ? trackStats(selectedTrack) : null;

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  if (tracks.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 280, gap: "0.75rem", color: "var(--k-fg-muted)" }}>
        <div style={{ fontSize: "2.5rem", opacity: 0.4 }}>🛤</div>
        <div style={{ fontSize: "1rem", fontWeight: 600 }}>{ar ? "لا توجد مسارات" : "No Tracks"}</div>
        <div style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)" }}>{ar ? "لم يتم تفعيل أي مسار بعد" : "No tracks have been activated yet"}</div>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "var(--k-fg)", margin: "0 0 0.35rem" }}>
            {ar ? "المسارات" : "Tracks"}
          </h2>
          <p style={{ fontSize: "0.84rem", color: "var(--k-fg-muted)", margin: 0 }}>
            {ar ? `${tracks.length} مسار مفعّل` : `${tracks.length} active track${tracks.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "1rem",
        }}>
          {tracks.map(tk => {
            const td = TRACK_PLACEHOLDER_DATA[tk];
            if (!td) return null;
            const lead = leads[tk] ?? "";
            const stats = trackStats(tk);
            const isActive = stats.isActive;

            return (
              <div
                key={tk}
                style={{
                  background: "var(--k-bg-2)",
                  border: "1px solid var(--k-divider)",
                  borderRadius: "1rem",
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                  transition: "box-shadow 0.15s, border-color 0.15s",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `${td.color}60`; (e.currentTarget as HTMLElement).style.boxShadow = `0 4px 16px ${td.color}18`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--k-divider)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
              >
                {/* Card Header */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
                  <div style={{ width: 40, height: 40, borderRadius: "0.65rem", background: `${td.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", flexShrink: 0 }}>
                    {td.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", lineHeight: 1.3 }}>
                      {ar ? td.nameAr : td.nameEn}
                    </div>
                    <span style={{
                      display: "inline-block",
                      marginTop: "0.25rem",
                      padding: "0.15rem 0.55rem",
                      background: isActive ? "rgba(46,204,113,0.1)" : "rgba(127,140,141,0.1)",
                      border: `1px solid ${isActive ? "rgba(46,204,113,0.4)" : "rgba(127,140,141,0.3)"}`,
                      borderRadius: "999px",
                      color: isActive ? "#2ecc71" : "#7f8c8d",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                    }}>
                      {isActive ? (ar ? "نشط" : "Active") : (ar ? "إعداد" : "Setting Up")}
                    </span>
                  </div>
                </div>

                {/* Lead Field */}
                {lead ? (
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <div style={{ width: 24, height: 24, borderRadius: "50%", background: `${td.color}20`, border: `1px solid ${td.color}50`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem" }}>👤</div>
                    <span style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lead}</span>
                    {canEditLead && (
                      <button
                        onClick={e => { e.stopPropagation(); setAssigningLead(tk); }}
                        style={{ ...btnBase, background: "none", border: "none", color: "var(--k-teal)", fontSize: "0.72rem", padding: "0.2rem" }}
                      >
                        {ar ? "تغيير" : "Change"}
                      </button>
                    )}
                  </div>
                ) : canEditLead ? (
                  <button
                    onClick={e => { e.stopPropagation(); setAssigningLead(tk); }}
                    style={{ ...btnBase, background: "none", border: "1.5px dashed var(--k-border)", padding: "0.4rem 0.75rem", color: "var(--k-teal)", fontSize: "0.78rem", borderRadius: "0.5rem", textAlign: ar ? "right" : "left" as const }}
                  >
                    + {ar ? "تعيين قائد" : "Assign Lead"}
                  </button>
                ) : (
                  <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", fontStyle: "italic" }}>
                    {ar ? "لم يُعيَّن قائد" : "No lead assigned"}
                  </div>
                )}

                {/* Real task count + Progress */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--k-fg-faint)", marginBottom: "0.35rem" }}>
                    <span>
                      {phasesLoading
                        ? (ar ? "…" : "…")
                        : `${stats.total} ${ar ? "مهمة" : "tasks"}`}
                    </span>
                    <span>{stats.progress}%</span>
                  </div>
                  <div style={{ height: 5, background: "var(--k-border)", borderRadius: "999px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${stats.progress}%`, background: td.color, borderRadius: "999px", transition: "width 0.5s ease" }} />
                  </div>
                </div>

                {/* View Details */}
                <button
                  onClick={() => setSelectedTrack(tk)}
                  style={{
                    ...btnBase,
                    padding: "0.6rem",
                    background: `${td.color}12`,
                    border: `1px solid ${td.color}40`,
                    color: td.color,
                    fontSize: "0.82rem",
                    width: "100%",
                  }}
                >
                  {ar ? "عرض التفاصيل ←" : "View Details →"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Track Detail Panel */}
      {selectedTrack && selectedTrackData && selectedTrackStats && (
        <TrackDetailPanel
          trackData={selectedTrackData}
          tasks={selectedTrackTasks}
          isActive={selectedTrackStats.isActive}
          lead={leads[selectedTrack] ?? ""}
          canEditLead={canEditLead}
          onClose={() => setSelectedTrack(null)}
          onAssignLead={() => setAssigningLead(selectedTrack)}
        />
      )}

      {/* Assign Lead Modal */}
      {assigningLead && (
        <AssignLeadModal
          trackKey={assigningLead}
          trackNameAr={TRACK_PLACEHOLDER_DATA[assigningLead]?.nameAr ?? assigningLead}
          trackNameEn={TRACK_PLACEHOLDER_DATA[assigningLead]?.nameEn ?? assigningLead}
          currentLead={leads[assigningLead] ?? ""}
          onSave={email => {
            setLeads(prev => ({ ...prev, [assigningLead]: email }));
            setAssigningLead(null);
          }}
          onClose={() => setAssigningLead(null)}
        />
      )}
    </>
  );
}
