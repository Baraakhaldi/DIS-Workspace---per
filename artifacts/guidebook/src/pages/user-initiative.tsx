import React, { useState } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";
import { userUpdateInitiative } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

const STATUS_PAL: Record<string, { c: string; bg: string; b: string }> = {
  "مقترحة":      { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { c: "var(--k-fg-faint)", bg: "var(--k-bg-2)",        b: "var(--k-divider)"          },
};

const STATUS_KEYS: Record<string, string> = {
  "مقترحة":      "status.proposed",
  "قيد الدراسة": "status.underReview",
  "مقبولة":      "status.accepted",
  "مرفوضة":      "status.rejected",
  "مؤجلة":       "status.deferred",
};

const ANSWER_LABEL_KEYS: Record<string, string> = {
  q0: "submitEdit.rl.q0", q1: "submitEdit.rl.q1", q2: "submitEdit.rl.q2",
  q4: "submitEdit.rl.q4", q8: "submitEdit.rl.q8",
  q9: "submitEdit.rl.q9", q10: "submitEdit.rl.q10",
  q11: "submitEdit.rl.q11", q12: "submitEdit.rl.q12",
  q13: "submitEdit.rl.q13", q14: "submitEdit.rl.q14",
  q15: "submitEdit.rl.q15", q16: "submitEdit.rl.q16",
};

const PAL_COLORS = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
];

