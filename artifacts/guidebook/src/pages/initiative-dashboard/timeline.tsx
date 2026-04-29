import React, { useEffect, useState } from "react";
import type { ApiInitiativeDashboard } from "@/lib/api";
import {
  fetchDashboardPhases,
  createDashboardPhase,
  updateDashboardPhase,
  createDashboardTask,
  updateDashboardTask,
  type ApiInitiativePhase,
  type ApiInitiativeTask,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { canAddPhase, canManageTimeline } from "./permissions";

const TRACKS = [
  { key: "marketing", ar: "التسويق", en: "Marketing", color: "#e87c3e" },
  { key: "operations", ar: "العمليات", en: "Operations", color: "#4c8ef7" },
  { key: "logistics", ar: "اللوجستيات", en: "Logistics", color: "#2ecc71" },
  { key: "finance", ar: "المالية", en: "Finance", color: "#f39c12" },
  { key: "public_relations", ar: "العلاقات العامة", en: "Public Relations", color: "#9b59b6" },
  { key: "tech", ar: "التقنية", en: "Tech", color: "#1abc9c" },
  { key: "event_design", ar: "تصميم الفعاليات", en: "Event Design", color: "#e74c3c" },
  { key: "sponsorship", ar: "الرعاية", en: "Sponsorship", color: "#f1c40f" },
  { key: "media", ar: "الإعلام", en: "Media", color: "#e67e22" },
  { key: "other", ar: "أخرى", en: "Other", color: "#7f8c8d" },
];

const STATUS_CONFIG = {
  upcoming:   { ar: "قادمة",   en: "Upcoming",   bg: "rgba(100,120,200,0.12)", color: "#6478c8", border: "rgba(100,120,200,0.3)" },
  active:     { ar: "نشطة",    en: "Active",      bg: "rgba(26,171,181,0.12)", color: "var(--k-teal)", border: "rgba(26,171,181,0.35)" },
  completed:  { ar: "مكتملة",  en: "Completed",   bg: "rgba(46,204,113,0.12)", color: "#27ae60", border: "rgba(46,204,113,0.3)" },
};

const TASK_STATUS_CONFIG = {
  pending:     { ar: "معلّقة",   en: "Pending",     color: "#888" },
  "in-progress": { ar: "جارية", en: "In Progress",  color: "#f39c12" },
  done:        { ar: "مكتملة",  en: "Done",         color: "#27ae60" },
};

interface TimelineProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

interface PhaseFormState {
  name: string;
  nameEn: string;
  startDate: string;
  endDate: string;
  status: string;
  trackKey: string;
}

interface TaskFormState {
  phaseId: number;
  title: string;
  titleEn: string;
  status: string;
  assigneeName: string;
  trackKey: string;
  dueDate: string;
}

const emptyPhaseForm = (): PhaseFormState => ({ name: "", nameEn: "", startDate: "", endDate: "", status: "upcoming", trackKey: "" });
const emptyTaskForm = (phaseId: number): TaskFormState => ({ phaseId, title: "", titleEn: "", status: "pending", assigneeName: "", trackKey: "", dueDate: "" });

export default function TimelineSection({ dashboard, userRole }: TimelineProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [phases, setPhases] = useState<ApiInitiativePhase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [selectedTask, setSelectedTask] = useState<ApiInitiativeTask | null>(null);

  const [showPhaseModal, setShowPhaseModal] = useState(false);
  const [phaseForm, setPhaseForm] = useState<PhaseFormState>(emptyPhaseForm());
  const [phaseSubmitting, setPhaseSubmitting] = useState(false);
  const [phaseError, setPhaseError] = useState("");

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm(0));
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);

  const canAddPhaseFlag = canAddPhase(userRole);
  const canAddTaskFlag = canManageTimeline(userRole);

  useEffect(() => {
    fetchDashboardPhases(dashboard.id)
      .then(data => {
        setPhases(data);
        const activePhase = data.find(p => p.status === "active");
        if (activePhase) setExpanded(new Set([activePhase.id]));
        else if (data.length > 0) setExpanded(new Set([data[0].id]));
      })
      .catch(() => setError(ar ? "تعذّر تحميل الجدول الزمني" : "Failed to load timeline"))
      .finally(() => setLoading(false));
  }, [dashboard.id]);

  function toggleExpanded(phaseId: number) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(phaseId)) next.delete(phaseId);
      else next.add(phaseId);
      return next;
    });
  }

  async function handleCreatePhase() {
    if (!phaseForm.name.trim()) { setPhaseError(ar ? "اسم المرحلة مطلوب" : "Phase name required"); return; }
    setPhaseSubmitting(true);
    setPhaseError("");
    try {
      const created = await createDashboardPhase(dashboard.id, {
        name: phaseForm.name,
        nameEn: phaseForm.nameEn,
        startDate: phaseForm.startDate,
        endDate: phaseForm.endDate,
        status: phaseForm.status,
        trackKey: phaseForm.trackKey || undefined,
        order: phases.length + 1,
      });
      setPhases(prev => [...prev, { ...created, tasks: [] }]);
      setShowPhaseModal(false);
      setPhaseForm(emptyPhaseForm());
    } catch (e: unknown) {
      setPhaseError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred"));
    } finally {
      setPhaseSubmitting(false);
    }
  }

  async function handleCreateTask() {
    if (!taskForm.title.trim()) { setTaskError(ar ? "عنوان المهمة مطلوب" : "Task title required"); return; }
    setTaskSubmitting(true);
    setTaskError("");
    try {
      const created = await createDashboardTask(dashboard.id, {
        phaseId: taskForm.phaseId,
        title: taskForm.title,
        titleEn: taskForm.titleEn,
        status: taskForm.status,
        assigneeName: taskForm.assigneeName || undefined,
        trackKey: taskForm.trackKey || undefined,
        dueDate: taskForm.dueDate || undefined,
      });
      setPhases(prev => prev.map(p =>
        p.id === taskForm.phaseId
          ? { ...p, tasks: [...p.tasks, { ...created, financeItemName: null }] }
          : p
      ));
      setShowTaskModal(false);
      setTaskForm(emptyTaskForm(0));
    } catch (e: unknown) {
      setTaskError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred"));
    } finally {
      setTaskSubmitting(false);
    }
  }

  async function handleUpdateTaskStatus(task: ApiInitiativeTask, newStatus: string) {
    setUpdatingTaskId(task.id);
    try {
      const updated = await updateDashboardTask(dashboard.id, task.id, { status: newStatus });
      setPhases(prev => prev.map(p => ({
        ...p,
        tasks: p.tasks.map(t => t.id === task.id ? { ...t, ...updated } : t),
      })));
      if (selectedTask?.id === task.id) setSelectedTask(prev => prev ? { ...prev, ...updated } : null);
    } catch {}
    setUpdatingTaskId(null);
  }

  const trackLabel = (key: string | null) => {
    if (!key) return null;
    const t = TRACKS.find(tr => tr.key === key);
    return t ? (ar ? t.ar : t.en) : key;
  };
  const trackColor = (key: string | null) => TRACKS.find(tr => tr.key === key)?.color ?? "#888";

  const phaseStatusConfig = (status: string) => STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.upcoming;
  const taskStatusConfig = (status: string) => TASK_STATUS_CONFIG[status as keyof typeof TASK_STATUS_CONFIG] ?? TASK_STATUS_CONFIG.pending;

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
      {ar ? "جاري تحميل الجدول الزمني…" : "Loading timeline…"}
    </div>
  );

  if (error) return (
    <div style={{ padding: "2rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      {error}
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            {ar ? "الجدول الزمني" : "Timeline"}
          </div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "مراحل وجدول الفعالية" : "Event Phases & Schedule"}
          </h2>
        </div>
        {canAddPhaseFlag && (
          <button
            onClick={() => { setShowPhaseModal(true); setPhaseForm(emptyPhaseForm()); setPhaseError(""); }}
            style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}
          >
            + {ar ? "إضافة مرحلة" : "Add Phase"}
          </button>
        )}
      </div>

      {phases.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--k-fg-muted)", background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📅</div>
          <div style={{ fontWeight: 600 }}>{ar ? "لا توجد مراحل بعد" : "No phases yet"}</div>
          {canAddPhaseFlag && <div style={{ fontSize: "0.84rem", marginTop: "0.5rem" }}>{ar ? "أضف أول مرحلة للجدول الزمني" : "Add the first phase to the timeline"}</div>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {phases.map((phase, index) => {
            const sc = phaseStatusConfig(phase.status);
            const isExpanded = expanded.has(phase.id);
            const tLabel = trackLabel(phase.trackKey);
            const tColor = trackColor(phase.trackKey);

            return (
              <div key={phase.id} style={{ display: "flex", gap: "0" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "2.5rem", flexShrink: 0 }}>
                  <div style={{
                    width: "1.75rem", height: "1.75rem", borderRadius: "50%",
                    background: sc.bg, border: `2px solid ${sc.color}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.72rem", fontWeight: 700, color: sc.color, zIndex: 1,
                  }}>
                    {index + 1}
                  </div>
                  {index < phases.length - 1 && (
                    <div style={{ width: "2px", flex: 1, background: "var(--k-divider)", marginTop: "0.25rem" }} />
                  )}
                </div>

                <div style={{ flex: 1, marginInlineStart: "0.75rem", marginBottom: index < phases.length - 1 ? "0.5rem" : 0 }}>
                  <div
                    style={{
                      background: "var(--k-bg-2)",
                      border: "1px solid var(--k-divider)",
                      borderRadius: "0.875rem",
                      overflow: "hidden",
                      cursor: "pointer",
                      transition: "border-color 0.15s",
                    }}
                    onClick={() => toggleExpanded(phase.id)}
                  >
                    <div style={{ padding: "1rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>
                          {phase.name}
                          {phase.nameEn && <span style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", fontWeight: 400, marginInlineStart: "0.5rem" }}>/ {phase.nameEn}</span>}
                        </div>
                        {(phase.startDate || phase.endDate) && (
                          <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", marginTop: "0.2rem" }}>
                            {phase.startDate} {phase.startDate && phase.endDate ? "→" : ""} {phase.endDate}
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        {tLabel && (
                          <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.6rem", borderRadius: "999px", background: `${tColor}22`, color: tColor, border: `1px solid ${tColor}55` }}>
                            {tLabel}
                          </span>
                        )}
                        <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.65rem", borderRadius: "999px", background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>
                          {ar ? sc.ar : sc.en}
                        </span>
                        <span style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", transform: isExpanded ? "rotate(180deg)" : "none", transition: "transform 0.2s", display: "inline-block" }}>▾</span>
                      </div>
                    </div>

                    {isExpanded && (
                      <div style={{ borderTop: "1px solid var(--k-divider)", padding: "0.75rem 1.25rem 1rem" }} onClick={e => e.stopPropagation()}>
                        {phase.tasks.length === 0 ? (
                          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", padding: "0.75rem 0" }}>
                            {ar ? "لا توجد مهام في هذه المرحلة" : "No tasks in this phase"}
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {phase.tasks.map(task => {
                              const tsc = taskStatusConfig(task.status);
                              const taskTrackLabel = trackLabel(task.trackKey);
                              const taskTrackColor = trackColor(task.trackKey);
                              return (
                                <div
                                  key={task.id}
                                  style={{
                                    display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.65rem 0.75rem",
                                    background: "var(--k-bg)", borderRadius: "0.5rem", border: "1px solid var(--k-border)",
                                    cursor: "pointer", flexWrap: "wrap",
                                  }}
                                  onClick={() => setSelectedTask(task)}
                                >
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--k-fg)" }}>{task.title}</div>
                                    {task.titleEn && <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)" }}>{task.titleEn}</div>}
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem", alignItems: "center" }}>
                                      {task.assigneeName && (
                                        <span style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)" }}>👤 {task.assigneeName}</span>
                                      )}
                                      {task.dueDate && (
                                        <span style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)" }}>📅 {task.dueDate}</span>
                                      )}
                                      {taskTrackLabel && (
                                        <span style={{ fontSize: "0.7rem", padding: "0.1rem 0.45rem", borderRadius: "999px", background: `${taskTrackColor}22`, color: taskTrackColor, border: `1px solid ${taskTrackColor}44` }}>
                                          {taskTrackLabel}
                                        </span>
                                      )}
                                      {task.financeItemName && (
                                        <span style={{ fontSize: "0.7rem", color: "#f39c12", background: "rgba(243,156,18,0.1)", padding: "0.1rem 0.45rem", borderRadius: "999px", border: "1px solid rgba(243,156,18,0.3)" }}>
                                          💰 {task.financeItemName}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <span style={{ fontSize: "0.72rem", fontWeight: 600, color: tsc.color }}>● {ar ? tsc.ar : tsc.en}</span>
                                    {canAddTaskFlag && (
                                      <select
                                        value={task.status}
                                        onChange={e => { e.stopPropagation(); handleUpdateTaskStatus(task, e.target.value); }}
                                        disabled={updatingTaskId === task.id}
                                        onClick={e => e.stopPropagation()}
                                        style={{ fontSize: "0.72rem", padding: "0.2rem 0.4rem", border: "1px solid var(--k-border)", borderRadius: "0.35rem", background: "var(--k-bg-2)", color: "var(--k-fg)", cursor: "pointer" }}
                                      >
                                        <option value="pending">{ar ? "معلّقة" : "Pending"}</option>
                                        <option value="in-progress">{ar ? "جارية" : "In Progress"}</option>
                                        <option value="done">{ar ? "مكتملة" : "Done"}</option>
                                      </select>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        {canAddTaskFlag && (
                          <button
                            onClick={() => { setTaskForm(emptyTaskForm(phase.id)); setTaskError(""); setShowTaskModal(true); }}
                            style={{ ...btnBase, marginTop: "0.75rem", padding: "0.45rem 0.9rem", background: "transparent", border: "1px dashed var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.82rem", borderRadius: "0.5rem" }}
                          >
                            + {ar ? "إضافة مهمة" : "Add Task"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showPhaseModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowPhaseModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 520, display: "flex", flexDirection: "column", gap: "1.1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>
              {ar ? "إضافة مرحلة جديدة" : "Add New Phase"}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الاسم (عربي)*" : "Name (Arabic)*"}</label>
                <input style={input} value={phaseForm.name} onChange={e => setPhaseForm(f => ({ ...f, name: e.target.value }))} placeholder={ar ? "مرحلة التخطيط" : "Planning Phase"} />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الاسم (إنجليزي)" : "Name (English)"}</label>
                <input style={input} value={phaseForm.nameEn} onChange={e => setPhaseForm(f => ({ ...f, nameEn: e.target.value }))} placeholder="Planning Phase" />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "تاريخ البداية" : "Start Date"}</label>
                <input style={input} type="date" value={phaseForm.startDate} onChange={e => setPhaseForm(f => ({ ...f, startDate: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "تاريخ الانتهاء" : "End Date"}</label>
                <input style={input} type="date" value={phaseForm.endDate} onChange={e => setPhaseForm(f => ({ ...f, endDate: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الحالة" : "Status"}</label>
                <select style={input} value={phaseForm.status} onChange={e => setPhaseForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="upcoming">{ar ? "قادمة" : "Upcoming"}</option>
                  <option value="active">{ar ? "نشطة" : "Active"}</option>
                  <option value="completed">{ar ? "مكتملة" : "Completed"}</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "المسار المرتبط" : "Linked Track"}</label>
                <select style={input} value={phaseForm.trackKey} onChange={e => setPhaseForm(f => ({ ...f, trackKey: e.target.value }))}>
                  <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                  {TRACKS.map(t => <option key={t.key} value={t.key}>{ar ? t.ar : t.en}</option>)}
                </select>
              </div>
            </div>
            {phaseError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{phaseError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowPhaseModal(false)} style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button onClick={handleCreatePhase} disabled={phaseSubmitting} style={{ ...btnBase, padding: "0.6rem 1.4rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", opacity: phaseSubmitting ? 0.7 : 1 }}>
                {phaseSubmitting ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة" : "Add")}
              </button>
            </div>
          </div>
        </div>
      )}

      {showTaskModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowTaskModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 480, display: "flex", flexDirection: "column", gap: "1.1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>
              {ar ? "إضافة مهمة" : "Add Task"}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "العنوان (عربي)*" : "Title (Arabic)*"}</label>
                <input style={input} value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder={ar ? "تحديد الأهداف" : "Define objectives"} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "العنوان (إنجليزي)" : "Title (English)"}</label>
                <input style={input} value={taskForm.titleEn} onChange={e => setTaskForm(f => ({ ...f, titleEn: e.target.value }))} placeholder="Define objectives" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "الحالة" : "Status"}</label>
                  <select style={input} value={taskForm.status} onChange={e => setTaskForm(f => ({ ...f, status: e.target.value }))}>
                    <option value="pending">{ar ? "معلّقة" : "Pending"}</option>
                    <option value="in-progress">{ar ? "جارية" : "In Progress"}</option>
                    <option value="done">{ar ? "مكتملة" : "Done"}</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "تاريخ الاستحقاق" : "Due Date"}</label>
                  <input style={input} type="date" value={taskForm.dueDate} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "المسؤول" : "Assignee"}</label>
                <input style={input} value={taskForm.assigneeName} onChange={e => setTaskForm(f => ({ ...f, assigneeName: e.target.value }))} placeholder={ar ? "اسم المسؤول عن المهمة" : "Assignee name"} />
              </div>
              <div>
                <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.35rem" }}>{ar ? "المسار" : "Track"}</label>
                <select style={input} value={taskForm.trackKey} onChange={e => setTaskForm(f => ({ ...f, trackKey: e.target.value }))}>
                  <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                  {TRACKS.map(t => <option key={t.key} value={t.key}>{ar ? t.ar : t.en}</option>)}
                </select>
              </div>
            </div>
            {taskError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{taskError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowTaskModal(false)} style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button onClick={handleCreateTask} disabled={taskSubmitting} style={{ ...btnBase, padding: "0.6rem 1.4rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", opacity: taskSubmitting ? 0.7 : 1 }}>
                {taskSubmitting ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "إضافة" : "Add")}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTask && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setSelectedTask(null)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: "1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.1rem" }}>{selectedTask.title}</h3>
            {selectedTask.titleEn && <div style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", marginTop: "-0.5rem" }}>{selectedTask.titleEn}</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {[
                { label: ar ? "الحالة" : "Status", value: (() => { const c = taskStatusConfig(selectedTask.status); return ar ? c.ar : c.en; })() },
                { label: ar ? "المسؤول" : "Assignee", value: selectedTask.assigneeName },
                { label: ar ? "تاريخ الاستحقاق" : "Due Date", value: selectedTask.dueDate },
                { label: ar ? "المسار" : "Track", value: trackLabel(selectedTask.trackKey) },
                { label: ar ? "بند مالي مرتبط" : "Linked Finance Item", value: selectedTask.financeItemName },
              ].filter(r => r.value).map(row => (
                <div key={row.label} style={{ display: "flex", gap: "0.75rem", fontSize: "0.88rem" }}>
                  <span style={{ color: "var(--k-fg-muted)", minWidth: "8rem" }}>{row.label}</span>
                  <span style={{ color: "var(--k-fg)", fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setSelectedTask(null)} style={{ ...btnBase, alignSelf: "flex-end", padding: "0.55rem 1.25rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
              {ar ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
