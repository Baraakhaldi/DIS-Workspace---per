import React, { useEffect, useState, useCallback } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard } from "@/lib/api";
import {
  fetchTeamPositions, createTeamPosition, updateTeamPosition, deleteTeamPosition,
  lookupUserByEmail, type ApiTeamPosition,
} from "@/lib/api";

interface TeamSectionProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

const LAYER_LABELS: Record<number, { ar: string; en: string }> = {
  1: { ar: "القيادة", en: "Leadership" },
  2: { ar: "القادة", en: "Leads" },
  3: { ar: "الأعضاء", en: "Members" },
};

const LAYER_COLORS: Record<number, string> = {
  1: "var(--k-teal)",
  2: "var(--k-c-blue)",
  3: "var(--k-c-purple)",
};

const LAYER_BG: Record<number, string> = {
  1: "var(--k-teal-18)",
  2: "var(--k-c-blue-bg)",
  3: "var(--k-c-purple-bg)",
};


interface AssignModalState {
  open: boolean;
  positionId: number | null;
  email: string;
  resolvedName: string | null;
  resolvedUserId: number | null;
  resolvedEmail: string | null;
  loading: boolean;
  error: string;
  saving: boolean;
}

interface AddPositionState {
  open: boolean;
  title: string;
  titleEn: string;
  layer: number;
  parentId: number | null;
  saving: boolean;
  error: string;
}

interface EditPositionState {
  open: boolean;
  positionId: number | null;
  title: string;
  titleEn: string;
  trackKey: string;
  saving: boolean;
  error: string;
}