export default function UserInitiativePage() {
  const [, setLocation] = useLocation();
  const { initiative, loading, reload } = useUserInitiativeContext();
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editAnswers, setEditAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { t, dir, lang } = useLanguage();

  const pal = initiative
    ? (STATUS_PAL[initiative.status] ?? { c: "var(--k-fg-muted)", bg: "var(--k-bg-2)", b: "var(--k-divider)" })
    : null;

  const statusLabel = initiative
    ? t(STATUS_KEYS[initiative.status] ?? "status.proposed")
    : null;

  const canEdit = initiative?.status === "مقترحة";

  function parseAnswers(): Record<string, { label: string; value: string }> {
    if (!initiative?.answers) return {};
    try { return JSON.parse(initiative.answers); } catch { return {}; }
  }

  function handleEditClick() {
    if (!canEdit) {
      setShowLockedModal(true);
      return;
    }
    const parsed = parseAnswers();
    const stringMap: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      stringMap[k] = typeof v === "object" ? (v.value ?? "") : String(v);
    }
    setEditAnswers(stringMap);
    setSaveError("");
    setEditMode(true);
  }

  async function handleSave() {
    if (!initiative) return;
    setSaving(true);
    setSaveError("");
    try {
      const parsed = parseAnswers();
      const updated: Record<string, { label: string; value: string }> = {};
      for (const [k, v] of Object.entries(parsed)) {
        updated[k] = {
          label: typeof v === "object" ? (v.label ?? k) : k,
          value: editAnswers[k] ?? (typeof v === "object" ? v.value : String(v)) ?? "",
        };
      }
      await userUpdateInitiative(initiative.id, { answers: JSON.stringify(updated) });
      await reload();
      setEditMode(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch {
      setSaveError(t("userInit.saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  const answers = parseAnswers();
  const answerEntries = Object.entries(answers);

  function formatDateLocale(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
        year: "numeric", month: "long", day: "numeric",
      });
    } catch { return dateStr; }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.65rem 0.9rem",
    background: "var(--k-bg)",
    border: "1px solid var(--k-border)",
    borderRadius: "0.65rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.88rem",
    color: "var(--k-fg)",
    outline: "none",
    resize: "vertical" as const,
    boxSizing: "border-box" as const,
    direction: "rtl",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <Navbar />

      {/* Success banner */}
      {saveSuccess && (
        <div style={{
          position: "fixed", top: "4.5rem", left: "50%", transform: "translateX(-50%)",
          zIndex: 300, padding: "0.75rem 1.5rem",
          background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
          borderRadius: "999px", fontSize: "0.88rem", fontWeight: 600,
          color: "var(--k-c-teal)", boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          display: "flex", alignItems: "center", gap: "0.5rem",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        }}>
          ✓ {t("userInit.saveSuccess")}
        </div>
      )}

      <div style={{ flex: 1, maxWidth: 760, width: "100%", margin: "0 auto", padding: "2.5rem 1.25rem 5rem", direction: dir }}>

        <button
          onClick={() => setLocation("/user")}
          style={{ background: "none", border: "none", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", cursor: "pointer", padding: 0, marginBottom: "1.5rem" }}
        >
          ← {t("userInit.dashboard")}
        </button>

        {loading ? (
          <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "4rem" }}>{t("common.loading")}</div>
        ) : !initiative ? (
          <div style={{
            textAlign: "center", padding: "4rem 2rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "1.25rem",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🚀</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.3rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              {t("userInit.noInit")}
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", margin: "0 0 1.5rem", lineHeight: 1.7 }}>
              {t("user.noInitiative")}
            </p>
            <button
              onClick={() => setLocation("/apply")}
              style={{
                padding: "0.75rem 2rem", background: "var(--k-teal)", color: "#fff",
                border: "none", borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.95rem", fontWeight: 700, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(26,171,181,0.3)",
              }}
            >
              {t("userInit.submitNow")}
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
                  {initiative.name}
                </h1>
                {pal && (
                  <span style={{
                    display: "inline-block", padding: "0.25rem 0.85rem",
                    background: pal.bg, border: `1px solid ${pal.b}`,
                    borderRadius: "999px", fontSize: "0.76rem", fontWeight: 700, color: pal.c,
                  }}>
                    {statusLabel}
                  </span>
                )}
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", margin: 0 }}>
                {lang === "ar" ? "تاريخ التقديم:" : "Submitted:"} {formatDateLocale(initiative.createdAt)}
              </p>
            </div>

            {answerEntries.length > 0 ? (
              <div style={{
                background: "var(--k-bg-card, var(--k-bg-2))", border: "1px solid var(--k-border)",
                borderRadius: "1.25rem", overflow: "hidden", marginBottom: "1.5rem",
                boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
              }}>
                <div style={{
                  padding: "0.85rem 1.5rem",
                  background: "linear-gradient(90deg, rgba(26,171,181,0.12), rgba(26,171,181,0.04))",
                  borderBottom: "1px solid var(--k-border)",
                  fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em",
                  color: "var(--k-teal)", textTransform: "uppercase" as const,
                }}>
                  {t("userInit.answers")} — {answerEntries.length} {lang === "ar" ? "سؤال" : "questions"}
                </div>

                {answerEntries.map(([key, item], idx) => {
                  const color = PAL_COLORS[idx % PAL_COLORS.length];
                  const labelKey = ANSWER_LABEL_KEYS[key];
                  const displayLabel = labelKey ? t(labelKey) : (item.label ?? key);
                  return (
                    <div key={key} style={{
                      display: "flex", alignItems: "flex-start", gap: "1rem",
                      padding: "1rem 1.5rem",
                      borderBottom: idx < answerEntries.length - 1 ? "1px solid var(--k-divider)" : "none",
                    }}>
                      <span style={{
                        flexShrink: 0, width: 28, height: 28, borderRadius: "50%",
                        background: color.bg, border: `1.5px solid ${color.b}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.72rem", fontWeight: 700, color: color.c, marginTop: "0.1rem",
                      }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-faint)", marginBottom: "0.25rem" }}>
                          {displayLabel}
                        </div>
                        <div style={{ fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.6, wordBreak: "break-word" }}>
                          {item.value || "—"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{
                padding: "1.5rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "1rem", marginBottom: "1.5rem", color: "var(--k-fg-faint)", fontSize: "0.88rem",
              }}>
                {lang === "ar" ? "لا توجد تفاصيل إجابات محفوظة لهذه المبادرة." : "No saved answer details for this initiative."}
              </div>
            )}

            <button
              onClick={handleEditClick}
              style={{
                padding: "0.75rem 2rem",
                background: canEdit ? "var(--k-teal)" : "var(--k-bg-2)",
                color: canEdit ? "#fff" : "var(--k-fg-muted)",
                border: canEdit ? "none" : "1px solid var(--k-border)",
                borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.95rem", fontWeight: 700, cursor: "pointer",
                boxShadow: canEdit ? "0 4px 16px rgba(26,171,181,0.3)" : "none",
                transition: "all 150ms",
              }}
            >
              {t("userInit.edit")}
            </button>
          </>
        )}
      </div>

      {/* ── In-page Edit Modal ── */}
      {editMode && initiative && (
        <div
          onClick={() => { if (!saving) setEditMode(false); }}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "1.5rem",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "var(--k-bg)", border: "1px solid var(--k-border)",
              borderRadius: "1.25rem", padding: "0",
              maxWidth: 640, width: "100%",
              maxHeight: "88vh", display: "flex", flexDirection: "column",
              boxShadow: "0 16px 60px rgba(0,0,0,0.4)",
              direction: dir,
            }}
          >
            {/* Header */}
            <div style={{
              padding: "1.25rem 1.5rem",
              borderBottom: "1px solid var(--k-border)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexShrink: 0,
            }}>
              <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
                ✏️ {t("userInit.editMode")}
              </h2>
              <button
                onClick={() => setEditMode(false)}
                disabled={saving}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "1.25rem", padding: "0.2rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {/* Scrollable fields */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {answerEntries.map(([key, item], idx) => {
                const labelKey = ANSWER_LABEL_KEYS[key];
                const displayLabel = labelKey ? t(labelKey) : (item.label ?? key);
                const isShort = ["q8", "q15"].includes(key);
                const isFile = key === "q16";
                if (isFile) return null;
                return (
                  <div key={key}>
                    <label style={{
                      display: "block", fontSize: "0.78rem", fontWeight: 700,
                      color: "var(--k-fg-faint)", marginBottom: "0.4rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    }}>
                      {String(idx + 1).padStart(2, "0")}. {displayLabel}
                    </label>
                    {isShort ? (
                      <input
                        type="text"
                        value={editAnswers[key] ?? ""}
                        onChange={e => setEditAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                        style={{ ...inputStyle, resize: undefined }}
                      />
                    ) : (
                      <textarea
                        rows={3}
                        value={editAnswers[key] ?? ""}
                        onChange={e => setEditAnswers(prev => ({ ...prev, [key]: e.target.value }))}
                        style={inputStyle}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid var(--k-border)",
              flexShrink: 0,
              display: "flex", gap: "0.75rem", justifyContent: "flex-end",
              flexDirection: dir === "rtl" ? "row-reverse" : "row",
            }}>
              {saveError && (
                <span style={{ flex: 1, fontSize: "0.82rem", color: "var(--k-c-orange)", alignSelf: "center", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                  {saveError}
                </span>
              )}
              <button
                onClick={() => setEditMode(false)}
                disabled={saving}
                style={{
                  padding: "0.65rem 1.5rem", background: "none",
                  border: "1px solid var(--k-border)", borderRadius: "999px",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.9rem", color: "var(--k-fg-muted)", cursor: "pointer", fontWeight: 500,
                }}
              >
                {t("userInit.cancel")}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: "0.65rem 1.75rem",
                  background: saving ? "var(--k-teal-18)" : "var(--k-teal)",
                  color: saving ? "var(--k-teal)" : "#fff",
                  border: "none", borderRadius: "999px",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.9rem", fontWeight: 700, cursor: saving ? "wait" : "pointer",
                  transition: "all 150ms",
                }}
              >
                {saving ? "..." : t("userInit.save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Locked Modal (non-editable status) ── */}
      {showLockedModal && initiative && pal && (
        <div
          onClick={() => setShowLockedModal(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "1.5rem",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
              borderRadius: "1.25rem", padding: "2rem", maxWidth: 420, width: "100%",
              direction: dir, textAlign: "center",
            }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔒</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.2rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              {t("user.cannotEdit")}
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: "0 0 0.75rem" }}>
              {lang === "ar" ? "انتقل طلبك إلى مرحلة:" : "Your request has moved to:"}
            </p>
            <span style={{
              display: "inline-block", padding: "0.3rem 1rem",
              background: pal.bg, border: `1px solid ${pal.b}`,
              borderRadius: "999px", fontSize: "0.82rem", fontWeight: 700, color: pal.c,
              marginBottom: "1rem",
            }}>
              {statusLabel}
            </span>
            <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
              {t("user.cannotEditDesc")}
            </p>
            <button
              onClick={() => setShowLockedModal(false)}
              style={{
                padding: "0.6rem 1.75rem", background: "var(--k-teal)", color: "#fff",
                border: "none", borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 700, cursor: "pointer",
              }}
            >
              {t("user.ok")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
