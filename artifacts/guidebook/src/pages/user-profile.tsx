import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { getUserSession, type UserSession } from "@/pages/sign-in-up";
import { fetchUserById, updateUserSelf, type ApiUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const USER_KEY = "k_user_auth";

const MAJOR_OPTIONS = [
  "هندسة البترول", "هندسة الكيمياء", "هندسة الميكانيكا",
  "هندسة الكهرباء", "علوم الحاسب", "هندسة النظم", "الأعمال والإدارة", "أخرى",
];

const inputStyle: React.CSSProperties = {
  padding: "0.72rem 0.95rem",
  background: "var(--k-bg)",
  border: "1px solid var(--k-border)",
  borderRadius: "0.65rem",
  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  fontSize: "0.92rem",
  color: "var(--k-fg)",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
  direction: "rtl",
};

const labelStyle: React.CSSProperties = {
  fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)", marginBottom: "0.35rem", display: "block",
};

export default function UserProfilePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [session, setSession] = useState<UserSession | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [firstName,      setFirstName]      = useState("");
  const [lastName,       setLastName]       = useState("");
  const [phone,          setPhone]          = useState("");
  const [gender,         setGender]         = useState("");
  const [major,          setMajor]          = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [hoursTerm261,   setHoursTerm261]   = useState("");
  const [hoursTerm262,   setHoursTerm262]   = useState("");
  const [studentId,      setStudentId]      = useState("");
  const [errors,         setErrors]         = useState<Record<string, string>>({});

  useEffect(() => {
    const s = getUserSession();
    setSession(s);
    if (!s?.id) { setLoading(false); return; }
    fetchUserById(s.id)
      .then(u => {
        setUser(u);
        setFirstName(u.firstName);
        setLastName(u.lastName);
        setPhone(u.phone);
        setGender(u.gender ?? "");
        setMajor(u.major ?? "");
        setGraduationYear(u.graduationYear ?? "");
        setHoursTerm261(u.hoursTerm261 ?? "");
        setHoursTerm262(u.hoursTerm262 ?? "");
        setStudentId(u.studentId ?? "");
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = "الاسم الأول مطلوب";
    if (!lastName.trim())  e.lastName  = "الاسم الأخير مطلوب";
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      const saudiLocal = /^05\d{8}$/.test(digits) || /^9665\d{8}$/.test(digits);
      if (!saudiLocal) e.phone = "رقم الجوال يجب أن يبدأ بـ 05 ويتكوّن من 10 أرقام";
    }
    if (studentId && !/^\d{9}$/.test(studentId.trim())) {
      e.studentId = "الرقم الجامعي يجب أن يتكوّن من 9 أرقام فقط";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !session?.id) return;
    setSaving(true);
    try {
      const updated = await updateUserSelf(session.id, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        gender: gender || null,
        major: major || null,
        graduationYear: graduationYear || null,
        hoursTerm261: hoursTerm261 || null,
        hoursTerm262: hoursTerm262 || null,
        studentId: studentId || null,
      });
      setUser(updated);
      const newName = `${updated.firstName} ${updated.lastName}`.trim();
      const newSession = { ...session, name: newName };
      localStorage.setItem(USER_KEY, JSON.stringify(newSession));
      setSession(newSession);
      window.dispatchEvent(new Event("storage"));
      toast({ title: "تم الحفظ", description: "تم تحديث بياناتك بنجاح." });
    } catch {
      toast({ title: "خطأ", description: "فشل حفظ التغييرات. يرجى المحاولة مرة أخرى.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  const fieldGroup = (label: string, key: string, children: React.ReactNode) => (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>{label}</label>
      {children}
      {errors[key] && <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "0.3rem" }}>{errors[key]}</span>}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <div style={{ flex: 1, maxWidth: 620, width: "100%", margin: "0 auto", padding: "2.5rem 1.25rem 5rem", direction: "rtl" }}>

        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <button
            onClick={() => setLocation("/user")}
            style={{ background: "none", border: "none", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", cursor: "pointer", padding: 0, marginBottom: "1rem" }}
          >
            ← لوحة التحكم
          </button>
          <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "var(--k-fg)", margin: 0 }}>
            الملف الشخصي
          </h1>
          <p style={{ fontSize: "0.84rem", color: "var(--k-fg-muted)", margin: "0.3rem 0 0" }}>
            عدّل بياناتك الشخصية وأكاديمية
          </p>
        </div>

        {loading ? (
          <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "3rem" }}>جارٍ التحميل…</div>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

            {/* Name row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              {fieldGroup("الاسم الأول", "firstName",
                <input value={firstName} onChange={e => setFirstName(e.target.value)} style={{ ...inputStyle, borderColor: errors.firstName ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
              {fieldGroup("الاسم الأخير", "lastName",
                <input value={lastName} onChange={e => setLastName(e.target.value)} style={{ ...inputStyle, borderColor: errors.lastName ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
            </div>

            {/* Email (read-only) */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>البريد الإلكتروني</label>
              <input value={session?.email ?? ""} readOnly style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }} />
              <span style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)", marginTop: "0.25rem" }}>لا يمكن تغيير البريد الإلكتروني</span>
            </div>

            {/* Phone */}
            {fieldGroup("رقم الجوال", "phone",
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05xxxxxxxx" style={{ ...inputStyle, borderColor: errors.phone ? "rgba(239,68,68,0.6)" : "var(--k-border)", direction: "ltr", textAlign: "right" }} />
            )}

            {/* Gender */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>الجنس</label>
              <select value={gender} onChange={e => setGender(e.target.value)} style={{ ...inputStyle }}>
                <option value="">اختر</option>
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>

            {/* Student ID */}
            {fieldGroup("الرقم الجامعي", "studentId",
              <input value={studentId} onChange={e => setStudentId(e.target.value)} placeholder="2xxxxxxxx" maxLength={9} style={{ ...inputStyle, direction: "ltr", textAlign: "right", borderColor: errors.studentId ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
            )}

            {/* Major */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>التخصص</label>
              <select value={major} onChange={e => setMajor(e.target.value)} style={{ ...inputStyle }}>
                <option value="">اختر التخصص</option>
                {MAJOR_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            {/* Graduation year */}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>سنة التخرج المتوقعة</label>
              <input value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder="مثال: 2026" style={{ ...inputStyle, direction: "ltr", textAlign: "right" }} />
            </div>

            {/* Hours */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>ساعات الفصل 261</label>
                <input value={hoursTerm261} onChange={e => setHoursTerm261(e.target.value)} placeholder="عدد الساعات" style={{ ...inputStyle, direction: "ltr", textAlign: "right" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>ساعات الفصل 262</label>
                <input value={hoursTerm262} onChange={e => setHoursTerm262(e.target.value)} placeholder="عدد الساعات" style={{ ...inputStyle, direction: "ltr", textAlign: "right" }} />
              </div>
            </div>

            {/* Save */}
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: "0.78rem", background: saving ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
                color: "#fff", border: "none", borderRadius: "0.65rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.97rem", fontWeight: 700,
                cursor: saving ? "default" : "pointer",
                transition: "background 0.18s ease",
                marginTop: "0.5rem",
              }}
            >
              {saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
