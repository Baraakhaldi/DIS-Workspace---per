import React, { useEffect, useState, useRef } from "react";
import type { ApiInitiativeDashboard, ApiInitiativeTask, ApiTeamMember, FileAttachment, LinkAttachment } from "@/lib/api";
import {
  fetchDashboardPhases,
  fetchTeamMembers,
  createDashboardPhase,
  updateDashboardPhase,
  deleteDashboardPhase,
  createDashboardTask,
  updateDashboardTask,
  deleteDashboardTask,
  type ApiInitiativePhase,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { canAddPhase, canManageTimeline } from "./permissions";

const TRACKS = [
  { key: "marketing",            ar: "التسويق",          en: "Marketing",          color: "#e87c3e" },
  { key: "operations",           ar: "العمليات",          en: "Operations",         color: "#4c8ef7" },
  { key: "logistics",            ar: "اللوجستيات",        en: "Logistics",          color: "#2ecc71" },
  { key: "finance",              ar: "المالية",           en: "Finance",            color: "#f39c12" },
  { key: "public_relations",     ar: "العلاقات العامة",   en: "Public Relations",   color: "#9b59b6" },
  { key: "tech",                 ar: "التقنية",           en: "Tech",               color: "#1abc9c" },
  { key: "event_design",         ar: "تصميم الفعاليات",   en: "Event Design",       color: "#e74c3c" },
  { key: "sponsorship",          ar: "الرعاية",           en: "Sponsorship",        color: "#f1c40f" },
  { key: "ticketing",            ar: "التذاكر",           en: "Ticketing",          color: "#8e44ad" },
  { key: "volunteer_management", ar: "إدارة المتطوعين",   en: "Volunteer Mgmt",     color: "#16a085" },
  { key: "media",                ar: "الإعلام",           en: "Media",              color: "#e67e22" },
  { key: "content",              ar: "المحتوى",           en: "Content",            color: "#2980b9" },
  { key: "partnerships",         ar: "الشراكات",          en: "Partnerships",       color: "#c0392b" },
  { key: "other",                ar: "أخرى",              en: "Other",              color: "#7f8c8d" },
];

const STATUS_CONFIG = {
  upcoming:  { ar: "قادمة",  en: "Upcoming",   bg: "rgba(100,120,200,0.12)", color: "#6478c8", border: "rgba(100,120,200,0.3)" },
  active:    { ar: "نشطة",   en: "Active",     bg: "rgba(26,171,181,0.12)", color: "var(--k-teal)", border: "rgba(26,171,181,0.35)" },
  completed: { ar: "مكتملة", en: "Completed",  bg: "rgba(46,204,113,0.12)", color: "#27ae60",  border: "rgba(46,204,113,0.3)" },
};

const TASK_STATUS_CONFIG = {
  pending:       { ar: "معلّقة",  en: "Pending",     color: "#888" },
  "in-progress": { ar: "جارية",  en: "In Progress", color: "#f39c12" },
  done:          { ar: "مكتملة", en: "Done",        color: "#27ae60" },
};

interface TimelineProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
  isAdmin?: boolean;
}

interface PhaseFormState {
  name: string; nameEn: string; description: string; startDate: string; endDate: string; status: string; trackKey: string;
}

interface TaskFormState {
  phaseId: number; title: string; titleEn: string; description: string;
  status: string; assigneeName: string; trackKey: string; dueDate: string;
}

interface TaskEditState {
  title: string; titleEn: string; description: string; status: string;
  assigneeName: string; assignedUserId: number | null; trackKey: string; dueDate: string; notes: string;
  inputFiles: FileAttachment[]; inputLinks: LinkAttachment[];
  outputDescription: string; outputFiles: FileAttachment[]; outputLinks: LinkAttachment[];
}

const emptyPhaseForm = (): PhaseFormState => ({ name: "", nameEn: "", description: "", startDate: "", endDate: "", status: "upcoming", trackKey: "" });
const emptyTaskForm = (phaseId: number): TaskFormState => ({ phaseId, title: "", titleEn: "", description: "", status: "pending", assigneeName: "", trackKey: "", dueDate: "" });

function parseFiles(raw: FileAttachment[] | string | null | undefined): FileAttachment[] {
  if (Array.isArray(raw)) return raw;
  if (!raw || typeof raw !== "string") return [];
  try { return JSON.parse(raw) as FileAttachment[]; } catch { return []; }
}
function parseLinks(raw: FileAttachment[] | string | null | undefined): LinkAttachment[] {
  if (Array.isArray(raw)) return raw as unknown as LinkAttachment[];
  if (!raw || typeof raw !== "string") return [];
  try { return JSON.parse(raw) as LinkAttachment[]; } catch { return []; }
}
function taskToEditState(task: ApiInitiativeTask): TaskEditState {
  return {
    title: task.title, titleEn: task.titleEn, description: task.description ?? "",
    status: task.status, assigneeName: task.assigneeName ?? "",
    assignedUserId: task.assignedUserId ?? null,
    trackKey: task.trackKey ?? "",
    dueDate: task.dueDate ?? "", notes: task.notes ?? "",
    inputFiles: parseFiles(task.inputFileUrls),
    inputLinks: parseLinks(task.inputLinkUrls),
    outputDescription: task.outputDescription ?? "",
    outputFiles: parseFiles(task.outputFileUrls),
    outputLinks: parseLinks(task.outputLinkUrls),
  };
}

