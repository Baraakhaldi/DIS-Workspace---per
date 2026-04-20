import React, { useState } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { getUserSession } from "@/pages/sign-in-up";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";
import { DRAFT_KEY } from "@/pages/submit-edit";

const EDIT_ID_KEY = "k_submit_edit_id";

const STATUS_PAL: Record<string, { c: string; bg: string; b: string; label: string }> = {
  "مقترحة":      { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)",   label: "تم التقديم" },
  "قيد الدراسة": { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)",  label: "قيد الدراسة" },
  "مقبولة":      { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)",   label: "مقبولة" },
  "مرفوضة":      { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)", label: "مرفوضة" },
  "مؤجلة":       { c: "var(--k-fg-faint)", bg: "var(--k-bg-2)",        b: "var(--k-divider)",          label: "مؤجلة" },
};

const ANSWER_LABELS: Record<string, string> = {
  q0: "نوع المبادرة", q1: "التقديم لتسجيل", q2: "أصالة المُبادرة",
  q4: "اسم المُبادرة", q8: "عدد فريق العمل",
  q9: "وصف المُبادرة", q10: "القضية التي تعالجها المبادرة",
  q11: "البيانات الداعمة", q12: "عنصر الابتكار",
  q13: "التمايز عن المبادرات السابقة", q14: "أهداف المُبادرة",
  q15: "تاريخ الإطلاق", q16: "ملف المُبادرة",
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
  const { initiative, loading } = useUserInitiativeContext();
  const [showLockedModal, setShowLockedModal] = useState(false);

  const pal = initiative
    ? (STATUS_PAL[initiative.status] ?? { c: "var(--k-fg-muted)", bg: "var(--k-bg-2)", b: "var(--k-divider)", label: initiative.status })
    : null;

  const canEdit = initiative?.status === "مقترحة";

  function handleEditClick() {
    if (!canEdit) {
      setShowLockedModal(true);
      return;
    }
    try {
      const parsed: Record<string, { label: string; value: string }> = initiative?.answers
        ? JSON.parse(initiative.answers)
        : {};
      const draftAnswers: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        draftAnswers[k] = typeof v === "object" ? (v.value ?? "") : String(v);
      }
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers: draftAnswers }));
      sessionStorage.setItem(EDIT_ID_KEY, String(initiative!.id));
    } catch {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers: {} }));
      if (initiative) sessionStorage.setItem(EDIT_ID_KEY, String(initiative.id));
    }
    setLocation("/submit/edit");
  }

  let answers: Record<string, { label: string; value: string }> = {};
  if (initiative?.answers) {
    try { answers = JSON.parse(initiative.answers); } catch {}
  }

  const answerEntries = Object.entries(answers);

  return (
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <div style={{ flex: 1, maxWidth: 760, width: "100%", margin: "0 auto", padding: "2.5rem 1.25rem 5rem", direction: "rtl" }}>

        {/* Back */}
        <button
          onClick={() => setLocation("/user")}
          style={{ background: "none", border: "none", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", cursor: "pointer", padding: 0, marginBottom: "1.5rem" }}
        >
          ← لوحة التحكم
        </button>

        {loading ? (
          <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "4rem" }}>جارٍ التحميل…</div>
        ) : !initiative ? (
          /* Empty state */
          <div style={{
            textAlign: "center", padding: "4rem 2rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "1.25rem",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🚀</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.3rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              لم تقدّم مبادرة بعد
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", margin: "0 0 1.5rem", lineHeight: 1.7 }}>
              لا توجد مبادرة مرتبطة بحسابك. ابدأ الآن بتقديم مبادرتك!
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
              قدّم الآن
            </button>
          </div>
        ) : (
          <>
            {/* Initiative header */}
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
                    {pal.label}
                  </span>
                )}
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", margin: 0 }}>
                تاريخ التقديم: {new Date(initiative.createdAt).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>

            {/* Answers card */}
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
                  color: "var(--k-teal)", textTransform: "uppercase",
                }}>
                  إجابات الطلب — {answerEntries.length} سؤال
                </div>

                {answerEntries.map(([key, item], idx) => {
                  const color = PAL_COLORS[idx % PAL_COLORS.length];
                  const displayLabel = ANSWER_LABELS[key] ?? item.label ?? key;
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
                لا توجد تفاصيل إجابات محفوظة لهذه المبادرة.
              </div>
            )}

            {/* Edit button */}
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
              تعديل التقديم
            </button>
          </>
        )}
      </div>

      {/* Locked modal */}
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
              direction: "rtl", textAlign: "center",
            }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔒</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.2rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              لا يمكن التعديل
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: "0 0 0.75rem" }}>
              انتقل طلبك إلى مرحلة:
            </p>
            <span style={{
              display: "inline-block", padding: "0.3rem 1rem",
              background: pal.bg, border: `1px solid ${pal.b}`,
              borderRadius: "999px", fontSize: "0.82rem", fontWeight: 700, color: pal.c,
              marginBottom: "1rem",
            }}>
              {pal.label}
            </span>
            <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
              لا يمكن تعديل الطلب بعد انتقاله من مرحلة التقديم الأولية.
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
              حسنًا
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