function exportCSV(positions: ApiTeamPosition[], ar: boolean) {
  const headers = ar
    ? ["الاسم", "البريد الإلكتروني", "المسمى الوظيفي", "المسار", "الطبقة"]
    : ["Name", "Email", "Position Title", "Track", "Layer"];
  const rows = positions
    .filter(p => p.assignedUserName || p.assignedNameOverride)
    .map(p => [
      p.assignedUserName ?? p.assignedNameOverride ?? "",
      p.assignedUserEmail ?? "",
      ar ? p.title : (p.titleEn || p.title),
      p.trackKey ?? "",
      ar ? (LAYER_LABELS[p.layer]?.ar ?? String(p.layer)) : (LAYER_LABELS[p.layer]?.en ?? String(p.layer)),
    ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "team_members.csv"; a.click();
  URL.revokeObjectURL(url);
}

export default function TeamSection({ dashboard, userRole }: TeamSectionProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const isLeader = userRole === "leader";

  const [positions, setPositions] = useState<ApiTeamPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modal, setModal] = useState<AssignModalState>({
    open: false, positionId: null, email: "", resolvedName: null,
    resolvedUserId: null, resolvedEmail: null, loading: false, error: "", saving: false,
  });

  const [addForm, setAddForm] = useState<AddPositionState>({
    open: false, title: "", titleEn: "", layer: 2, parentId: null, saving: false, error: "",
  });

  const [editForm, setEditForm] = useState<EditPositionState>({
    open: false, positionId: null, title: "", titleEn: "", trackKey: "", saving: false, error: "",
  });

  const openEditModal = (p: ApiTeamPosition) =>
    setEditForm({ open: true, positionId: p.id, title: p.title, titleEn: p.titleEn, trackKey: p.trackKey ?? "", saving: false, error: "" });

  const load = useCallback(async () => {
    try {
      const data = await fetchTeamPositions(dashboard.id);
      setPositions(data);
    } catch {
      setError(ar ? "تعذر تحميل بيانات الفريق" : "Failed to load team data");
    } finally {
      setLoading(false);
    }
  }, [dashboard.id, ar]);

  useEffect(() => { load(); }, [load]);

  async function handleEmailBlur() {
    const email = modal.email.trim();
    if (!email || !email.includes("@")) return;
    setModal(m => ({ ...m, loading: true, error: "", resolvedName: null, resolvedUserId: null, resolvedEmail: null }));
    try {
      const user = await lookupUserByEmail(email);
      const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || [user.firstNameEn, user.lastNameEn].filter(Boolean).join(" ");
      setModal(m => ({ ...m, loading: false, resolvedName: name, resolvedUserId: user.id, resolvedEmail: user.email }));
    } catch {
      setModal(m => ({ ...m, loading: false, error: ar ? "المستخدم غير موجود" : "User not found" }));
    }
  }

  async function handleAssignSave() {
    if (!modal.positionId || !modal.resolvedUserId) return;
    setModal(m => ({ ...m, saving: true }));
    try {
      const updated = await updateTeamPosition(dashboard.id, modal.positionId, {
        email: modal.resolvedEmail ?? undefined,
        assignedUserId: modal.resolvedUserId,
        assignedNameOverride: null,
      });
      setPositions(prev => prev.map(p => p.id === modal.positionId ? updated : p));
      setModal({ open: false, positionId: null, email: "", resolvedName: null, resolvedUserId: null, resolvedEmail: null, loading: false, error: "", saving: false });
    } catch {
      setModal(m => ({ ...m, saving: false, error: ar ? "حدث خطأ أثناء الحفظ" : "Failed to save" }));
    }
  }

  async function handleUnassign(positionId: number) {
    try {
      const updated = await updateTeamPosition(dashboard.id, positionId, { assignedUserId: null, assignedNameOverride: null });
      setPositions(prev => prev.map(p => p.id === positionId ? updated : p));
    } catch { /* silent */ }
  }

  async function handleAddPosition() {
    if (!addForm.title.trim()) { setAddForm(f => ({ ...f, error: ar ? "المسمى مطلوب" : "Title is required" })); return; }
    setAddForm(f => ({ ...f, saving: true, error: "" }));
    try {
      const created = await createTeamPosition(dashboard.id, {
        title: addForm.title,
        titleEn: addForm.titleEn,
        layer: addForm.layer,
        parentId: addForm.parentId ?? undefined,
        order: positions.filter(p => p.layer === addForm.layer).length,
      });
      setPositions(prev => [...prev, created]);
      setAddForm({ open: false, title: "", titleEn: "", layer: 2, parentId: null, saving: false, error: "" });
    } catch {
      setAddForm(f => ({ ...f, saving: false, error: ar ? "حدث خطأ أثناء الإضافة" : "Failed to add" }));
    }
  }

  async function handleDelete(positionId: number) {
    if (!confirm(ar ? "هل تريد حذف هذا المنصب؟" : "Delete this position?")) return;
    try {
      await deleteTeamPosition(dashboard.id, positionId);
      setPositions(prev => prev.filter(p => p.id !== positionId));
    } catch { /* silent */ }
  }

  async function handleEditSave() {
    if (!editForm.positionId) return;
    if (!editForm.title.trim()) { setEditForm(f => ({ ...f, error: ar ? "المسمى مطلوب" : "Title is required" })); return; }
    setEditForm(f => ({ ...f, saving: true, error: "" }));
    try {
      const updated = await updateTeamPosition(dashboard.id, editForm.positionId, {
        title: editForm.title,
        titleEn: editForm.titleEn,
        trackKey: editForm.trackKey || undefined,
      });
      setPositions(prev => prev.map(p => p.id === editForm.positionId ? updated : p));
      setEditForm({ open: false, positionId: null, title: "", titleEn: "", trackKey: "", saving: false, error: "" });
    } catch {
      setEditForm(f => ({ ...f, saving: false, error: ar ? "حدث خطأ أثناء الحفظ" : "Failed to save" }));
    }
  }

  const byLayer = (layer: number) => positions.filter(p => p.layer === layer).sort((a, b) => a.order - b.order);

  const card: React.CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
  };

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 200, color: "var(--k-fg-muted)" }}>
      {ar ? "جاري التحميل…" : "Loading…"}
    </div>
  );

  if (error) return (
    <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)" }}>
      {error}
    </div>
  );

  const allAssigned = positions.filter(p => p.assignedUserName || p.assignedNameOverride);

  const openAssignModal = (p: ApiTeamPosition) =>
    setModal({ open: true, positionId: p.id, email: "", resolvedName: null, resolvedUserId: null, resolvedEmail: null, loading: false, error: "", saving: false });

  const childrenOf = (parentId: number | null) =>
    positions.filter(p => p.parentId === parentId).sort((a, b) => a.order - b.order);

  function OrgNode({ node, depth }: { node: ApiTeamPosition; depth: number }) {
    const children = childrenOf(node.id);
    const color = LAYER_COLORS[node.layer] ?? "var(--k-teal)";
    const bg = LAYER_BG[node.layer] ?? "var(--k-bg-2)";
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, minWidth: 0 }}>
        <PositionBox
          position={node}
          color={color}
          bg={bg}
          ar={ar}
          isLeader={isLeader}
          onAssign={() => openAssignModal(node)}
          onUnassign={() => handleUnassign(node.id)}
          onDelete={() => handleDelete(node.id)}
          onEdit={() => openEditModal(node)}
        />
        {children.length > 0 && (
          <>
            <div style={{ width: 2, height: 16, background: "var(--k-divider)" }} />
            {children.length > 1 && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", position: "relative" }}>
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: "50%",
                  right: "50%",
                  height: 1,
                  background: "var(--k-divider)",
                  transform: depth > 0 ? "none" : undefined,
                }} />
                {children.map(c => <OrgNode key={c.id} node={c} depth={depth + 1} />)}
              </div>
            )}
            {children.length === 1 && <OrgNode key={children[0].id} node={children[0]} depth={depth + 1} />}
          </>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "هيكل الفريق" : "Team Structure"}
          </h2>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.84rem", margin: "0.25rem 0 0" }}>
            {ar ? "الهيكل التنظيمي للمبادرة" : "Organizational structure of the initiative"}
          </p>
        </div>
        {isLeader && (
          <button
            onClick={() => setAddForm(f => ({ ...f, open: true }))}
            style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.84rem" }}
          >
            + {ar ? "إضافة منصب" : "Add Position"}
          </button>
        )}
      </div>

      {/* Org Chart Tree */}
      <div style={card}>
        <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--k-fg-faint)", marginBottom: "1.25rem" }}>
          {ar ? "المخطط التنظيمي" : "Org Chart"}
        </div>

        {positions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
            {ar ? "لا توجد مناصب بعد — أضف منصبًا لبناء الهيكل التنظيمي" : "No positions yet — add a position to build the org chart"}
          </div>
        ) : (
          <div style={{ overflowX: "auto", paddingBottom: "0.5rem" }}>
            <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap", minWidth: "fit-content" }}>
              {childrenOf(null).map(root => (
                <OrgNode key={root.id} node={root} depth={0} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* All Members Table */}
      {allAssigned.length > 0 && (
        <div style={card}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)" }}>
              {ar ? "جميع الأعضاء المعيّنين" : "All Assigned Members"} ({allAssigned.length})
            </div>
            <button
              onClick={() => exportCSV(positions, ar)}
              style={{ ...btnBase, padding: "0.4rem 0.9rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.78rem" }}
            >
              ↓ {ar ? "تصدير CSV" : "Export CSV"}
            </button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--k-divider)" }}>
                  {[
                    ar ? "الاسم" : "Name",
                    ar ? "البريد الإلكتروني" : "Email",
                    ar ? "المسمى الوظيفي" : "Position",
                    ar ? "المسار" : "Track",
                    ar ? "الطبقة" : "Layer",
                  ].map((h, i) => (
                    <th key={i} style={{ padding: "0.5rem 0.75rem", textAlign: ar ? "right" : "left", color: "var(--k-fg-faint)", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allAssigned.map(p => (
                  <tr key={p.id} style={{ borderBottom: "1px solid var(--k-divider)" }}>
                    <td style={{ padding: "0.5rem 0.75rem", color: "var(--k-fg)", fontWeight: 600 }}>
                      {p.assignedUserName ?? p.assignedNameOverride ?? "—"}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                      {p.assignedUserEmail ?? "—"}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", color: "var(--k-fg)" }}>
                      {ar ? p.title : (p.titleEn || p.title)}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                      {p.trackKey ?? "—"}
                    </td>
                    <td style={{ padding: "0.5rem 0.75rem" }}>
                      <span style={{
                        padding: "0.15rem 0.6rem",
                        background: LAYER_BG[p.layer] ?? "var(--k-bg-2)",
                        color: LAYER_COLORS[p.layer] ?? "var(--k-fg)",
                        border: `1px solid ${LAYER_COLORS[p.layer] ?? "var(--k-border)"}`,
                        borderRadius: "999px",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                      }}>
                        {ar ? LAYER_LABELS[p.layer]?.ar : LAYER_LABELS[p.layer]?.en}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {modal.open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            background: "var(--k-bg)",
            border: "1px solid var(--k-divider)",
            borderRadius: "1.25rem",
            padding: "1.75rem",
            width: "100%", maxWidth: 440,
            display: "flex", flexDirection: "column", gap: "1rem",
          }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "تعيين عضو" : "Assign Member"}
            </h3>
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.4rem" }}>
                {ar ? "البريد الإلكتروني" : "Email"}
              </label>
              <input
                type="email"
                value={modal.email}
                onChange={e => setModal(m => ({ ...m, email: e.target.value, resolvedName: null, resolvedUserId: null, resolvedEmail: null }))}
                onBlur={handleEmailBlur}
                placeholder={ar ? "أدخل البريد الإلكتروني…" : "Enter email…"}
                style={{
                  width: "100%", padding: "0.6rem 0.9rem",
                  background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                  borderRadius: "0.5rem", color: "var(--k-fg)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem",
                  boxSizing: "border-box",
                }}
              />
            </div>
            {modal.loading && <div style={{ color: "var(--k-fg-muted)", fontSize: "0.84rem" }}>{ar ? "جاري البحث…" : "Looking up…"}</div>}
            {modal.resolvedName && (
              <div style={{ padding: "0.65rem 0.9rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.5rem", color: "var(--k-teal)", fontSize: "0.88rem" }}>
                ✓ {modal.resolvedName} — {modal.resolvedEmail}
              </div>
            )}
            {modal.error && <div style={{ color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{modal.error}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setModal({ open: false, positionId: null, email: "", resolvedName: null, resolvedUserId: null, resolvedEmail: null, loading: false, error: "", saving: false })}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleAssignSave}
                disabled={!modal.resolvedUserId || modal.saving}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: modal.resolvedUserId ? "var(--k-teal)" : "var(--k-bg-3)", border: "none", color: "#fff", fontSize: "0.84rem", opacity: modal.saving ? 0.7 : 1 }}
              >
                {modal.saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "تعيين" : "Assign")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Position Modal */}
      {addForm.open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            background: "var(--k-bg)",
            border: "1px solid var(--k-divider)",
            borderRadius: "1.25rem",
            padding: "1.75rem",
            width: "100%", maxWidth: 480,
            display: "flex", flexDirection: "column", gap: "1rem",
          }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "إضافة منصب جديد" : "Add New Position"}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (عربي)" : "Title (Arabic)"}
                </label>
                <input
                  value={addForm.title}
                  onChange={e => setAddForm(f => ({ ...f, title: e.target.value }))}
                  placeholder={ar ? "مثل: قائد التسويق" : "e.g. قائد التسويق"}
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (إنجليزي)" : "Title (English)"}
                </label>
                <input
                  value={addForm.titleEn}
                  onChange={e => setAddForm(f => ({ ...f, titleEn: e.target.value }))}
                  placeholder="e.g. Marketing Lead"
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المستوى" : "Layer"}
                </label>
                <select
                  value={addForm.layer}
                  onChange={e => setAddForm(f => ({ ...f, layer: Number(e.target.value) }))}
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                >
                  <option value={1}>{ar ? "قيادة (Layer 1)" : "Leadership (Layer 1)"}</option>
                  <option value={2}>{ar ? "قادة (Layer 2)" : "Leads (Layer 2)"}</option>
                  <option value={3}>{ar ? "أعضاء (Layer 3)" : "Members (Layer 3)"}</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المنصب الأب (اختياري)" : "Parent Position (optional)"}
                </label>
                <select
                  value={addForm.parentId ?? ""}
                  onChange={e => setAddForm(f => ({ ...f, parentId: e.target.value ? Number(e.target.value) : null }))}
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                >
                  <option value="">{ar ? "بدون منصب أب" : "No parent"}</option>
                  {positions.map(p => (
                    <option key={p.id} value={p.id}>
                      {ar ? p.title : (p.titleEn || p.title)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {addForm.error && <div style={{ color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{addForm.error}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setAddForm({ open: false, title: "", titleEn: "", layer: 2, parentId: null, saving: false, error: "" })}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleAddPosition}
                disabled={addForm.saving}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.84rem", opacity: addForm.saving ? 0.7 : 1 }}
              >
                {addForm.saving ? (ar ? "جاري الإضافة…" : "Adding…") : (ar ? "إضافة" : "Add")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Position Modal */}
      {editForm.open && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "rgba(0,0,0,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            background: "var(--k-bg)",
            border: "1px solid var(--k-divider)",
            borderRadius: "1.25rem",
            padding: "1.75rem",
            width: "100%", maxWidth: 440,
            display: "flex", flexDirection: "column", gap: "1rem",
          }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "تعديل المنصب" : "Edit Position"}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (عربي)" : "Title (Arabic)"}
                </label>
                <input
                  value={editForm.title}
                  onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (إنجليزي)" : "Title (English)"}
                </label>
                <input
                  value={editForm.titleEn}
                  onChange={e => setEditForm(f => ({ ...f, titleEn: e.target.value }))}
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "مفتاح المسار (اختياري)" : "Track Key (optional)"}
                </label>
                <input
                  value={editForm.trackKey}
                  onChange={e => setEditForm(f => ({ ...f, trackKey: e.target.value }))}
                  placeholder="e.g. marketing, tech, finance"
                  style={{ width: "100%", padding: "0.6rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "0.5rem", color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem", boxSizing: "border-box" }}
                />
              </div>
            </div>
            {editForm.error && <div style={{ color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{editForm.error}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setEditForm({ open: false, positionId: null, title: "", titleEn: "", trackKey: "", saving: false, error: "" })}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleEditSave}
                disabled={editForm.saving}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.84rem", opacity: editForm.saving ? 0.7 : 1 }}
              >
                {editForm.saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


interface PositionBoxProps {
  position: ApiTeamPosition;
  color: string;
  bg: string;
  ar: boolean;
  isLeader: boolean;
  onAssign: () => void;
  onUnassign: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

function PositionBox({ position: p, color, bg, ar, isLeader, onAssign, onUnassign, onDelete, onEdit }: PositionBoxProps) {
  const [hover, setHover] = useState(false);
  const name = p.assignedUserName ?? p.assignedNameOverride;

  return (
    <div
      style={{
        background: bg,
        border: `1.5px solid ${color}`,
        borderRadius: "0.85rem",
        padding: "0.85rem 1.1rem",
        minWidth: 160,
        maxWidth: 220,
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
        position: "relative",
        transition: "box-shadow 0.15s",
        boxShadow: hover ? `0 0 0 2px ${color}33` : "none",
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={{ fontSize: "0.82rem", fontWeight: 700, color, lineHeight: 1.3 }}>
        {ar ? p.title : (p.titleEn || p.title)}
      </div>
      <div style={{ fontSize: "0.78rem", color: name ? "var(--k-fg)" : "var(--k-fg-faint)", fontStyle: name ? "normal" : "italic" }}>
        {name ?? (ar ? "غير معيّن" : "Unassigned")}
      </div>
      {isLeader && (
        <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.25rem", flexWrap: "wrap" }}>
          <button
            onClick={onAssign}
            style={{
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
              padding: "0.2rem 0.55rem",
              background: "var(--k-bg)",
              border: `1px solid ${color}`,
              borderRadius: "999px",
              color,
            }}
          >
            {ar ? "تعيين" : "Assign"}
          </button>
          <button
            onClick={onEdit}
            style={{
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
              padding: "0.2rem 0.55rem",
              background: "var(--k-bg)",
              border: "1px solid var(--k-border)",
              borderRadius: "999px",
              color: "var(--k-fg-muted)",
            }}
          >
            ✎
          </button>
          {name && (
            <button
              onClick={onUnassign}
              style={{
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
                padding: "0.2rem 0.55rem",
                background: "var(--k-bg)",
                border: "1px solid var(--k-border)",
                borderRadius: "999px",
                color: "var(--k-fg-muted)",
              }}
            >
              {ar ? "إلغاء" : "Remove"}
            </button>
          )}
          <button
            onClick={onDelete}
            style={{
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.7rem", fontWeight: 600, cursor: "pointer",
              padding: "0.2rem 0.45rem",
              background: "var(--k-bg)",
              border: "1px solid var(--k-c-orange-border)",
              borderRadius: "999px",
              color: "var(--k-c-orange)",
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

