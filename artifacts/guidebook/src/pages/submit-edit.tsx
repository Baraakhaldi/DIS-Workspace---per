import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { submitInitiative, userUpdateInitiative } from "@/lib/api";
import { getUserSession } from "@/pages/sign-in-up";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";

const EDIT_ID_KEY = "k_submit_edit_id";

export const DRAFT_KEY = "k_submit_draft";

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

const REVIEW_QUESTIONS = [
  { id: "q0",  num: 1,  label: "نوع المبادرة بشكل عام",              section: "التصنيف" },
  { id: "q1",  num: 2,  label: "التقديم لتسجيل",                      section: "التصنيف" },
  { id: "q2",  num: 3,  label: "أصالة المُبادرة",                      section: "التصنيف" },
  { id: "q4",  num: 4,  label: "اسم المُبادرة",                        section: "بيانات المُبادرة" },
  { id: "q8",  num: 5,  label: "عدد فريق العمل - القادة",               section: "بيانات الفريق" },
  { id: "q9",  num: 6,  label: "وصف عن المُبادرة",                      section: "تفاصيل المبادرة" },
  { id: "q10", num: 7,  label: "القضية التي تعالجها المُبادرة",          section: "تفاصيل المبادرة" },
  { id: "q11", num: 8,  label: "البيانات الداعمة",                      section: "تفاصيل المبادرة" },
  { id: "q12", num: 9,  label: "عنصر الابتكار في المُبادرة",             section: "تفاصيل المبادرة" },
  { id: "q13", num: 10, label: "التمايز عن المبادرات السابقة",           section: "تفاصيل المبادرة" },
  { id: "q14", num: 11, label: "أهداف المُبادرة",                        section: "تفاصيل المبادرة" },
  { id: "q15", num: 12, label: "تاريخ إطلاق المُبادرة",                  section: "الجدول الزمني" },
  { id: "q16", num: 13, label: "ملف المُبادرة",                          section: "الملفات المرفقة" },
];

const ANSWER_LABELS: Record<string, string> = {
  q0: "نوع المبادرة", q1: "التقديم لتسجيل", q2: "أصالة المُبادرة",
  q4: "اسم المُبادرة", q8: "عدد فريق العمل",
  q9: "وصف المُبادرة", q10: "القضية التي تعالجها المبادرة",
  q11: "البيانات الداعمة", q12: "عنصر الابتكار",
  q13: "التمايز عن المبادرات السابقة", q14: "أهداف المُبادرة",
  q15: "تاريخ الإطلاق", q16: "ملف المُبادرة",
};

