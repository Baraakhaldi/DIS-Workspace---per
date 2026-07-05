import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard } from "@/lib/api";
import {
  fetchTeamPositions, createTeamPosition, updateTeamPosition, deleteTeamPosition,
  searchUsers, type ApiTeamPosition, type ApiUserPublic,
} from "@/lib/api";

interface TeamSectionProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

type TeamViewMode = "tree-collapsed" | "tree-expanded" | "by-teams";

const LAYER_LABELS: Record<number, { ar: string; en: string }> = {
  1: { ar: "قيادة", en: "Leadership" },
  2: { ar: "قائد فريق", en: "Team Lead" },
  3: { ar: "عضو", en: "Member" },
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

function exportCSV(positions: ApiTeamPosition[], ar: boolean) {
  const headers = ar
    ? ["الاسم", "البريد الإلكتروني", "المسمى الوظيفي", "الطبقة"]
    : ["Name", "Email", "Position Title", "Layer"];
  const rows = positions
    .filter(p => p.assignedUserName || p.assignedNameOverride)
    .map(p => [
      p.assignedUserName ?? p.assignedNameOverride ?? "",
      p.assignedUserEmail ?? "",
      ar ? p.title : (p.titleEn || p.title),
      ar ? (LAYER_LABELS[p.layer]?.ar ?? String(p.layer)) : (LAYER_LABELS[p.layer]?.en ?? String(p.layer)),
    ]);
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "team_members.csv"; a.click();
  URL.revokeObjectURL(url);
}

// ── Typeahead user search ──────────────────────────────────────────────────
interface UserSearchInputProps {
  ar: boolean;
  resolvedUser: ApiUserPublic | null;
  onSelect: (user: ApiUserPublic) => void;
  onClear: () => void;
  resetKey?: number;
}

function UserSearchInput({ ar, resolvedUser, onSelect, onClear, resetKey }: UserSearchInputProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ApiUserPublic[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset query when resetKey changes (modal re-opened)
  useEffect(() => { setQuery(""); setSuggestions([]); setShowDropdown(false); }, [resetKey]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (q.trim().length < 2) { setSuggestions([]); setShowDropdown(false); setSearching(false); return; }
    setSearching(true);
    timerRef.current = setTimeout(async () => {
      try {
        const results = await searchUsers(q);
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch { /* silent */ }
      finally { setSearching(false); }
    }, 200);
  };

  const selectUser = (u: ApiUserPublic) => {
    onSelect(u);
    setShowDropdown(false);
    setSuggestions([]);
    setQuery("");
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "0.6rem 0.9rem",
    background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
    borderRadius: "0.5rem", color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem",
    boxSizing: "border-box",
  };

  // Selected state — show chip
  if (resolvedUser) {
    const name = [resolvedUser.firstName, resolvedUser.lastName].filter(Boolean).join(" ")
      || [resolvedUser.firstNameEn, resolvedUser.lastNameEn].filter(Boolean).join(" ")
      || resolvedUser.email;
    return (
      <div style={{
        display: "flex", alignItems: "center", gap: "0.65rem",
        padding: "0.55rem 0.9rem",
        background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)",
        borderRadius: "0.5rem",
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--k-teal)" }}>✓ {name}</div>
          <div style={{ fontSize: "0.75rem", color: "var(--k-teal)", opacity: 0.75, marginTop: "0.05rem" }}>{resolvedUser.email}</div>
        </div>
        <button
          onClick={onClear}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-teal)", fontSize: "1rem", padding: "0 0.2rem", lineHeight: 1, flexShrink: 0 }}
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: "relative" }}>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
        onBlur={() => { setTimeout(() => setShowDropdown(false), 200); }}
        placeholder={ar ? "ابحث بالاسم أو البريد الإلكتروني…" : "Search by name or email…"}
        style={inputStyle}
        autoComplete="off"
      />
      {searching && (
        <div style={{ position: "absolute", insetInlineEnd: "0.8rem", top: "50%", transform: "translateY(-50%)", fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>
          ◌
        </div>
      )}
      {showDropdown && suggestions.length > 0 && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
          background: "var(--k-bg)", border: "1px solid var(--k-border)",
          borderRadius: "0.65rem", boxShadow: "0 8px 28px rgba(0,0,0,0.18)",
          zIndex: 400, overflow: "hidden",
        }}>
          {suggestions.map((u, i) => {
            const name = [u.firstName, u.lastName].filter(Boolean).join(" ")
              || [u.firstNameEn, u.lastNameEn].filter(Boolean).join(" ")
              || u.email;
            return (
              <button
                key={u.id}
                onMouseDown={() => selectUser(u)}
                style={{
                  display: "block", width: "100%", textAlign: "start" as const,
                  padding: "0.65rem 0.9rem",
                  background: "none", border: "none", cursor: "pointer",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  borderBottom: i < suggestions.length - 1 ? "1px solid var(--k-divider)" : "none",
                  transition: "background 0.1s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "var(--k-bg-2)")}
                onMouseLeave={e => (e.currentTarget.style.background = "none")}
              >
                <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--k-fg)" }}>{name}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--k-fg-muted)", marginTop: "0.1rem" }}>{u.email}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────
export default function TeamSection({ dashboard, userRole }: TeamSectionProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const isLeader = userRole === "leader";

  const [positions, setPositions] = useState<ApiTeamPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<TeamViewMode>("tree-collapsed");
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());
  const [expandedTeams, setExpandedTeams] = useState<Set<number>>(new Set());

  // Assign modal
  const [assignModal, setAssignModal] = useState({
    open: false, positionId: null as number | null,
    resolvedUser: null as ApiUserPublic | null,
    saving: false, error: "", resetKey: 0,
  });

  // Add modal (combined create + assign)
  const [addModal, setAddModal] = useState({
    open: false, layer: 2 as 1 | 2 | 3,
    parentId: null as number | null,
    title: "", titleEn: "",
    resolvedUser: null as ApiUserPublic | null,
    saving: false, error: "", resetKey: 0,
  });

  const [editModal, setEditModal] = useState({
    open: false, positionId: null as number | null,
    title: "", titleEn: "", saving: false, error: "",
  });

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

  const childrenOf = (parentId: number | null) =>
    positions.filter(p => p.parentId === parentId).sort((a, b) => a.order - b.order);

  const byLayer = (layer: number) =>
    positions.filter(p => p.layer === layer).sort((a, b) => a.order - b.order);

  const toggleNode = (id: number) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleTeam = (id: number) => {
    setExpandedTeams(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const openAssignModal = (p: ApiTeamPosition) =>
    setAssignModal(m => ({ open: true, positionId: p.id, resolvedUser: null, saving: false, error: "", resetKey: m.resetKey + 1 }));

  const openAddModal = (parentPos?: ApiTeamPosition) => {
    const layer = parentPos ? Math.min(3, parentPos.layer + 1) as 1 | 2 | 3 : 1;
    setAddModal(m => ({ open: true, layer, parentId: parentPos?.id ?? null, title: "", titleEn: "", resolvedUser: null, saving: false, error: "", resetKey: m.resetKey + 1 }));
  };

  async function handleAssignSave() {
    if (!assignModal.positionId || !assignModal.resolvedUser) {
      setAssignModal(m => ({ ...m, error: ar ? "يجب اختيار شخص أولاً" : "Please select a person first" }));
      return;
    }
    setAssignModal(m => ({ ...m, saving: true, error: "" }));
    try {
      const u = assignModal.resolvedUser;
      const updated = await updateTeamPosition(dashboard.id, assignModal.positionId, {
        email: u.email,
        assignedUserId: u.id,
        assignedNameOverride: null,
      });
      setPositions(prev => prev.map(p => p.id === assignModal.positionId ? updated : p));
      setAssignModal(m => ({ ...m, open: false }));
    } catch {
      setAssignModal(m => ({ ...m, saving: false, error: ar ? "حدث خطأ أثناء الحفظ" : "Failed to save" }));
    }
  }

  async function handleUnassign(positionId: number) {
    try {
      const updated = await updateTeamPosition(dashboard.id, positionId, { assignedUserId: null, assignedNameOverride: null });
      setPositions(prev => prev.map(p => p.id === positionId ? updated : p));
    } catch { /* silent */ }
  }

  async function handleAddSave() {
    if (!addModal.title.trim()) {
      setAddModal(m => ({ ...m, error: ar ? "المسمى الوظيفي مطلوب" : "Position title is required" }));
      return;
    }
    if (!addModal.resolvedUser) {
      setAddModal(m => ({ ...m, error: ar ? "يجب تحديد الشخص المعيّن" : "Please select the person to assign" }));
      return;
    }
    setAddModal(m => ({ ...m, saving: true, error: "" }));
    try {
      const created = await createTeamPosition(dashboard.id, {
        title: addModal.title,
        titleEn: addModal.titleEn,
        layer: addModal.layer,
        parentId: addModal.parentId ?? undefined,
        order: positions.filter(p => p.layer === addModal.layer).length,
      });
      const u = addModal.resolvedUser;
      const assigned = await updateTeamPosition(dashboard.id, created.id, {
        assignedUserId: u.id,
        email: u.email,
        assignedNameOverride: null,
      });
      setPositions(prev => [...prev, assigned]);
      setAddModal(m => ({ ...m, open: false }));
    } catch {
      setAddModal(m => ({ ...m, saving: false, error: ar ? "حدث خطأ أثناء الإضافة" : "Failed to add" }));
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
    if (!editModal.positionId || !editModal.title.trim()) return;
    setEditModal(m => ({ ...m, saving: true, error: "" }));
    try {
      const updated = await updateTeamPosition(dashboard.id, editModal.positionId, {
        title: editModal.title,
        titleEn: editModal.titleEn,
      });
      setPositions(prev => prev.map(p => p.id === editModal.positionId ? updated : p));
      setEditModal({ open: false, positionId: null, title: "", titleEn: "", saving: false, error: "" });
    } catch {
      setEditModal(m => ({ ...m, saving: false, error: ar ? "حدث خطأ أثناء الحفظ" : "Failed to save" }));
    }
  }

  // ── Shared styles ──
  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
    border: "none",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "0.6rem 0.9rem",
    background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
    borderRadius: "0.5rem", color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.9rem",
    boxSizing: "border-box",
  };

  // ── Tree view row renderer ──
  function renderTreeNode(pos: ApiTeamPosition, depth: number): React.ReactNode {
    const children = childrenOf(pos.id);
    const hasChildren = children.length > 0;
    const isExpanded = viewMode === "tree-expanded" || expandedNodes.has(pos.id);
    const color = LAYER_COLORS[pos.layer] ?? "var(--k-teal)";
    const bg = LAYER_BG[pos.layer] ?? "var(--k-teal-18)";
    const layerLabel = ar ? LAYER_LABELS[pos.layer]?.ar : LAYER_LABELS[pos.layer]?.en;
    const assignedName = pos.assignedUserName ?? pos.assignedNameOverride;

    return (
      <div key={pos.id}>
        <div style={{
          display: "flex", alignItems: "center", gap: "0.6rem",
          padding: "0.65rem 0.9rem",
          paddingInlineStart: `${0.9 + depth * 1.5}rem`,
          background: depth === 0 ? "var(--k-bg-2)" : "var(--k-bg)",
          border: "1px solid var(--k-divider)",
          borderRadius: "0.6rem",
          marginBottom: "0.35rem",
        }}>
          <button
            onClick={() => toggleNode(pos.id)}
            style={{
              ...btnBase,
              width: 22, height: 22,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "none", padding: 0, flexShrink: 0,
              color: "var(--k-fg-faint)", fontSize: "0.6rem",
              visibility: hasChildren ? "visible" : "hidden",
            }}
          >
            {viewMode === "tree-expanded" || isExpanded ? "▼" : "▶"}
          </button>

          <span style={{
            padding: "0.1rem 0.55rem",
            background: bg, color,
            border: `1px solid ${color}`,
            borderRadius: "999px", fontSize: "0.67rem", fontWeight: 700,
            whiteSpace: "nowrap", flexShrink: 0,
          }}>
            {layerLabel}
          </span>

          <span style={{
            fontWeight: 600, fontSize: "0.88rem", color: "var(--k-fg)",
            flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {ar ? pos.title : (pos.titleEn || pos.title)}
          </span>

          {assignedName ? (
            <span style={{ fontSize: "0.82rem", color: "var(--k-teal)", fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0 }}>
              {assignedName}
            </span>
          ) : (
            <span style={{ fontSize: "0.77rem", color: "var(--k-fg-faint)", fontStyle: "italic", whiteSpace: "nowrap", flexShrink: 0 }}>
              {ar ? "غير معيّن" : "Unassigned"}
            </span>
          )}

          {isLeader && (
            <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
              <button
                onClick={() => openAssignModal(pos)}
                style={{ ...btnBase, padding: "0.25rem 0.5rem", background: "var(--k-teal-18)", color: "var(--k-teal)", fontSize: "0.75rem", borderRadius: "0.4rem" }}
              >
                {ar ? "تعيين" : "Assign"}
              </button>
              {assignedName && (
                <button
                  onClick={() => handleUnassign(pos.id)}
                  style={{ ...btnBase, padding: "0.25rem 0.45rem", background: "rgba(239,68,68,0.08)", color: "#ef4444", fontSize: "0.75rem", borderRadius: "0.4rem" }}
                >
                  ✕
                </button>
              )}
              {pos.layer < 3 && (
                <button
                  onClick={() => openAddModal(pos)}
                  style={{ ...btnBase, padding: "0.25rem 0.5rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.75rem", borderRadius: "0.4rem" }}
                >
                  +
                </button>
              )}
              <button
                onClick={() => setEditModal({ open: true, positionId: pos.id, title: pos.title, titleEn: pos.titleEn, saving: false, error: "" })}
                style={{ ...btnBase, padding: "0.25rem 0.5rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.75rem", borderRadius: "0.4rem" }}
              >
                ✎
              </button>
              <button
                onClick={() => handleDelete(pos.id)}
                style={{ ...btnBase, padding: "0.25rem 0.45rem", background: "rgba(239,68,68,0.08)", color: "#ef4444", fontSize: "0.75rem", borderRadius: "0.4rem" }}
              >
                🗑
              </button>
            </div>
          )}
        </div>

        {(viewMode === "tree-expanded" || isExpanded) && hasChildren && (
          <div style={{ paddingInlineStart: "1.25rem", marginBottom: "0.25rem" }}>
            {children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  // ── By Teams view ──
  function renderByTeams(): React.ReactNode {
    const layer1 = byLayer(1);
    const layer2 = byLayer(2);

    const TeamCard = ({ id, title, lead, color, bg, members }: { id: number; title: string; lead?: string; color: string; bg: string; members: ApiTeamPosition[] }) => {
      const isOpen = expandedTeams.has(id);
      return (
        <div style={{ border: "1px solid var(--k-divider)", borderRadius: "0.85rem", overflow: "hidden", marginBottom: "0.65rem" }}>
          <div
            onClick={() => toggleTeam(id)}
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", background: bg, cursor: "pointer", userSelect: "none" }}
          >
            <div>
              <div style={{ fontWeight: 700, color, fontSize: "0.95rem" }}>{title}</div>
              {lead && <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>👤 {lead}</div>}
              <div style={{ fontSize: "0.73rem", color: "var(--k-fg-faint)", marginTop: "0.2rem" }}>
                {members.length} {ar ? "عضو" : "member"}{members.length !== 1 && !ar ? "s" : ""}
              </div>
            </div>
            <span style={{ color, fontSize: "0.72rem", fontWeight: 700 }}>{isOpen ? "▲" : "▼"}</span>
          </div>

          {isOpen && (
            <div style={{ padding: "0.75rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.5rem", background: "var(--k-bg)" }}>
              {members.length === 0 ? (
                <div style={{ color: "var(--k-fg-faint)", fontSize: "0.85rem", padding: "0.4rem 0" }}>
                  {ar ? "لا يوجد أعضاء بعد" : "No members yet"}
                </div>
              ) : members.map(m => {
                const name = m.assignedUserName ?? m.assignedNameOverride;
                const initial = name ? name[0].toUpperCase() : "?";
                return (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.55rem 0.75rem", background: "var(--k-bg-2)", borderRadius: "0.55rem", border: "1px solid var(--k-divider)" }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
                      background: LAYER_BG[m.layer] ?? "var(--k-bg-2)",
                      border: `1.5px solid ${LAYER_COLORS[m.layer] ?? "var(--k-border)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.82rem", fontWeight: 700,
                      color: LAYER_COLORS[m.layer] ?? "var(--k-fg-muted)",
                    }}>
                      {initial}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem", color: name ? "var(--k-fg)" : "var(--k-fg-faint)", fontStyle: name ? "normal" : "italic" }}>
                        {name ?? (ar ? "غير معيّن" : "Unassigned")}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "var(--k-fg-muted)", marginTop: "0.1rem" }}>
                        {ar ? m.title : (m.titleEn || m.title)}
                      </div>
                    </div>
                    {isLeader && (
                      <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                        <button
                          onClick={() => openAssignModal(m)}
                          style={{ ...btnBase, padding: "0.2rem 0.55rem", background: "var(--k-teal-18)", color: "var(--k-teal)", fontSize: "0.72rem", borderRadius: "0.4rem" }}
                        >
                          {ar ? "تعيين" : "Assign"}
                        </button>
                        {name && (
                          <button
                            onClick={() => handleUnassign(m.id)}
                            style={{ ...btnBase, padding: "0.2rem 0.45rem", background: "rgba(239,68,68,0.08)", color: "#ef4444", fontSize: "0.72rem", borderRadius: "0.4rem" }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {isLeader && id > 0 && (
                <button
                  onClick={() => {
                    const parentPos = positions.find(p => p.id === id);
                    if (parentPos) openAddModal(parentPos);
                  }}
                  style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "none", border: "1px dashed var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem", borderRadius: "0.5rem", width: "100%", marginTop: "0.25rem" }}
                >
                  + {ar ? "إضافة عضو لهذا الفريق" : "Add member to this team"}
                </button>
              )}
            </div>
          )}
        </div>
      );
    };

    return (
      <div>
        {layer1.length > 0 && (
          <TeamCard
            id={-1}
            title={ar ? "قيادة المبادرة" : "Initiative Leadership"}
            color="var(--k-teal)"
            bg="var(--k-teal-18)"
            members={layer1}
          />
        )}
        {layer2.map(lead => (
          <TeamCard
            key={lead.id}
            id={lead.id}
            title={ar ? lead.title : (lead.titleEn || lead.title)}
            lead={lead.assignedUserName ?? lead.assignedNameOverride ?? undefined}
            color="var(--k-c-blue)"
            bg="var(--k-c-blue-bg)"
            members={childrenOf(lead.id)}
          />
        ))}
        {layer1.length === 0 && layer2.length === 0 && (
          <div style={{ textAlign: "center", padding: "2.5rem", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
            {ar ? "لا توجد فرق بعد — أضف مناصب لبناء الهيكل" : "No teams yet — add positions to build the structure"}
          </div>
        )}
      </div>
    );
  }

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

  const rootPositions = childrenOf(null);
  const allAssigned = positions.filter(p => p.assignedUserName || p.assignedNameOverride);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "هيكل الفريق" : "Team Structure"}
          </h2>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.84rem", margin: "0.25rem 0 0" }}>
            {ar ? `${positions.length} منصب — ${allAssigned.length} معيّن` : `${positions.length} positions — ${allAssigned.length} assigned`}
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          {allAssigned.length > 0 && (
            <button
              onClick={() => exportCSV(positions, ar)}
              style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}
            >
              ↓ {ar ? "تصدير" : "Export"}
            </button>
          )}
          {isLeader && (
            <button
              onClick={() => openAddModal()}
              style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem" }}
            >
              + {ar ? "إضافة عضو" : "Add Member"}
            </button>
          )}
        </div>
      </div>

      {/* View switcher */}
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
        {(["tree-collapsed", "tree-expanded", "by-teams"] as TeamViewMode[]).map(mode => {
          const labels: Record<TeamViewMode, { ar: string; en: string }> = {
            "tree-collapsed": { ar: "≡ شجرة (مطوية)", en: "≡ Tree (Collapsed)" },
            "tree-expanded":  { ar: "⊕ شجرة (موسّعة)", en: "⊕ Tree (Expanded)" },
            "by-teams":       { ar: "⊟ حسب الفرق", en: "⊟ By Teams" },
          };
          const active = viewMode === mode;
          return (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                ...btnBase,
                padding: "0.4rem 1rem",
                background: active ? "var(--k-teal-18)" : "var(--k-bg-2)",
                border: `1px solid ${active ? "var(--k-teal)" : "var(--k-border)"}`,
                color: active ? "var(--k-teal)" : "var(--k-fg-muted)",
                fontSize: "0.8rem",
                borderRadius: "999px",
              }}
            >
              {ar ? labels[mode].ar : labels[mode].en}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1rem", padding: "1.25rem" }}>
        {positions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2.5rem", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
            {ar ? "لا توجد مناصب بعد — اضغط «إضافة عضو» لبناء هيكل الفريق" : "No positions yet — click «Add Member» to build the team structure"}
          </div>
        ) : viewMode === "by-teams" ? (
          renderByTeams()
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {rootPositions.length > 0
              ? rootPositions.map(root => renderTreeNode(root, 0))
              : positions.map(p => renderTreeNode(p, 0))}
          </div>
        )}
      </div>

      {/* ── Assign Modal ── */}
      {assignModal.open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: "1rem" }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "تعيين عضو" : "Assign Member"}
            </h3>
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.5rem" }}>
                {ar ? "ابحث عن الشخص" : "Search for person"}
              </label>
              <UserSearchInput
                ar={ar}
                resolvedUser={assignModal.resolvedUser}
                onSelect={u => setAssignModal(m => ({ ...m, resolvedUser: u, error: "" }))}
                onClear={() => setAssignModal(m => ({ ...m, resolvedUser: null }))}
                resetKey={assignModal.resetKey}
              />
            </div>
            {assignModal.error && <div style={{ color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{assignModal.error}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setAssignModal(m => ({ ...m, open: false }))}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleAssignSave}
                disabled={assignModal.saving}
                style={{ ...btnBase, padding: "0.55rem 1.25rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", opacity: assignModal.saving ? 0.7 : 1 }}
              >
                {assignModal.saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "تعيين" : "Assign")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Member Modal ── */}
      {addModal.open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 500, display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "إضافة عضو للفريق" : "Add Team Member"}
            </h3>

            {/* Layer selector */}
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.5rem" }}>
                {ar ? "نوع الدور" : "Role Type"}
              </label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {([1, 2, 3] as const).map(l => (
                  <button
                    key={l}
                    onClick={() => setAddModal(m => ({ ...m, layer: l, parentId: l === 1 ? null : m.parentId }))}
                    style={{
                      ...btnBase,
                      flex: 1, padding: "0.6rem 0.5rem",
                      background: addModal.layer === l ? LAYER_BG[l] : "var(--k-bg-2)",
                      border: `1.5px solid ${addModal.layer === l ? LAYER_COLORS[l] : "var(--k-border)"}`,
                      color: addModal.layer === l ? LAYER_COLORS[l] : "var(--k-fg-muted)",
                      fontSize: "0.78rem", textAlign: "center" as const,
                    }}
                  >
                    {ar ? LAYER_LABELS[l].ar : LAYER_LABELS[l].en}
                    <div style={{ fontSize: "0.65rem", marginTop: "0.15rem", opacity: 0.7 }}>
                      {l === 1 ? (ar ? "مستوى 1" : "Level 1") : l === 2 ? (ar ? "مستوى 2" : "Level 2") : (ar ? "مستوى 3" : "Level 3")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Parent picker */}
            {addModal.layer > 1 && (
              <div>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.4rem" }}>
                  {ar ? "ينتمي إلى" : "Reports To"}
                </label>
                <select
                  value={addModal.parentId ?? ""}
                  onChange={e => setAddModal(m => ({ ...m, parentId: e.target.value ? Number(e.target.value) : null }))}
                  style={inputStyle}
                >
                  <option value="">{ar ? "اختر المنصب الأعلى…" : "Select parent position…"}</option>
                  {byLayer(addModal.layer - 1).map(p => (
                    <option key={p.id} value={p.id}>
                      {ar ? p.title : (p.titleEn || p.title)}
                      {(p.assignedUserName ?? p.assignedNameOverride) ? ` (${p.assignedUserName ?? p.assignedNameOverride})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Title fields */}
            <div style={{ display: "flex", gap: "0.65rem" }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى الوظيفي (عربي)" : "Title (Arabic)"}
                </label>
                <input
                  value={addModal.title}
                  onChange={e => setAddModal(m => ({ ...m, title: e.target.value }))}
                  placeholder={ar ? "مثل: قائد التسويق" : "e.g. قائد التسويق"}
                  style={inputStyle}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى الوظيفي (إنجليزي)" : "Title (English)"}
                </label>
                <input
                  value={addModal.titleEn}
                  onChange={e => setAddModal(m => ({ ...m, titleEn: e.target.value }))}
                  placeholder="e.g. Marketing Lead"
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Person search — required */}
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.5rem" }}>
                {ar ? "الشخص المعيّن" : "Assign To"}
                <span style={{ color: "#ef4444", marginInlineStart: "0.2rem" }}>*</span>
              </label>
              <UserSearchInput
                ar={ar}
                resolvedUser={addModal.resolvedUser}
                onSelect={u => setAddModal(m => ({ ...m, resolvedUser: u, error: "" }))}
                onClear={() => setAddModal(m => ({ ...m, resolvedUser: null }))}
                resetKey={addModal.resetKey}
              />
            </div>

            {addModal.error && (
              <div style={{ padding: "0.55rem 0.8rem", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "0.45rem", color: "#ef4444", fontSize: "0.84rem" }}>
                {addModal.error}
              </div>
            )}

            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setAddModal(m => ({ ...m, open: false }))}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleAddSave}
                disabled={addModal.saving}
                style={{ ...btnBase, padding: "0.55rem 1.25rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", opacity: addModal.saving ? 0.7 : 1 }}
              >
                {addModal.saving ? (ar ? "جاري الإضافة…" : "Adding…") : (ar ? "إضافة" : "Add")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editModal.open && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem", padding: "1.75rem", width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: "1rem" }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
              {ar ? "تعديل المنصب" : "Edit Position"}
            </h3>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (عربي)" : "Title (Arabic)"}
                </label>
                <input value={editModal.title} onChange={e => setEditModal(m => ({ ...m, title: e.target.value }))} style={inputStyle} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-muted)", display: "block", marginBottom: "0.3rem" }}>
                  {ar ? "المسمى (إنجليزي)" : "Title (English)"}
                </label>
                <input value={editModal.titleEn} onChange={e => setEditModal(m => ({ ...m, titleEn: e.target.value }))} style={inputStyle} />
              </div>
            </div>
            {editModal.error && <div style={{ color: "var(--k-c-orange)", fontSize: "0.84rem" }}>{editModal.error}</div>}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                onClick={() => setEditModal({ open: false, positionId: null, title: "", titleEn: "", saving: false, error: "" })}
                style={{ ...btnBase, padding: "0.55rem 1.1rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
              >
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                onClick={handleEditSave}
                disabled={editModal.saving}
                style={{ ...btnBase, padding: "0.55rem 1.25rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", opacity: editModal.saving ? 0.7 : 1 }}
              >
                {editModal.saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