export default function TimelineSection({ dashboard, userRole, isAdmin = false }: TimelineProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [phases, setPhases] = useState<ApiInitiativePhase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const [selectedTask, setSelectedTask] = useState<ApiInitiativeTask | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editState, setEditState] = useState<TaskEditState | null>(null);
  const [savingTask, setSavingTask] = useState(false);
  const [taskMsg, setTaskMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);

  const [showPhaseModal, setShowPhaseModal] = useState(false);
  const [phaseForm, setPhaseForm] = useState<PhaseFormState>(emptyPhaseForm());
  const [phaseSubmitting, setPhaseSubmitting] = useState(false);
  const [phaseError, setPhaseError] = useState("");

  const [renamingPhaseId, setRenamingPhaseId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm(0));
  const [taskSubmitting, setTaskSubmitting] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);
  const [members, setMembers] = useState<ApiTeamMember[]>([]);

  const panelRef = useRef<HTMLDivElement>(null);

  const canAddOrAdmin = canAddPhase(userRole) || isAdmin;
  const canEditFull = canAddPhase(userRole) || isAdmin;
  const canManage = canManageTimeline(userRole) || isAdmin;

  useEffect(() => {
    fetchDashboardPhases(dashboard.id)
      .then(data => {
        setPhases(data);
        const active = data.find(p => p.status === "active");
        if (active) setExpanded(new Set([active.id]));
        else if (data.length > 0) setExpanded(new Set([data[0].id]));
      })
      .catch(() => setError(ar ? "تعذّر تحميل الجدول الزمني" : "Failed to load timeline"))
      .finally(() => setLoading(false));
    fetchTeamMembers(dashboard.id)
      .then(data => setMembers(data.filter(m => m.userId !== null)))
      .catch(() => {});
  }, [dashboard.id]);

  function toggleExpanded(id: number) {
    setExpanded(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  }

  function openTask(task: ApiInitiativeTask) {
    setSelectedTask(task);
    setEditMode(false);
    setEditState(null);
    setTaskMsg(null);
  }

  function startEdit() {
    if (!selectedTask) return;
    setEditState(taskToEditState(selectedTask));
    setEditMode(true);
    setTaskMsg(null);
  }

  function cancelEdit() { setEditMode(false); setEditState(null); setTaskMsg(null); }

  function setField<K extends keyof TaskEditState>(key: K, val: TaskEditState[K]) {
    setEditState(prev => prev ? { ...prev, [key]: val } : prev);
  }

  async function handleSaveTask() {
    if (!selectedTask || !editState) return;
    setSavingTask(true);
    setTaskMsg(null);
    try {
      const updated = await updateDashboardTask(dashboard.id, selectedTask.id, {
        title: editState.title,
        titleEn: editState.titleEn,
        description: editState.description,
        status: editState.status,
        assigneeName: editState.assigneeName,
        assignedUserId: editState.assignedUserId,
        trackKey: editState.trackKey || undefined,
        dueDate: editState.dueDate || undefined,
        notes: editState.notes,
        inputFileUrls: editState.inputFiles,
        inputLinkUrls: editState.inputLinks as unknown as import("@/lib/api").FileAttachment[],
        outputDescription: editState.outputDescription,
        outputFileUrls: editState.outputFiles,
        outputLinkUrls: editState.outputLinks as unknown as import("@/lib/api").FileAttachment[],
      });
      setPhases(prev => prev.map(p => ({ ...p, tasks: p.tasks.map(t => t.id === updated.id ? { ...t, ...updated } : t) })));
      setSelectedTask({ ...selectedTask, ...updated });
      setEditMode(false);
      setEditState(null);
      setTaskMsg({ type: "ok", text: ar ? "تم الحفظ" : "Saved" });
      setTimeout(() => setTaskMsg(null), 3000);
    } catch {
      setTaskMsg({ type: "err", text: ar ? "تعذّر الحفظ" : "Failed to save" });
    } finally { setSavingTask(false); }
  }

  async function handleDeleteTask(task: ApiInitiativeTask) {
    if (!window.confirm(ar ? `حذف المهمة "${task.title}"؟` : `Delete task "${task.title}"?`)) return;
    setDeletingTaskId(task.id);
    try {
      await deleteDashboardTask(dashboard.id, task.id);
      setPhases(prev => prev.map(p => ({ ...p, tasks: p.tasks.filter(t => t.id !== task.id) })));
      if (selectedTask?.id === task.id) setSelectedTask(null);
    } catch { alert(ar ? "تعذّر الحذف" : "Failed to delete"); }
    setDeletingTaskId(null);
  }

  async function handleQuickStatus(task: ApiInitiativeTask, newStatus: string) {
    setUpdatingTaskId(task.id);
    try {
      const updated = await updateDashboardTask(dashboard.id, task.id, { status: newStatus });
      setPhases(prev => prev.map(p => ({ ...p, tasks: p.tasks.map(t => t.id === task.id ? { ...t, ...updated } : t) })));
      if (selectedTask?.id === task.id) setSelectedTask(prev => prev ? { ...prev, ...updated } : null);
    } catch {}
    setUpdatingTaskId(null);
  }

  async function handleCreatePhase() {
    if (!phaseForm.name.trim()) { setPhaseError(ar ? "اسم المرحلة مطلوب" : "Phase name required"); return; }
    setPhaseSubmitting(true); setPhaseError("");
    try {
      const created = await createDashboardPhase(dashboard.id, {
        name: phaseForm.name, nameEn: phaseForm.nameEn,
        description: phaseForm.description || undefined,
        startDate: phaseForm.startDate, endDate: phaseForm.endDate,
        status: phaseForm.status, trackKey: phaseForm.trackKey || undefined,
        order: phases.length + 1,
      });
      setPhases(prev => [...prev, { ...created, tasks: [] }]);
      setShowPhaseModal(false); setPhaseForm(emptyPhaseForm());
    } catch (e: unknown) { setPhaseError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred")); }
    finally { setPhaseSubmitting(false); }
  }

  async function handleRenamePhase(phaseId: number) {
    if (!renameValue.trim()) return;
    try {
      const updated = await updateDashboardPhase(dashboard.id, phaseId, { name: renameValue.trim() });
      setPhases(prev => prev.map(p => p.id === phaseId ? { ...p, name: updated.name } : p));
    } catch {}
    setRenamingPhaseId(null); setRenameValue("");
  }

  async function handleDeletePhase(phaseId: number) {
    const phase = phases.find(p => p.id === phaseId);
    const hasTasks = (phase?.tasks.length ?? 0) > 0;
    const msg = hasTasks
      ? (ar ? `سيتم حذف المرحلة و${phase!.tasks.length} مهمة. هل أنت متأكد؟` : `This will delete the phase and ${phase!.tasks.length} task(s). Confirm?`)
      : (ar ? "حذف هذه المرحلة؟" : "Delete this phase?");
    if (!window.confirm(msg)) return;
    try {
      await deleteDashboardPhase(dashboard.id, phaseId);
      setPhases(prev => prev.filter(p => p.id !== phaseId));
      if (selectedTask && phase?.tasks.some(t => t.id === selectedTask.id)) setSelectedTask(null);
    } catch { alert(ar ? "تعذّر الحذف" : "Failed to delete"); }
  }

  async function movePhase(index: number, dir: -1 | 1) {
    const newPhases = [...phases];
    const swapIdx = index + dir;
    if (swapIdx < 0 || swapIdx >= newPhases.length) return;
    [newPhases[index], newPhases[swapIdx]] = [newPhases[swapIdx], newPhases[index]];
    setPhases(newPhases);
    try {
      await Promise.all([
        updateDashboardPhase(dashboard.id, newPhases[index].id, { order: index + 1 }),
        updateDashboardPhase(dashboard.id, newPhases[swapIdx].id, { order: swapIdx + 1 }),
      ]);
    } catch {}
  }

  async function handleCreateTask() {
    if (!taskForm.title.trim()) { setTaskError(ar ? "عنوان المهمة مطلوب" : "Task title required"); return; }
    setTaskSubmitting(true); setTaskError("");
    try {
      const created = await createDashboardTask(dashboard.id, {
        phaseId: taskForm.phaseId, title: taskForm.title, titleEn: taskForm.titleEn,
        description: taskForm.description || undefined,
        status: taskForm.status,
        assigneeName: taskForm.assigneeName || undefined,
        trackKey: taskForm.trackKey || undefined,
        dueDate: taskForm.dueDate || undefined,
      });
      const full: ApiInitiativeTask = { ...created, financeItemName: created.financeItemName ?? null };
      setPhases(prev => prev.map(p => p.id === taskForm.phaseId ? { ...p, tasks: [...p.tasks, full] } : p));
      setShowTaskModal(false); setTaskForm(emptyTaskForm(0));
    } catch (e: unknown) { setTaskError(e instanceof Error ? e.message : (ar ? "حدث خطأ" : "An error occurred")); }
    finally { setTaskSubmitting(false); }
  }

  const trackLabel = (key: string | null) => { if (!key) return null; const t = TRACKS.find(tr => tr.key === key); return t ? (ar ? t.ar : t.en) : key; };
  const trackColor = (key: string | null) => TRACKS.find(tr => tr.key === key)?.color ?? "#888";
  const phaseStatusCfg = (s: string) => STATUS_CONFIG[s as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.upcoming;
  const taskStatusCfg = (s: string) => TASK_STATUS_CONFIG[s as keyof typeof TASK_STATUS_CONFIG] ?? TASK_STATUS_CONFIG.pending;

  const btnBase: React.CSSProperties = { fontFamily: "'IBM Plex Sans Arabic', sans-serif", cursor: "pointer", border: "none", borderRadius: "0.65rem", fontWeight: 700, transition: "all 0.15s" };
  const input: React.CSSProperties = { width: "100%", padding: "0.6rem 0.8rem", border: "1px solid var(--k-border)", borderRadius: "0.5rem", background: "var(--k-bg)", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", outline: "none", boxSizing: "border-box" };
  const label: React.CSSProperties = { fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-fg-faint)", textTransform: "uppercase", display: "block", marginBottom: "0.3rem" };

  const isDone = (s: string) => s === "done" || s === "completed";

  if (loading) return <div style={{ padding: "3rem 0", textAlign: "center", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>{ar ? "جاري تحميل الجدول الزمني…" : "Loading timeline…"}</div>;
  if (error) return <div style={{ padding: "2rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>{error}</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
            {ar ? "الجدول الزمني" : "Timeline"}
          </div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "مراحل وجدول الفعالية" : "Event Phases & Schedule"}
          </h2>
        </div>
        {canAddOrAdmin && (
          <button onClick={() => { setShowPhaseModal(true); setPhaseForm(emptyPhaseForm()); setPhaseError(""); }}
            style={{ ...btnBase, padding: "0.6rem 1.2rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}>
            + {ar ? "إضافة مرحلة" : "Add Phase"}
          </button>
        )}
      </div>

      {/* Phases */}
      {phases.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--k-fg-muted)", background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1rem" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📅</div>
          <div style={{ fontWeight: 600 }}>{ar ? "لا توجد مراحل بعد" : "No phases yet"}</div>
          {canAddOrAdmin && <div style={{ fontSize: "0.84rem", marginTop: "0.5rem" }}>{ar ? "أضف أول مرحلة للجدول الزمني" : "Add the first phase to the timeline"}</div>}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {phases.map((phase, index) => {
            const sc = phaseStatusCfg(phase.status);
            const isExp = expanded.has(phase.id);
            const tLabel = trackLabel(phase.trackKey);
            const tColor = trackColor(phase.trackKey);
            const isRenaming = renamingPhaseId === phase.id;

            return (
              <div key={phase.id} style={{ display: "flex", gap: "0" }}>
                {/* Timeline node */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "2.5rem", flexShrink: 0 }}>
                  <div style={{ width: "1.75rem", height: "1.75rem", borderRadius: "50%", background: sc.bg, border: `2px solid ${sc.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, color: sc.color, zIndex: 1 }}>
                    {index + 1}
                  </div>
                  {index < phases.length - 1 && <div style={{ width: "2px", flex: 1, background: "var(--k-divider)", marginTop: "0.25rem" }} />}
                </div>

                {/* Phase card */}
                <div style={{ flex: 1, marginInlineStart: "0.75rem", marginBottom: index < phases.length - 1 ? "0.5rem" : 0 }}>
                  <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.875rem", overflow: "hidden", transition: "border-color 0.15s" }}>

                    {/* Phase header */}
                    <div style={{ padding: "0.85rem 1.25rem", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", cursor: "pointer" }}
                      onClick={() => !isRenaming && toggleExpanded(phase.id)}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        {isRenaming ? (
                          <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }} onClick={e => e.stopPropagation()}>
                            <input
                              autoFocus value={renameValue} onChange={e => setRenameValue(e.target.value)}
                              onKeyDown={e => { if (e.key === "Enter") handleRenamePhase(phase.id); if (e.key === "Escape") { setRenamingPhaseId(null); setRenameValue(""); } }}
                              style={{ ...input, padding: "0.35rem 0.6rem", fontSize: "0.9rem", fontWeight: 700 }}
                            />
                            <button onClick={() => handleRenamePhase(phase.id)} style={{ ...btnBase, padding: "0.35rem 0.75rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.78rem", border: "none" }}>{ar ? "حفظ" : "Save"}</button>
                            <button onClick={() => { setRenamingPhaseId(null); setRenameValue(""); }} style={{ ...btnBase, padding: "0.35rem 0.6rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}>{ar ? "إلغاء" : "Cancel"}</button>
                          </div>
                        ) : (
                          <>
                            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>
                              {phase.name}
                              {phase.nameEn && <span style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", fontWeight: 400, marginInlineStart: "0.5rem" }}>/ {phase.nameEn}</span>}
                            </div>
                            {(phase.startDate || phase.endDate) && (
                              <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", marginTop: "0.2rem" }}>
                                {phase.startDate} {phase.startDate && phase.endDate ? "→" : ""} {phase.endDate}
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* Status + track badges */}
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                        {tLabel && <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.6rem", borderRadius: "999px", background: `${tColor}22`, color: tColor, border: `1px solid ${tColor}55` }}>{tLabel}</span>}
                        <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.2rem 0.65rem", borderRadius: "999px", background: sc.bg, color: sc.color, border: `1px solid ${sc.border}` }}>{ar ? sc.ar : sc.en}</span>

                        {/* Phase controls */}
                        {canAddOrAdmin && !isRenaming && (
                          <div style={{ display: "flex", gap: "0.2rem" }} onClick={e => e.stopPropagation()}>
                            <button title={ar ? "تعديل الاسم" : "Rename"} onClick={() => { setRenamingPhaseId(phase.id); setRenameValue(phase.name); }}
                              style={{ ...btnBase, padding: "0.2rem 0.4rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.72rem" }}>✎</button>
                            <button title={ar ? "تحريك للأعلى" : "Move up"} disabled={index === 0} onClick={() => movePhase(index, -1)}
                              style={{ ...btnBase, padding: "0.2rem 0.4rem", background: "transparent", border: "1px solid var(--k-border)", color: index === 0 ? "var(--k-fg-faint)" : "var(--k-fg-muted)", fontSize: "0.72rem", opacity: index === 0 ? 0.4 : 1 }}>↑</button>
                            <button title={ar ? "تحريك للأسفل" : "Move down"} disabled={index === phases.length - 1} onClick={() => movePhase(index, 1)}
                              style={{ ...btnBase, padding: "0.2rem 0.4rem", background: "transparent", border: "1px solid var(--k-border)", color: index === phases.length - 1 ? "var(--k-fg-faint)" : "var(--k-fg-muted)", fontSize: "0.72rem", opacity: index === phases.length - 1 ? 0.4 : 1 }}>↓</button>
                            <button title={ar ? "حذف المرحلة" : "Delete phase"} onClick={() => handleDeletePhase(phase.id)}
                              style={{ ...btnBase, padding: "0.2rem 0.4rem", background: "transparent", border: "1px solid rgba(231,76,60,0.3)", color: "#e74c3c", fontSize: "0.72rem" }}>✕</button>
                          </div>
                        )}
                        <span style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", transform: isExp ? "rotate(180deg)" : "none", transition: "transform 0.2s", display: "inline-block" }}>▾</span>
                      </div>
                    </div>

                    {/* Task list */}
                    {isExp && (
                      <div style={{ borderTop: "1px solid var(--k-divider)", padding: "0.75rem 1.25rem 1rem" }} onClick={e => e.stopPropagation()}>
                        {phase.tasks.length === 0 ? (
                          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", padding: "0.5rem 0" }}>
                            {ar ? "لا توجد مهام في هذه المرحلة" : "No tasks in this phase"}
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            {phase.tasks.map(task => {
                              const tsc = taskStatusCfg(task.status);
                              const ttLabel = trackLabel(task.trackKey);
                              const ttColor = trackColor(task.trackKey);
                              return (
                                <div key={task.id}
                                  onClick={() => openTask(task)}
                                  style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.65rem 0.75rem", background: "var(--k-bg)", borderRadius: "0.5rem", border: `1px solid ${selectedTask?.id === task.id ? "var(--k-teal-45)" : "var(--k-border)"}`, cursor: "pointer", flexWrap: "wrap" }}
                                >
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--k-fg)" }}>{task.title}</div>
                                    {task.titleEn && <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)" }}>{task.titleEn}</div>}
                                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.35rem", alignItems: "center" }}>
                                      {task.assigneeName && <span style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)" }}>👤 {task.assigneeName}</span>}
                                      {task.dueDate && <span style={{ fontSize: "0.72rem", color: "var(--k-fg-muted)" }}>📅 {task.dueDate}</span>}
                                      {ttLabel && <span style={{ fontSize: "0.7rem", padding: "0.1rem 0.45rem", borderRadius: "999px", background: `${ttColor}22`, color: ttColor, border: `1px solid ${ttColor}44` }}>{ttLabel}</span>}
                                      {task.financeItemName && <span style={{ fontSize: "0.7rem", color: "#f39c12", background: "rgba(243,156,18,0.1)", padding: "0.1rem 0.45rem", borderRadius: "999px", border: "1px solid rgba(243,156,18,0.3)" }}>💰 {task.financeItemName}</span>}
                                    </div>
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <span style={{ fontSize: "0.72rem", fontWeight: 600, color: tsc.color }}>● {ar ? tsc.ar : tsc.en}</span>
                                    {canManage && (
                                      <select value={task.status}
                                        onChange={e => { e.stopPropagation(); handleQuickStatus(task, e.target.value); }}
                                        disabled={updatingTaskId === task.id}
                                        onClick={e => e.stopPropagation()}
                                        style={{ fontSize: "0.72rem", padding: "0.2rem 0.4rem", border: "1px solid var(--k-border)", borderRadius: "0.35rem", background: "var(--k-bg-2)", color: "var(--k-fg)", cursor: "pointer" }}>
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
                        {canManage && (
                          <button onClick={() => { setTaskForm(emptyTaskForm(phase.id)); setTaskError(""); setShowTaskModal(true); }}
                            style={{ ...btnBase, marginTop: "0.75rem", padding: "0.45rem 0.9rem", background: "transparent", border: "1px dashed var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.82rem", borderRadius: "0.5rem" }}>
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

      {/* ── TASK DETAIL PANEL ── */}
      {selectedTask && (
        <div style={{ position: "fixed", inset: 0, zIndex: 250, display: "flex" }} onClick={() => { setSelectedTask(null); setEditMode(false); }}>
          <div style={{ flex: 1 }} />
          <div ref={panelRef}
            onClick={e => e.stopPropagation()}
            style={{ width: "min(480px, 100vw)", height: "100%", overflowY: "auto", background: "var(--k-bg-2)", borderInlineStart: "1px solid var(--k-divider)", boxShadow: "-4px 0 24px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>

            {/* Panel header */}
            <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--k-divider)", display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {editMode && editState ? (
                  <>
                    <input value={editState.title} onChange={e => setField("title", e.target.value)} style={{ ...input, fontSize: "1rem", fontWeight: 700, marginBottom: "0.35rem" }} />
                    <input value={editState.titleEn} onChange={e => setField("titleEn", e.target.value)} placeholder="English title" style={{ ...input, fontSize: "0.82rem" }} />
                  </>
                ) : (
                  <>
                    <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.05rem", lineHeight: 1.3 }}>{selectedTask.title}</h3>
                    {selectedTask.titleEn && <div style={{ color: "var(--k-fg-muted)", fontSize: "0.82rem", marginTop: "0.2rem" }}>{selectedTask.titleEn}</div>}
                  </>
                )}
              </div>
              <button onClick={() => { setSelectedTask(null); setEditMode(false); }}
                style={{ ...btnBase, padding: "0.3rem 0.55rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem", flexShrink: 0 }}>✕</button>
            </div>

            {/* Panel body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>

              {/* Status + track row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <div style={label}>{ar ? "الحالة" : "Status"}</div>
                  {editMode && editState ? (
                    <select value={editState.status} onChange={e => setField("status", e.target.value)} style={input}>
                      <option value="pending">{ar ? "معلّقة" : "Pending"}</option>
                      <option value="in-progress">{ar ? "جارية" : "In Progress"}</option>
                      <option value="done">{ar ? "مكتملة" : "Done"}</option>
                    </select>
                  ) : (
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: taskStatusCfg(selectedTask.status).color }}>
                      ● {ar ? taskStatusCfg(selectedTask.status).ar : taskStatusCfg(selectedTask.status).en}
                    </span>
                  )}
                </div>
                <div>
                  <div style={label}>{ar ? "المسار" : "Track"}</div>
                  {editMode && editState ? (
                    <select value={editState.trackKey} onChange={e => setField("trackKey", e.target.value)} style={input}>
                      <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                      {TRACKS.map(t => <option key={t.key} value={t.key}>{ar ? t.ar : t.en}</option>)}
                    </select>
                  ) : (
                    <span style={{ fontSize: "0.88rem", color: selectedTask.trackKey ? trackColor(selectedTask.trackKey) : "var(--k-fg-muted)", fontWeight: 600 }}>
                      {trackLabel(selectedTask.trackKey) ?? (ar ? "—" : "—")}
                    </span>
                  )}
                </div>
              </div>

              {/* Assignee + due date */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <div style={label}>{ar ? "المسؤول (عضو الفريق)" : "Assigned Member"}</div>
                  {editMode && editState ? (
                    <select value={editState.assignedUserId ?? ""} onChange={e => {
                      const uid = e.target.value ? Number(e.target.value) : null;
                      const member = members.find(m => m.userId === uid);
                      setField("assignedUserId", uid);
                      if (member?.name) setField("assigneeName", member.name);
                    }} style={input}>
                      <option value="">{ar ? "— اختر عضوًا —" : "— Select member —"}</option>
                      {members.map(m => (
                        <option key={m.userId} value={m.userId!}>{m.name ?? m.email ?? String(m.userId)}{m.positionTitle ? ` (${ar ? m.positionTitle : m.positionTitleEn})` : ""}</option>
                      ))}
                    </select>
                  ) : (
                    <span style={{ fontSize: "0.88rem", color: "var(--k-fg)" }}>
                      {(() => {
                        if (selectedTask.assignedUserId) {
                          const m = members.find(x => x.userId === selectedTask.assignedUserId);
                          return m ? (m.name ?? m.email ?? String(m.userId)) : selectedTask.assigneeName ?? "—";
                        }
                        return selectedTask.assigneeName ?? "—";
                      })()}
                    </span>
                  )}
                </div>
                <div>
                  <div style={label}>{ar ? "تاريخ الاستحقاق" : "Due Date"}</div>
                  {editMode && editState ? (
                    <input type="date" value={editState.dueDate} onChange={e => setField("dueDate", e.target.value)} style={input} />
                  ) : (
                    <span style={{ fontSize: "0.88rem", color: "var(--k-fg)" }}>{selectedTask.dueDate ?? (ar ? "—" : "—")}</span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <div style={label}>{ar ? "الوصف" : "Description"}</div>
                {editMode && editState ? (
                  <textarea value={editState.description} onChange={e => setField("description", e.target.value)} rows={3}
                    placeholder={ar ? "وصف تفصيلي للمهمة…" : "Detailed task description…"}
                    style={{ ...input, resize: "vertical" }} />
                ) : (
                  <p style={{ margin: 0, fontSize: "0.88rem", color: selectedTask.description ? "var(--k-fg)" : "var(--k-fg-faint)", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                    {selectedTask.description || (ar ? "لا يوجد وصف" : "No description")}
                  </p>
                )}
              </div>

              {/* Input Files */}
              <AttachmentSection
                ar={ar}
                labelAr="ملفات الإدخال" labelEn="Input Files"
                type="file"
                editMode={editMode}
                items={editMode && editState ? editState.inputFiles : parseFiles(selectedTask.inputFileUrls ?? "[]")}
                onChange={items => setField("inputFiles", items as FileAttachment[])}
              />

              {/* Input Links */}
              <AttachmentSection
                ar={ar}
                labelAr="روابط الإدخال" labelEn="Input Links"
                type="link"
                editMode={editMode}
                items={editMode && editState ? editState.inputLinks : parseLinks(selectedTask.inputLinkUrls ?? "[]")}
                onChange={items => setField("inputLinks", items as LinkAttachment[])}
              />

              {/* Notes */}
              <div>
                <div style={label}>{ar ? "ملاحظات" : "Notes"}</div>
                {editMode && editState ? (
                  <textarea value={editState.notes} onChange={e => setField("notes", e.target.value)} rows={2}
                    placeholder={ar ? "ملاحظات داخلية…" : "Internal notes…"}
                    style={{ ...input, resize: "vertical" }} />
                ) : (
                  selectedTask.notes ? (
                    <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--k-fg)", lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{selectedTask.notes}</p>
                  ) : (
                    <span style={{ fontSize: "0.84rem", color: "var(--k-fg-faint)" }}>—</span>
                  )
                )}
              </div>

              {/* Output Evidence — only shown when done */}
              {isDone(editMode && editState ? editState.status : selectedTask.status) && (
                <div style={{ padding: "1rem", background: "rgba(39,174,96,0.06)", border: "1px solid rgba(39,174,96,0.25)", borderRadius: "0.75rem" }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#27ae60", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "0.75rem" }}>
                    {ar ? "🏁 دليل الإنجاز" : "🏁 Output Evidence"}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div>
                      <div style={{ ...label, color: "#27ae60" }}>{ar ? "وصف المخرجات" : "Output Description"}</div>
                      {editMode && editState ? (
                        <textarea value={editState.outputDescription} onChange={e => setField("outputDescription", e.target.value)} rows={2}
                          placeholder={ar ? "ما الذي تم إنجازه؟" : "What was accomplished?"}
                          style={{ ...input, resize: "vertical" }} />
                      ) : (
                        <p style={{ margin: 0, fontSize: "0.88rem", color: selectedTask.outputDescription ? "var(--k-fg)" : "var(--k-fg-faint)", lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
                          {selectedTask.outputDescription || (ar ? "لم يُضَف وصف" : "No output description yet")}
                        </p>
                      )}
                    </div>

                    <AttachmentSection ar={ar} labelAr="ملفات المخرجات" labelEn="Output Files" type="file"
                      editMode={editMode} maxItems={5}
                      items={editMode && editState ? editState.outputFiles : parseFiles(selectedTask.outputFileUrls ?? "[]")}
                      onChange={items => setField("outputFiles", items as FileAttachment[])} />

                    <AttachmentSection ar={ar} labelAr="روابط المخرجات" labelEn="Output Links" type="link"
                      editMode={editMode}
                      items={editMode && editState ? editState.outputLinks : parseLinks(selectedTask.outputLinkUrls ?? "[]")}
                      onChange={items => setField("outputLinks", items as LinkAttachment[])} />
                  </div>
                </div>
              )}

              {/* Finance item (read-only) */}
              {selectedTask.financeItemName && (
                <div>
                  <div style={label}>{ar ? "بند مالي مرتبط" : "Linked Finance Item"}</div>
                  <span style={{ fontSize: "0.88rem", color: "#f39c12", fontWeight: 600 }}>💰 {selectedTask.financeItemName}</span>
                </div>
              )}

            </div>

            {/* Panel footer */}
            <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid var(--k-divider)", display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
              {editMode ? (
                <>
                  <button onClick={handleSaveTask} disabled={savingTask}
                    style={{ ...btnBase, padding: "0.6rem 1.5rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", border: "none", opacity: savingTask ? 0.7 : 1 }}>
                    {savingTask ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ التغييرات" : "Save Changes")}
                  </button>
                  <button onClick={cancelEdit} style={{ ...btnBase, padding: "0.6rem 1rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
                    {ar ? "إلغاء" : "Cancel"}
                  </button>
                </>
              ) : canEditFull ? (
                <>
                  <button onClick={startEdit} style={{ ...btnBase, padding: "0.6rem 1.25rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.88rem" }}>
                    ✎ {ar ? "تعديل" : "Edit"}
                  </button>
                  <button onClick={() => handleDeleteTask(selectedTask)} disabled={deletingTaskId === selectedTask.id}
                    style={{ ...btnBase, padding: "0.6rem 1rem", background: "transparent", border: "1px solid rgba(231,76,60,0.35)", color: "#e74c3c", fontSize: "0.88rem" }}>
                    {ar ? "حذف" : "Delete"}
                  </button>
                </>
              ) : null}
              {taskMsg && (
                <span style={{ fontSize: "0.82rem", color: taskMsg.type === "ok" ? "#27ae60" : "#e74c3c", marginInlineStart: "auto" }}>
                  {taskMsg.text}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ADD PHASE MODAL ── */}
      {showPhaseModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowPhaseModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 520, display: "flex", flexDirection: "column", gap: "1.1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>{ar ? "إضافة مرحلة جديدة" : "Add New Phase"}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ ...label }}>{ar ? "الاسم (عربي)*" : "Name (Arabic)*"}</label>
                <input style={input} value={phaseForm.name} onChange={e => setPhaseForm(f => ({ ...f, name: e.target.value }))} placeholder={ar ? "مرحلة التخطيط" : "Planning Phase"} />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ ...label }}>{ar ? "الاسم (إنجليزي)" : "Name (English)"}</label>
                <input style={input} value={phaseForm.nameEn} onChange={e => setPhaseForm(f => ({ ...f, nameEn: e.target.value }))} placeholder="Planning Phase" />
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ ...label }}>{ar ? "الوصف" : "Description"}</label>
                <textarea style={{ ...input, resize: "vertical" }} rows={2} value={phaseForm.description} onChange={e => setPhaseForm(f => ({ ...f, description: e.target.value }))} placeholder={ar ? "وصف مختصر للمرحلة…" : "Brief description of this phase…"} />
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "تاريخ البداية" : "Start Date"}</label>
                <input style={input} type="date" value={phaseForm.startDate} onChange={e => setPhaseForm(f => ({ ...f, startDate: e.target.value }))} />
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "تاريخ الانتهاء" : "End Date"}</label>
                <input style={input} type="date" value={phaseForm.endDate} onChange={e => setPhaseForm(f => ({ ...f, endDate: e.target.value }))} />
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "الحالة" : "Status"}</label>
                <select style={input} value={phaseForm.status} onChange={e => setPhaseForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="upcoming">{ar ? "قادمة" : "Upcoming"}</option>
                  <option value="active">{ar ? "نشطة" : "Active"}</option>
                  <option value="completed">{ar ? "مكتملة" : "Completed"}</option>
                </select>
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "المسار المرتبط" : "Linked Track"}</label>
                <select style={input} value={phaseForm.trackKey} onChange={e => setPhaseForm(f => ({ ...f, trackKey: e.target.value }))}>
                  <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                  {TRACKS.map(t => <option key={t.key} value={t.key}>{ar ? t.ar : t.en}</option>)}
                </select>
              </div>
            </div>
            {phaseError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{phaseError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowPhaseModal(false)} style={{ ...btnBase, padding: "0.6rem 1.25rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>{ar ? "إلغاء" : "Cancel"}</button>
              <button onClick={handleCreatePhase} disabled={phaseSubmitting} style={{ ...btnBase, padding: "0.6rem 1.5rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", border: "none", opacity: phaseSubmitting ? 0.7 : 1 }}>
                {phaseSubmitting ? (ar ? "جاري الإضافة…" : "Adding…") : (ar ? "إضافة المرحلة" : "Add Phase")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD TASK MODAL ── */}
      {showTaskModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }} onClick={() => setShowTaskModal(false)}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 520, display: "flex", flexDirection: "column", gap: "1rem" }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, color: "var(--k-fg)", fontSize: "1.15rem" }}>{ar ? "إضافة مهمة" : "Add Task"}</h3>
            <div>
              <label style={{ ...label }}>{ar ? "عنوان المهمة (عربي)*" : "Task Title (Arabic)*"}</label>
              <input style={input} value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder={ar ? "إعداد خطة التسويق" : "Prepare marketing plan"} />
            </div>
            <div>
              <label style={{ ...label }}>{ar ? "العنوان (إنجليزي)" : "Title (English)"}</label>
              <input style={input} value={taskForm.titleEn} onChange={e => setTaskForm(f => ({ ...f, titleEn: e.target.value }))} placeholder="Prepare marketing plan" />
            </div>
            <div>
              <label style={{ ...label }}>{ar ? "الوصف" : "Description"}</label>
              <textarea style={{ ...input, resize: "vertical" }} rows={2} value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} placeholder={ar ? "وصف مختصر…" : "Brief description…"} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ ...label }}>{ar ? "الحالة" : "Status"}</label>
                <select style={input} value={taskForm.status} onChange={e => setTaskForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="pending">{ar ? "معلّقة" : "Pending"}</option>
                  <option value="in-progress">{ar ? "جارية" : "In Progress"}</option>
                  <option value="done">{ar ? "مكتملة" : "Done"}</option>
                </select>
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "المسار" : "Track"}</label>
                <select style={input} value={taskForm.trackKey} onChange={e => setTaskForm(f => ({ ...f, trackKey: e.target.value }))}>
                  <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                  {TRACKS.map(t => <option key={t.key} value={t.key}>{ar ? t.ar : t.en}</option>)}
                </select>
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "المسؤول" : "Assignee"}</label>
                <input style={input} value={taskForm.assigneeName} onChange={e => setTaskForm(f => ({ ...f, assigneeName: e.target.value }))} placeholder={ar ? "اسم المسؤول" : "Assignee name"} />
              </div>
              <div>
                <label style={{ ...label }}>{ar ? "تاريخ الاستحقاق" : "Due Date"}</label>
                <input type="date" style={input} value={taskForm.dueDate} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
            </div>
            {taskError && <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.4rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{taskError}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button onClick={() => setShowTaskModal(false)} style={{ ...btnBase, padding: "0.6rem 1.25rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>{ar ? "إلغاء" : "Cancel"}</button>
              <button onClick={handleCreateTask} disabled={taskSubmitting} style={{ ...btnBase, padding: "0.6rem 1.5rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.88rem", border: "none", opacity: taskSubmitting ? 0.7 : 1 }}>
                {taskSubmitting ? (ar ? "جاري الإضافة…" : "Adding…") : (ar ? "إضافة المهمة" : "Add Task")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface AttachmentSectionProps {
  ar: boolean;
  labelAr: string;
  labelEn: string;
  type: "file" | "link";
  editMode: boolean;
  items: Array<FileAttachment | LinkAttachment>;
  onChange: (items: Array<FileAttachment | LinkAttachment>) => void;
  maxItems?: number;
}

function AttachmentSection({ ar, labelAr, labelEn, type, editMode, items, onChange, maxItems }: AttachmentSectionProps) {
  const [draftName, setDraftName] = useState("");
  const [draftUrl, setDraftUrl] = useState("");

  const label: React.CSSProperties = { fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-fg-faint)", textTransform: "uppercase", display: "block", marginBottom: "0.3rem" };
  const input: React.CSSProperties = { padding: "0.45rem 0.65rem", border: "1px solid var(--k-border)", borderRadius: "0.45rem", background: "var(--k-bg)", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.82rem", outline: "none", boxSizing: "border-box" };
  const btnBase: React.CSSProperties = { fontFamily: "'IBM Plex Sans Arabic', sans-serif", cursor: "pointer", border: "none", borderRadius: "0.5rem", fontWeight: 700, transition: "all 0.15s" };

  const atCapacity = maxItems !== undefined && items.length >= maxItems;

  function addItem() {
    if (!draftUrl.trim() || atCapacity) return;
    const nameLabel = draftName.trim() || draftUrl;
    if (type === "file") {
      onChange([...(items as FileAttachment[]), { name: nameLabel, url: draftUrl.trim() }]);
    } else {
      onChange([...(items as LinkAttachment[]), { label: nameLabel, url: draftUrl.trim() }]);
    }
    setDraftName(""); setDraftUrl("");
  }

  function removeItem(idx: number) {
    const copy = [...items];
    copy.splice(idx, 1);
    onChange(copy);
  }

  const displayItems = items as Array<{ name?: string; label?: string; url: string }>;
  const isEmpty = displayItems.length === 0;

  if (!editMode && isEmpty) return null;

  return (
    <div>
      <div style={label}>{ar ? labelAr : labelEn}</div>
      {displayItems.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginBottom: editMode ? "0.5rem" : 0 }}>
          {displayItems.map((item, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.3rem 0.5rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.4rem" }}>
              <a href={item.url} target="_blank" rel="noopener noreferrer"
                style={{ flex: 1, fontSize: "0.82rem", color: "var(--k-teal)", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {type === "file" ? "📎" : "🔗"} {item.name ?? item.label ?? item.url}
              </a>
              {editMode && (
                <button onClick={() => removeItem(idx)} style={{ ...btnBase, padding: "0.1rem 0.3rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.68rem" }}>✕</button>
              )}
            </div>
          ))}
        </div>
      )}
      {editMode && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          {atCapacity ? (
            <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", padding: "0.3rem 0" }}>
              {ar ? `الحد الأقصى ${maxItems} ملفات` : `Maximum ${maxItems} files reached`}
            </div>
          ) : (
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <input value={draftName} onChange={e => setDraftName(e.target.value)} placeholder={ar ? (type === "file" ? "اسم الملف" : "عنوان الرابط") : (type === "file" ? "File name" : "Link label")}
                style={{ ...input, flex: "1 1 120px" }} />
              <input value={draftUrl} onChange={e => setDraftUrl(e.target.value)} placeholder="https://…"
                style={{ ...input, flex: "2 1 200px" }} />
              <button onClick={addItem} disabled={!draftUrl.trim()}
                style={{ ...btnBase, padding: "0.45rem 0.85rem", background: draftUrl.trim() ? "var(--k-teal-18)" : "var(--k-bg)", border: "1px solid var(--k-teal-45)", color: draftUrl.trim() ? "var(--k-teal)" : "var(--k-fg-faint)", fontSize: "0.78rem" }}>
                + {ar ? "إضافة" : "Add"}
              </button>
            </div>
          )}
          {maxItems !== undefined && (
            <div style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)" }}>
              {items.length}/{maxItems} {ar ? "ملفات" : "files"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