export default function SubmitEditPage() {
  const [, setLocation] = useLocation();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [loaded, setLoaded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const { reload: reloadInitiative } = useUserInitiativeContext();

  useEffect(() => {
    if (!localStorage.getItem("k_user_auth")) {
      setLocation("/sign-in?returnTo=/submit");
      return;
    }
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) { setLocation("/submit"); return; }
      const { answers: saved } = JSON.parse(raw) as { answers: Record<string, string | string[]> };
      setAnswers(saved ?? {});
      const editId = sessionStorage.getItem(EDIT_ID_KEY);
      if (editId) setEditMode(true);
      setLoaded(true);
    } catch {
      setLocation("/submit");
    }
  }, []);

  const handleConfirm = async () => {
    if (confirming) return;
    setConfirming(true);
    setConfirmError(null);
    try {
      const getStr = (id: string) => (answers[id] as string) ?? "";
      const name        = getStr("q4") || "بدون اسم";
      const description = getStr("q9");
      const category    = getStr("q0") || getStr("q1") || "other";
      const teamSize    = getStr("q8") || "غير محدد";
      const budget      = getStr("q10") || "غير محدد";

      const answersJson: Record<string, { label: string; value: string }> = {};
      for (const [k, v] of Object.entries(answers)) {
        answersJson[k] = {
          label: ANSWER_LABELS[k] ?? k,
          value: Array.isArray(v) ? (v as string[]).join(", ") : (v as string),
        };
      }

      const session = getUserSession();

      const editId = sessionStorage.getItem(EDIT_ID_KEY);
      if (editMode && editId) {
        await userUpdateInitiative(Number(editId), {
          name, description, category, teamSize, budget,
          answers: JSON.stringify(answersJson),
        });
        sessionStorage.removeItem(EDIT_ID_KEY);
      } else {
        const userId = session?.id ?? null;
        await submitInitiative({
          userId,
          name, description, category,
          audience: "", budget, teamSize,
          submitterName: session?.name ?? "",
          submitterPhone: "",
          submitterStudentId: "",
          answers: JSON.stringify(answersJson),
        });
      }

      sessionStorage.removeItem(DRAFT_KEY);
      reloadInitiative();
      setDone(true);
    } catch (err) {
      console.error("[submit-edit confirm]", err);
      setConfirmError("حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.");
    } finally {
      setConfirming(false);
    }
  };

  if (done) {
    return (
      <div style={{
        minHeight: "100vh", background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        display: "flex", flexDirection: "column",
      }}>
        <Navbar />
        <div style={{
          flex: 1, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          padding: "3rem 1.5rem", direction: "rtl", textAlign: "center",
          gap: "0",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "var(--k-c-teal-bg)", border: "2px solid var(--k-c-teal-border)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "2rem", marginBottom: "1.5rem",
          }}>✅</div>
          <h2 style={{
            fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700,
            fontSize: "1.75rem", color: "var(--k-fg)", margin: "0 0 1rem",
          }}>{editMode ? "تم تحديث مبادرتك بنجاح" : "تم إرسال مبادرتك بنجاح"}</h2>
          <p style={{
            fontSize: "0.95rem", color: "var(--k-fg-muted)", lineHeight: 1.85,
            margin: "0 0 2.5rem", maxWidth: 540,
          }}>
            {editMode
              ? "تم حفظ تعديلاتك. يمكنك الاطلاع على تفاصيل مبادرتك من صفحة المبادرة."
              : "شكرًا لتقديمك. سيتم مراجعة طلبك من قبل مسؤولي المبادرة، وخلال هذه الفترة يمكنك الاطلاع على كتيب جدير سيساعدك في إدارة المبادرة بإذن الله في حال تم قبولك."}
          </p>
          <button
            onClick={() => setLocation(editMode ? "/user/initiative" : "/guidebook")}
            style={{
              padding: "0.75rem 2.5rem", background: "var(--k-teal)", color: "var(--k-bg)",
              border: "none", borderRadius: "999px",
              fontFamily: "'KFUPM Display', sans-serif",
              fontSize: "1rem", fontWeight: 700, cursor: "pointer",
              letterSpacing: "0.02em",
              boxShadow: "0 4px 20px rgba(26,171,181,0.3)",
            }}
          >
            {editMode ? "عرض المبادرة" : "كتيب جدير"}
          </button>
        </div>
      </div>
    );
  }

  if (!loaded) return null;

  return (
    <div style={{
      minHeight: "100vh", background: "var(--k-bg)",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      display: "flex", flexDirection: "column",
    }}>
      <Navbar />
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", padding: "2.5rem 1.5rem 5rem",
        direction: "rtl",
      }}>
        {/* Header */}
        <div style={{ width: "100%", maxWidth: 760, marginBottom: "2rem", textAlign: "center" }}>
          <span style={{
            display: "inline-block", padding: "0.3rem 1rem",
            background: "var(--k-c-amber-bg)", border: "1px solid var(--k-c-amber-border)",
            borderRadius: "999px", fontSize: "0.74rem", fontWeight: 700,
            color: "var(--k-c-amber)", letterSpacing: "0.06em", marginBottom: "1rem",
          }}>
            مراجعة الطلب — الخطوة الأخيرة
          </span>
          <h1 style={{
            fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700,
            fontSize: "1.75rem", color: "var(--k-fg)", margin: "0 0 0.65rem",
          }}>راجع إجاباتك قبل الإرسال</h1>
          <p style={{ fontSize: "0.9rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.75 }}>
            اقرأ جميع إجاباتك بعناية. يمكنك تعديل أي سؤال ثم العودة هنا للتأكيد النهائي.
          </p>
        </div>

        {/* Answers card */}
        <div style={{
          width: "100%", maxWidth: 760,
          background: "var(--k-bg-card)", border: "1px solid var(--k-border)",
          borderRadius: "1.25rem", overflow: "hidden",
          boxShadow: "0 4px 40px rgba(0,0,0,0.18)",
          marginBottom: "2rem",
        }}>
          <div style={{
            padding: "0.9rem 1.5rem",
            background: "linear-gradient(90deg, rgba(26,171,181,0.12), rgba(26,171,181,0.04))",
            borderBottom: "1px solid var(--k-border)",
            fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em",
            color: "var(--k-teal)", textTransform: "uppercase" as const,
          }}>
            ملخص الطلب — {REVIEW_QUESTIONS.length} سؤال
          </div>

          {REVIEW_QUESTIONS.map((q, idx) => {
            const raw = answers[q.id];
            const val = raw
              ? (Array.isArray(raw) ? (raw as string[]).join("، ") : String(raw))
              : "—";
            const pal = PAL[idx % PAL.length];
            const isEmpty = !raw || (Array.isArray(raw) ? raw.length === 0 : String(raw).trim() === "");
            return (
              <div key={q.id} style={{
                display: "flex", alignItems: "flex-start", gap: "1rem",
                padding: "1rem 1.5rem",
                borderBottom: idx < REVIEW_QUESTIONS.length - 1 ? "1px solid var(--k-divider)" : "none",
                background: isEmpty ? "rgba(239,68,68,0.04)" : "transparent",
              }}>
                <span style={{
                  flexShrink: 0, width: 28, height: 28, borderRadius: "50%",
                  background: isEmpty ? "rgba(239,68,68,0.1)" : pal.bg,
                  border: `1.5px solid ${isEmpty ? "rgba(239,68,68,0.35)" : pal.b}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.72rem", fontWeight: 700,
                  color: isEmpty ? "rgba(239,68,68,0.85)" : pal.c,
                  marginTop: "0.1rem",
                }}>
                  {String(q.num).padStart(2, "0")}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: "0.72rem", fontWeight: 700, marginBottom: "0.25rem",
                    color: isEmpty ? "rgba(239,68,68,0.7)" : "var(--k-fg-faint)",
                  }}>
                    {q.label}{isEmpty ? " — ناقص ⚠" : ""}
                  </div>
                  <div style={{
                    fontSize: "0.9rem",
                    color: isEmpty ? "rgba(239,68,68,0.6)" : "var(--k-fg)",
                    lineHeight: 1.6, wordBreak: "break-word" as const,
                    fontStyle: isEmpty ? "italic" : "normal",
                  }}>
                    {val}
                  </div>
                </div>
                <button
                  onClick={() => setLocation(`/submit?editQ=${idx}`)}
                  style={{
                    flexShrink: 0, padding: "0.3rem 0.75rem",
                    background: "transparent",
                    border: `1px solid ${isEmpty ? "rgba(239,68,68,0.4)" : pal.b}`,
                    borderRadius: "0.45rem",
                    color: isEmpty ? "rgba(239,68,68,0.85)" : pal.c,
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.74rem", fontWeight: 600, cursor: "pointer",
                    transition: "background 0.15s", marginTop: "0.1rem",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = isEmpty ? "rgba(239,68,68,0.08)" : pal.bg; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                >
                  تعديل
                </button>
              </div>
            );
          })}
        </div>

        {/* Error */}
        {confirmError && (
          <div style={{
            width: "100%", maxWidth: 760, marginBottom: "1.25rem",
            padding: "0.75rem 1.25rem", background: "var(--k-c-orange-bg)",
            border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem",
            color: "var(--k-c-orange)", fontSize: "0.88rem", fontWeight: 600,
            direction: "rtl",
          }}>
            ⚠ {confirmError}
          </div>
        )}

        {/* Confirm button */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={handleConfirm}
            disabled={confirming}
            style={{
              padding: "0.85rem 3.5rem", background: "var(--k-teal)", color: "var(--k-bg)",
              border: "none", borderRadius: "999px",
              fontFamily: "'KFUPM Display', sans-serif",
              fontSize: "1.05rem", fontWeight: 700,
              cursor: confirming ? "default" : "pointer",
              opacity: confirming ? 0.7 : 1, transition: "opacity 0.15s, box-shadow 0.15s",
              letterSpacing: "0.02em",
              boxShadow: confirming ? "none" : "0 4px 20px rgba(26,171,181,0.35)",
            }}
          >
            {confirming ? "جارٍ الإرسال…" : "تأكيد طلب الإرسال"}
          </button>
          <button
            onClick={() => setLocation("/submit")}
            style={{
              padding: "0.5rem 1.25rem", background: "transparent",
              border: "1px solid var(--k-border)", borderRadius: "999px",
              color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.84rem", fontWeight: 500, cursor: "pointer",
            }}
          >
            ← العودة للتعديل
          </button>
        </div>
      </div>
    </div>
  );
}
