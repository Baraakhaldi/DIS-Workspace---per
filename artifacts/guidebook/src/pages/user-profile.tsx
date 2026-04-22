import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { getUserSession, resolveAvatarUrl, type UserSession } from "@/pages/sign-in-up";
import { fetchUserById, updateUserSelf, uploadAvatarFile, type ApiUser } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";
import { useIsMobile } from "@/lib/useIsMobile";

const USER_KEY = "k_user_auth";

const MAJOR_OPTIONS: { value: string; ar: string; en: string }[] = [
  { value: "هندسة البترول",      ar: "هندسة البترول",      en: "Petroleum Engineering" },
  { value: "هندسة الكيمياء",     ar: "هندسة الكيمياء",     en: "Chemical Engineering" },
  { value: "هندسة الميكانيكا",   ar: "هندسة الميكانيكا",   en: "Mechanical Engineering" },
  { value: "هندسة الكهرباء",     ar: "هندسة الكهرباء",     en: "Electrical Engineering" },
  { value: "علوم الحاسب",        ar: "علوم الحاسب",        en: "Computer Science" },
  { value: "هندسة النظم",        ar: "هندسة النظم",        en: "Systems Engineering" },
  { value: "الأعمال والإدارة",   ar: "الأعمال والإدارة",   en: "Business Administration" },
  { value: "أخرى",               ar: "أخرى",               en: "Other" },
];

export default function UserProfilePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t, dir, lang } = useLanguage();
  const [session, setSession] = useState<UserSession | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [firstName,      setFirstName]      = useState("");
  const [lastName,       setLastName]       = useState("");
  const [firstNameEn,    setFirstNameEn]    = useState("");
  const [lastNameEn,     setLastNameEn]     = useState("");
  const [phone,          setPhone]          = useState("");
  const [gender,         setGender]         = useState("");
  const [major,          setMajor]          = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [hoursTerm261,   setHoursTerm261]   = useState("");
  const [hoursTerm262,   setHoursTerm262]   = useState("");
  const [studentId,      setStudentId]      = useState("");
  const [errors,         setErrors]         = useState<Record<string, string>>({});
  const [avatarPreview,  setAvatarPreview]  = useState<string | null>(null);
  const [avatarFile,     setAvatarFile]     = useState<File | null>(null);
  const [avatarTypeErr,  setAvatarTypeErr]  = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const isMobile = useIsMobile();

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
    direction: dir,
  };

  const labelStyle: React.CSSProperties = {
    fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)", marginBottom: "0.35rem", display: "block",
  };

  useEffect(() => {
    const s = getUserSession();
    setSession(s);
    if (!s?.id) { setLoading(false); return; }
    fetchUserById(s.id)
      .then(u => {
        setUser(u);
        setFirstName(u.firstName);
        setLastName(u.lastName);
        setFirstNameEn(u.firstNameEn ?? "");
        setLastNameEn(u.lastNameEn ?? "");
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
    const AR_RE = /^[\u0600-\u06FF\s]+$/;
    const EN_RE = /^[A-Za-z\s]+$/;
    if (firstName.trim() && !AR_RE.test(firstName.trim())) e.firstName = t("profile.errFirstNameArOnly");
    if (lastName.trim()  && !AR_RE.test(lastName.trim()))  e.lastName  = t("profile.errLastNameArOnly");
    if (!firstNameEn.trim()) e.firstNameEn = t("profile.errFirstNameEn");
    else if (!EN_RE.test(firstNameEn.trim())) e.firstNameEn = t("profile.errFirstNameEnOnly");
    if (!lastNameEn.trim())  e.lastNameEn  = t("profile.errLastNameEn");
    else if (!EN_RE.test(lastNameEn.trim()))  e.lastNameEn  = t("profile.errLastNameEnOnly");
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      const saudiLocal = /^05\d{8}$/.test(digits) || /^9665\d{8}$/.test(digits);
      if (!saudiLocal) e.phone = dir === "rtl" ? "رقم الجوال يجب أن يبدأ بـ 05 ويتكوّن من 10 أرقام" : "Phone must start with 05 and be 10 digits";
    }
    if (studentId && !/^\d{9}$/.test(studentId.trim())) {
      e.studentId = dir === "rtl" ? "الرقم الجامعي يجب أن يتكوّن من 9 أرقام فقط" : "Student ID must be exactly 9 digits";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "image/png" && file.type !== "image/jpeg") {
      setAvatarTypeErr(dir === "rtl" ? "يُسمح فقط بصور PNG و JPG" : "Only PNG and JPG images are allowed");
      setAvatarFile(null);
      setAvatarPreview(prev => { if (prev) URL.revokeObjectURL(prev); return null; });
      e.target.value = "";
      return;
    }
    setAvatarTypeErr("");
    setAvatarFile(file);
    setAvatarPreview(prev => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !session?.id) return;
    setSaving(true);
    try {
      let newAvatarUrl: string | null | undefined;
      if (avatarFile) {
        setUploadingAvatar(true);
        try {
          newAvatarUrl = await uploadAvatarFile(avatarFile);
        } catch {
          toast({ title: dir === "rtl" ? "فشل رفع الصورة" : "Avatar upload failed", description: "", variant: "destructive" });
          setSaving(false);
          setUploadingAvatar(false);
          return;
        } finally {
          setUploadingAvatar(false);
        }
      }

      const updated = await updateUserSelf(session.id, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        firstNameEn: firstNameEn.trim(),
        lastNameEn: lastNameEn.trim(),
        phone: phone.trim(),
        gender: gender || null,
        major: major || null,
        graduationYear: graduationYear || null,
        hoursTerm261: hoursTerm261 || null,
        hoursTerm262: hoursTerm262 || null,
        studentId: studentId || null,
        ...(newAvatarUrl !== undefined ? { avatarUrl: newAvatarUrl } : {}),
      });
      setUser(updated);
      setAvatarFile(null);
      const newName = `${updated.firstName} ${updated.lastName}`.trim();
      const newSession = {
        ...session,
        name: newName,
        firstName: updated.firstName ?? null,
        lastName: updated.lastName ?? null,
        firstNameEn: updated.firstNameEn ?? null,
        lastNameEn: updated.lastNameEn ?? null,
        avatarUrl: updated.avatarUrl ?? session.avatarUrl ?? null,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(newSession));
      setSession(newSession);
      window.dispatchEvent(new Event("storage"));
      toast({ title: t("profile.success"), description: "" });
    } catch {
      toast({ title: t("profile.error"), description: "", variant: "destructive" });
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
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column", overflowX: "hidden" }}>
      <Navbar />
      <div style={{ flex: 1, maxWidth: 620, width: "100%", margin: "0 auto", padding: "2.5rem 1.25rem 5rem", direction: dir }}>

        <div style={{ marginBottom: "2rem" }}>
          <button
            onClick={() => setLocation("/user")}
            style={{ background: "none", border: "none", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", cursor: "pointer", padding: 0, marginBottom: "1rem" }}
          >
            ← {t("profile.dashboard")}
          </button>
          <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "var(--k-fg)", margin: 0 }}>
            {t("profile.title")}
          </h1>
          <p style={{ fontSize: "0.84rem", color: "var(--k-fg-muted)", margin: "0.3rem 0 0" }}>
            {t("profile.editProfile")}
          </p>
        </div>

        {loading ? (
          <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "3rem" }}>{t("common.loading")}</div>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

            {/* Avatar upload section */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem", paddingBottom: "0.5rem" }}>
              {(() => {
                const currentImgSrc = avatarPreview || resolveAvatarUrl(user?.avatarUrl ?? session?.avatarUrl);
                const initLetter = ((user?.firstNameEn || user?.firstName || session?.email || "?")[0] ?? "?").toUpperCase();
                return (
                  <div style={{ position: "relative", display: "inline-block" }}>
                    {currentImgSrc ? (
                      <img src={currentImgSrc} alt=""
                        style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--k-teal-30)", display: "block" }} />
                    ) : (
                      <div style={{
                        width: 80, height: 80, borderRadius: "50%",
                        background: "var(--k-teal-18)", border: "2px solid var(--k-teal-30)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800,
                        fontSize: "1.8rem", color: "var(--k-teal)",
                      }}>
                        {initLetter}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      style={{
                        position: "absolute", bottom: 0, right: 0,
                        width: 26, height: 26, borderRadius: "50%",
                        background: "var(--k-teal)", border: "2px solid var(--k-bg-2)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", padding: 0,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                );
              })()}
              <input ref={avatarInputRef} type="file" accept="image/png,image/jpeg"
                onChange={handleAvatarChange} style={{ display: "none" }} />
              <span style={{ fontSize: "0.76rem", color: "var(--k-fg-50)" }}>
                {dir === "rtl" ? "PNG أو JPG فقط" : "PNG or JPG only"}
              </span>
              {avatarTypeErr && (
                <span style={{ fontSize: "0.76rem", color: "var(--k-c-orange)" }}>{avatarTypeErr}</span>
              )}
              {avatarFile && !avatarTypeErr && (
                <span style={{ fontSize: "0.76rem", color: "var(--k-teal)" }}>
                  {dir === "rtl" ? "سيتم رفع الصورة عند الحفظ" : "Image will be uploaded when you save"}
                </span>
              )}
            </div>

            {/* Arabic name row */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
              {fieldGroup(t("signUp.firstName"), "firstName",
                <input value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  onBlur={() => {
                    const AR_RE = /^[\u0600-\u06FF\s]+$/;
                    setErrors(prev => {
                      const e = { ...prev };
                      if (firstName.trim() && !AR_RE.test(firstName.trim())) e.firstName = t("profile.errFirstNameArOnly");
                      else delete e.firstName;
                      return e;
                    });
                  }}
                  style={{ ...inputStyle, borderColor: errors.firstName ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
              {fieldGroup(t("signUp.lastName"), "lastName",
                <input value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  onBlur={() => {
                    const AR_RE = /^[\u0600-\u06FF\s]+$/;
                    setErrors(prev => {
                      const e = { ...prev };
                      if (lastName.trim() && !AR_RE.test(lastName.trim())) e.lastName = t("profile.errLastNameArOnly");
                      else delete e.lastName;
                      return e;
                    });
                  }}
                  style={{ ...inputStyle, borderColor: errors.lastName ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
            </div>

            {/* English name row */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
              {fieldGroup(t("profile.firstNameEn"), "firstNameEn",
                <input value={firstNameEn}
                  onChange={e => setFirstNameEn(e.target.value)}
                  onBlur={() => {
                    const EN_RE = /^[A-Za-z\s]+$/;
                    setErrors(prev => {
                      const e = { ...prev };
                      if (!firstNameEn.trim()) e.firstNameEn = t("profile.errFirstNameEn");
                      else if (!EN_RE.test(firstNameEn.trim())) e.firstNameEn = t("profile.errFirstNameEnOnly");
                      else delete e.firstNameEn;
                      return e;
                    });
                  }}
                  placeholder={t("profile.firstNameEnPh")}
                  style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", borderColor: errors.firstNameEn ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
              {fieldGroup(t("profile.lastNameEn"), "lastNameEn",
                <input value={lastNameEn}
                  onChange={e => setLastNameEn(e.target.value)}
                  onBlur={() => {
                    const EN_RE = /^[A-Za-z\s]+$/;
                    setErrors(prev => {
                      const e = { ...prev };
                      if (!lastNameEn.trim()) e.lastNameEn = t("profile.errLastNameEn");
                      else if (!EN_RE.test(lastNameEn.trim())) e.lastNameEn = t("profile.errLastNameEnOnly");
                      else delete e.lastNameEn;
                      return e;
                    });
                  }}
                  placeholder={t("profile.lastNameEnPh")}
                  style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", borderColor: errors.lastNameEn ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>{t("signIn.email")}</label>
              <input value={session?.email ?? ""} readOnly style={{ ...inputStyle, opacity: 0.6, cursor: "not-allowed" }} />
              <span style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)", marginTop: "0.25rem" }}>
                {dir === "rtl" ? "لا يمكن تغيير البريد الإلكتروني" : "Email cannot be changed"}
              </span>
            </div>

            {fieldGroup(t("signUp.phone"), "phone",
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05xxxxxxxx" style={{ ...inputStyle, borderColor: errors.phone ? "rgba(239,68,68,0.6)" : "var(--k-border)", direction: "ltr", textAlign: dir === "rtl" ? "right" : "left" }} />
            )}

            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>{t("signUp.gender")}</label>
              <select value={gender} onChange={e => setGender(e.target.value)} style={{ ...inputStyle }}>
                <option value="">{dir === "rtl" ? "اختر" : "Select"}</option>
                <option value="male">{t("signUp.male")}</option>
                <option value="female">{t("signUp.female")}</option>
              </select>
            </div>

            {fieldGroup(dir === "rtl" ? "الرقم الجامعي" : "Student ID", "studentId",
              <input value={studentId} onChange={e => setStudentId(e.target.value)} placeholder="2xxxxxxxx" maxLength={9} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", borderColor: errors.studentId ? "rgba(239,68,68,0.6)" : "var(--k-border)" }} />
            )}

            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>{t("signUp.major")}</label>
              <select value={major} onChange={e => setMajor(e.target.value)} style={{ ...inputStyle }}>
                <option value="">{t("signup.selectMajor")}</option>
                {MAJOR_OPTIONS.map(m => <option key={m.value} value={m.value}>{lang === "ar" ? m.ar : m.en}</option>)}
              </select>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <label style={labelStyle}>{t("signUp.gradYear")}</label>
              <input value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder={dir === "rtl" ? "مثال: 2026" : "e.g. 2026"} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left" }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.75rem" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>{dir === "rtl" ? "ساعات الفصل 261" : "Term 261 Hours"}</label>
                <input value={hoursTerm261} onChange={e => setHoursTerm261(e.target.value)} placeholder={dir === "rtl" ? "عدد الساعات" : "Hours"} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <label style={labelStyle}>{dir === "rtl" ? "ساعات الفصل 262" : "Term 262 Hours"}</label>
                <input value={hoursTerm262} onChange={e => setHoursTerm262(e.target.value)} placeholder={dir === "rtl" ? "عدد الساعات" : "Hours"} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left" }} />
              </div>
            </div>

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
              {saving ? t("profile.saving") : t("profile.save")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
