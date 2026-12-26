import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { registerUser, checkEmail, checkPhone, checkStudentId, loginUser, uploadAvatarFile, updateUserSelf } from "@/lib/api";
import { type UserSession, dispatchAuthChange } from "@/pages/sign-in-up";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n";

const USER_KEY = "k_user_auth";

type Category = "petroleum" | "partner" | "visitor" | null;

const HOURS_OPTIONS = [
  "0", "3", "6", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21",
];

const HOURS_262_OPTIONS = [...HOURS_OPTIONS, "خريج"];

const MAJORS = [
  { ar: "هندسة بترولية",   en: "Petroleum Engineering",     abbr: "PE"   },
  { ar: "هندسة كيميائية",  en: "Chemical Engineering",      abbr: "ChE"  },
  { ar: "هندسة ميكانيكية", en: "Mechanical Engineering",    abbr: "ME"   },
  { ar: "هندسة كهربائية",  en: "Electrical Engineering",    abbr: "EE"   },
  { ar: "هندسة مدنية",     en: "Civil Engineering",         abbr: "CE"   },
  { ar: "هندسة معمارية",   en: "Architectural Engineering", abbr: "AE"   },
  { ar: "علوم حاسب",       en: "Computer Science",          abbr: "CS"   },
  { ar: "نظم معلومات",     en: "Information Systems",       abbr: "IS"   },
  { ar: "رياضيات",         en: "Mathematics",               abbr: "Math" },
  { ar: "فيزياء",          en: "Physics",                   abbr: "Phys" },
  { ar: "كيمياء",          en: "Chemistry",                 abbr: "Chem" },
  { ar: "إدارة أعمال",     en: "Business Administration",   abbr: "BA"   },
  { ar: "اقتصاد",          en: "Economics",                 abbr: "Econ" },
  { ar: "أخرى",            en: "Other",                     abbr: ""     },
];

function getGradYears(): number[] {
  const current = new Date().getFullYear();
  return Array.from({ length: 7 }, (_, i) => current + i);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
}

export default function SignUpPage() {
  const { toast } = useToast();
  const { isDark } = useTheme();
  const { t, lang, dir } = useLanguage();
  const [, setLocation] = useLocation();
  const returnTo = (() => {
    try {
      const u = new URL(window.location.href);
      return u.searchParams.get("returnTo") || "/apply";
    } catch { return "/apply"; }
  })();

  const [step, setStep]           = useState<1 | 2 | 3>(2);
  const [category, setCategory]   = useState<Category>("petroleum");
  const [showPopup, setShowPopup] = useState(false);

  const [firstName, setFirstName]       = useState("");
  const [lastName, setLastName]         = useState("");
  const [firstNameEn, setFirstNameEn]   = useState("");
  const [lastNameEn, setLastNameEn]     = useState("");
  const [firstNameErr, setFirstNameErr]     = useState("");
  const [lastNameErr, setLastNameErr]       = useState("");
  const [firstNameEnErr, setFirstNameEnErr] = useState("");
  const [lastNameEnErr, setLastNameEnErr]   = useState("");
  const [email, setEmail]         = useState("");
  const [phone, setPhone]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirm, setConfirm]     = useState("");
  const [showPw, setShowPw]       = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [gender, setGender]       = useState<"male" | "female" | "">("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarTypeError, setAvatarTypeError] = useState("");
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [emailError, setEmailError]   = useState("");
  const [phoneError, setPhoneError]   = useState("");
  const [sidError, setSidError]       = useState("");
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [checkingPhone, setCheckingPhone] = useState(false);
  const [checkingSid, setCheckingSid]     = useState(false);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "image/png" && file.type !== "image/jpeg") {
      setAvatarTypeError(t("signup.errAvatarType"));
      e.target.value = "";
      return;
    }
    setAvatarTypeError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  const [studentId, setStudentId] = useState("");
  const [gradYear, setGradYear]   = useState("");
  const [major, setMajor]         = useState("");
  const [hours261, setHours261]   = useState("");
  const [hours262, setHours262]   = useState("");

  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEmailBlur() {
    if (!isValidEmail(email)) return;
    if (!email.toLowerCase().endsWith("@kfupm.edu.sa")) {
      setEmailError(t("signup.errEmailDomain"));
      return;
    }
    setCheckingEmail(true);
    try {
      const res = await checkEmail(email);
      if (res.exists) {
        setEmailError(t("signup.errEmailUsed"));
      } else {
        setEmailError("");
      }
    } catch {
      setEmailError("");
    } finally {
      setCheckingEmail(false);
    }
  }

  async function handlePhoneBlur() {
    if (!/^\d{9}$/.test(phone.trim())) return;
    setCheckingPhone(true);
    try {
      const res = await checkPhone(`+966${phone.trim()}`);
      if (res.exists) {
        setPhoneError(t("signup.errPhoneUsed"));
      } else {
        setPhoneError("");
      }
    } catch {
      setPhoneError("");
    } finally {
      setCheckingPhone(false);
    }
  }

  async function handleStudentIdBlur() {
    if (!/^\d{9}$/.test(studentId.trim())) return;
    setCheckingSid(true);
    try {
      const res = await checkStudentId(studentId.trim());
      if (res.exists) {
        setSidError("exists");
      } else {
        setSidError("");
      }
    } catch {
      setSidError("");
    } finally {
      setCheckingSid(false);
    }
  }

  function handleCategorySelect(cat: Category) {
    if (cat === "partner") { setShowPopup(true); return; }
    setCategory(cat);
    setStep(2);
  }

  async function handlePersonalNext(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const AR_RE = /^[\u0600-\u06FF\s]+$/;
    const EN_RE = /^[A-Za-z\s]+$/;
    let nameOk = true;
    if (firstName.trim() && !AR_RE.test(firstName.trim())) { setFirstNameErr(t("signup.errFirstNameArOnly")); nameOk = false; } else { setFirstNameErr(""); }
    if (lastName.trim()  && !AR_RE.test(lastName.trim()))  { setLastNameErr(t("signup.errLastNameArOnly")); nameOk = false; }  else { setLastNameErr(""); }
    if (!firstNameEn.trim()) { setFirstNameEnErr(t("signup.errFirstNameEn")); nameOk = false; } else if (!EN_RE.test(firstNameEn.trim())) { setFirstNameEnErr(t("signup.errFirstNameEnOnly")); nameOk = false; } else { setFirstNameEnErr(""); }
    if (!lastNameEn.trim())  { setLastNameEnErr(t("signup.errLastNameEn")); nameOk = false; }  else if (!EN_RE.test(lastNameEn.trim()))  { setLastNameEnErr(t("signup.errLastNameEnOnly")); nameOk = false; }  else { setLastNameEnErr(""); }
    if (!nameOk) return;
    if (!gender)           { setError(t("signup.errGender")); return; }
    if (!isValidEmail(email)) { setError(t("signup.errEmail")); return; }
    if (!email.toLowerCase().endsWith("@kfupm.edu.sa")) { setError(t("signup.errEmailDomain")); return; }

    let resolvedEmailError = emailError;
    if (!resolvedEmailError && !checkingEmail) {
      try {
        const res = await checkEmail(email);
        if (res.exists) {
          resolvedEmailError = t("signup.errEmailUsed");
          setEmailError(resolvedEmailError);
        }
      } catch { /* ignore */ }
    }
    if (resolvedEmailError) { setError(resolvedEmailError); return; }

    if (!phone.trim()) {
      setError(t("signup.errPhoneRequired")); return;
    }
    if (!/^\d{9}$/.test(phone.trim())) {
      setError(t("signup.errPhone9")); return;
    }

    let resolvedPhoneError = phoneError;
    if (!resolvedPhoneError && !checkingPhone) {
      try {
        const res = await checkPhone(`+966${phone.trim()}`);
        if (res.exists) {
          resolvedPhoneError = t("signup.errPhoneUsed");
          setPhoneError(resolvedPhoneError);
        }
      } catch { /* ignore */ }
    }
    if (resolvedPhoneError) { setError(resolvedPhoneError); return; }

    if (password.length < 6) { setError(t("signup.errPassword6")); return; }
    if (password !== confirm) { setError(t("signup.errPasswordMatch")); return; }

    if (category === "petroleum") {
      setStep(3);
    } else {
      await doSubmit();
    }
  }

  async function handleFinalSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    if (category === "petroleum") {
      if (!studentId.trim())          { setError(t("signup.errSidRequired")); return; }
      if (!/^\d{9}$/.test(studentId.trim())) { setError(t("signup.errSid9")); return; }

      let resolvedSidError = sidError;
      if (resolvedSidError !== "exists" && !checkingSid) {
        try {
          const res = await checkStudentId(studentId.trim());
          if (res.exists) {
            resolvedSidError = "exists";
            setSidError("exists");
          }
        } catch { /* ignore */ }
      }
      if (resolvedSidError === "exists") { setError(t("signup.errSidUsed")); return; }

      if (!gradYear)                  { setError(t("signup.errGradYear")); return; }
      if (!major)                     { setError(t("signup.errMajor")); return; }
      if (!hours261)                  { setError(t("signup.errHours261")); return; }
      if (!hours262)                  { setError(t("signup.errHours262")); return; }
    }
    await doSubmit();
  }

  async function doSubmit() {
    setLoading(true);
    setError("");
    try {
      const categoryRoleMap: Record<string, string> = {
        petroleum: "بتروي",
        visitor: "زائر",
      };
      const user = await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        firstNameEn: firstNameEn.trim(),
        lastNameEn: lastNameEn.trim(),
        email,
        phone: `+966${phone.trim()}`,
        password,
        role: category ? (categoryRoleMap[category] ?? category) : undefined,
        gender: gender || undefined,
        studentId: studentId.trim() || undefined,
        graduationYear: gradYear || undefined,
        major: major || undefined,
        hoursTerm261: hours261 || undefined,
        hoursTerm262: hours262 || undefined,
      });
      let token = "";
      let loginAvatarUrl: string | null = null;
      try {
        const auth = await loginUser(email, password);
        token = auth.token ?? "";
        loginAvatarUrl = auth.avatarUrl ?? null;
      } catch {
      }
      const session: UserSession = {
        id: user.id,
        name: `${firstName.trim()} ${lastName.trim()}`.trim(),
        email,
        position: user.position ?? null,
        token,
        firstName: firstName.trim() || null,
        lastName: lastName.trim() || null,
        firstNameEn: firstNameEn.trim() || null,
        lastNameEn: lastNameEn.trim() || null,
        avatarUrl: loginAvatarUrl ?? user.avatarUrl ?? null,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(session));
      // Uploading needs a login, so the picture is added once the account exists.
      // If it fails the account still stands; it can be added from the profile page.
      if (avatarFile && token) {
        try {
          const avatarUrl = await uploadAvatarFile(avatarFile);
          await updateUserSelf(user.id, { avatarUrl });
          localStorage.setItem(USER_KEY, JSON.stringify({ ...session, avatarUrl }));
        } catch {
          toast({ title: t("signup.errAvatarUpload"), description: "", variant: "destructive" });
        }
      }
      dispatchAuthChange();
      setLocation(returnTo);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "email_exists") {
        setEmailError(t("signup.errEmailUsed"));
        setStep(2);
        setError(t("signup.errEmailUsed"));
      } else if (msg === "phone_exists") {
        setPhoneError(t("signup.errPhoneUsed"));
        setStep(2);
        setError(t("signup.errPhoneUsed"));
      } else if (msg === "student_id_exists") {
        setSidError("exists");
        setError(t("signup.errSidUsed"));
      } else {
        setError(t("signup.errNetwork"));
      }
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    padding: "0.72rem 0.95rem",
    background: "var(--k-bg)",
    border: "1px solid var(--k-border)",
    borderRadius: "0.65rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.92rem",
    color: "var(--k-fg)",
    outline: "none",
    direction: dir,
    width: "100%",
    boxSizing: "border-box" as const,
  };

  const selectStyle: React.CSSProperties = {
    ...inputStyle,
    cursor: "pointer",
    appearance: "none" as const,
    WebkitAppearance: "none" as const,
  };

  const eyeColor = isDark ? "#ffffff" : "#1a1a1a";

  function EyeToggle({ show, onToggle }: { show: boolean; onToggle: () => void }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        style={{
          position: "absolute",
          left: "0.75rem",
          top: "50%",
          transform: "translateY(-50%)",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          display: "flex",
          alignItems: "center",
          color: eyeColor,
        }}
      >
        {show ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
          </svg>
        )}
      </button>
    );
  }

  return (
    <div
      dir={dir}
      style={{
        minHeight: "100vh",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(1rem, 5vw, 2rem)",
        position: "relative",
      }}
    >
      {/* Popup: partner/sponsor not available */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(6px)",
              zIndex: 200,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1.5rem",
            }}
            onClick={() => setShowPopup(false)}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: "var(--k-bg-2)",
                border: "1px solid var(--k-divider)",
                borderRadius: "1.25rem",
                padding: "2.5rem",
                maxWidth: 400,
                width: "100%",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "1.25rem",
              }}
            >
              <div style={{
                width: 52, height: 52,
                borderRadius: "50%",
                background: "var(--k-c-amber-bg)",
                border: "1px solid var(--k-c-amber-border)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M12 9v4M12 17h.01" stroke="var(--k-c-amber)" strokeWidth="2" strokeLinecap="round"/>
                  <circle cx="12" cy="12" r="9" stroke="var(--k-c-amber)" strokeWidth="1.6"/>
                </svg>
              </div>
              <div>
                <h2 style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "1.2rem", fontWeight: 800,
                  color: "var(--k-fg)", margin: "0 0 0.5rem",
                }}>
                  {t("signup.partnerUnavailTitle")}
                </h2>
                <p style={{ fontSize: "0.88rem", color: "var(--k-fg-60)", margin: 0 }}>
                  {t("signup.partnerUnavailDesc")}
                </p>
              </div>
              <button
                onClick={() => setShowPopup(false)}
                style={{
                  padding: "0.65rem 2rem",
                  background: "var(--k-teal)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "0.65rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.92rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t("signup.ok")}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div style={{ width: "100%", maxWidth: 460 }}>
        {/* Step indicators */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "2rem",
        }}>
          {([2, 3] as number[]).map((s) => (
            <div key={s} style={{
              width: s === step ? 28 : 8,
              height: 8,
              borderRadius: "999px",
              background: s === step ? "var(--k-teal)" : s < step ? "var(--k-teal-30)" : "var(--k-border)",
              transition: "all 0.3s ease",
            }} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ── Step 1: Category ── */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                background: "var(--k-bg-2)",
                border: "1px solid var(--k-divider)",
                borderRadius: "1.5rem",
                padding: "2.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "2rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  background: "var(--k-teal-10)",
                  border: "1px solid rgba(26,171,181,0.25)",
                  borderRadius: "2rem",
                  padding: "0.3rem 0.9rem",
                  marginBottom: "1rem",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                  <span style={{ fontSize: "0.78rem", color: "var(--k-teal)", fontWeight: 600 }}>{t("signup.step1of3")}</span>
                </div>
                <h1 style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "1.7rem", fontWeight: 800,
                  color: "var(--k-fg)", margin: "0 0 0.5rem",
                }}>
                  {t("signup.whichCategory")}
                </h1>
                <p style={{ fontSize: "0.88rem", color: "var(--k-fg-60)", margin: 0 }}>
                  {t("signup.categoryDesc")}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                {[
                  {
                    key: "petroleum" as Category,
                    label: t("signup.catPetrolLabel"),
                    desc: t("signup.catPetrolDesc"),
                    color: "var(--k-c-teal)",
                    bg: "var(--k-c-teal-bg)",
                    border: "var(--k-c-teal-border)",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="var(--k-c-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ),
                  },
                  {
                    key: "partner" as Category,
                    label: t("signup.catPartnerLabel"),
                    desc: t("signup.catPartnerDesc"),
                    color: "var(--k-c-purple)",
                    bg: "var(--k-c-purple-bg)",
                    border: "var(--k-c-purple-border)",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="var(--k-c-purple)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ),
                  },
                  {
                    key: "visitor" as Category,
                    label: t("signup.catVisitorLabel"),
                    desc: t("signup.catVisitorDesc"),
                    color: "var(--k-c-blue)",
                    bg: "var(--k-c-blue-bg)",
                    border: "var(--k-c-blue-border)",
                    icon: (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="var(--k-c-blue)" strokeWidth="1.8"/>
                        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" stroke="var(--k-c-blue)" strokeWidth="1.8" strokeLinecap="round"/>
                      </svg>
                    ),
                  },
                ].map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => handleCategorySelect(opt.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "1.1rem 1.25rem",
                      background: "var(--k-bg)",
                      border: "1px solid var(--k-border)",
                      borderRadius: "1rem",
                      cursor: "pointer",
                      textAlign: dir === "rtl" ? "right" : "left",
                      direction: dir,
                      transition: "all 0.18s ease",
                      width: "100%",
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.background = opt.bg;
                      (e.currentTarget as HTMLElement).style.borderColor = opt.border;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background = "var(--k-bg)";
                      (e.currentTarget as HTMLElement).style.borderColor = "var(--k-border)";
                    }}
                  >
                    <div style={{
                      width: 42, height: 42,
                      borderRadius: "0.65rem",
                      background: opt.bg,
                      border: `1px solid ${opt.border}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      {opt.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontFamily: "'KFUPM Display', sans-serif",
                        fontWeight: 800,
                        fontSize: "1rem",
                        color: "var(--k-fg)",
                        marginBottom: "0.15rem",
                      }}>
                        {opt.label}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--k-fg-60)" }}>
                        {opt.desc}
                      </div>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--k-fg-40)", flexShrink: 0, transform: "rotate(180deg)" }}>
                      <path d="M6 4l-4 4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                ))}
              </div>

              <p style={{ textAlign: "center", fontSize: "0.88rem", color: "var(--k-fg-60)", margin: 0 }}>
                {t("signup.haveAccount")}{" "}
                <button
                  onClick={() => setLocation("/sign-in")}
                  style={{
                    background: "none", border: "none",
                    color: "var(--k-teal)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.88rem", fontWeight: 700,
                    cursor: "pointer", padding: 0,
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                  }}
                >
                  {t("signup.signIn")}
                </button>
              </p>
            </motion.div>
          )}

          {/* ── Step 2: Personal info ── */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                background: "var(--k-bg-2)",
                border: "1px solid var(--k-divider)",
                borderRadius: "1.35rem",
                padding: "2.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "1.6rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  background: "var(--k-teal-10)",
                  border: "1px solid rgba(26,171,181,0.25)",
                  borderRadius: "2rem",
                  padding: "0.3rem 0.9rem",
                  marginBottom: "1rem",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                  <span style={{ fontSize: "0.78rem", color: "var(--k-teal)", fontWeight: 600 }}>
                    {t("signup.step1of2")}
                  </span>
                </div>
                <h1 style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "1.4rem", fontWeight: 800,
                  color: "var(--k-fg)", margin: "0 0 0.3rem",
                }}>
                  {t("signup.personalTitle")}
                </h1>
                <p style={{ fontSize: "0.84rem", color: "var(--k-fg-60)", margin: 0 }}>
                  {t("signup.asStudent")}
                </p>
              </div>

              <form onSubmit={handlePersonalNext} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                {/* Avatar upload */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem" }}>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    style={{
                      width: 80, height: 80,
                      borderRadius: "50%",
                      border: "2px dashed var(--k-border)",
                      background: "var(--k-bg)",
                      cursor: "pointer",
                      overflow: "hidden",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                      padding: 0,
                      transition: "border-color 0.18s ease",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "var(--k-teal)")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "var(--k-border)")}
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="صورة الملف الشخصي"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="8" r="3.5" stroke="var(--k-fg-40)" strokeWidth="1.6"/>
                        <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="var(--k-fg-40)" strokeWidth="1.6" strokeLinecap="round"/>
                        <circle cx="18" cy="18" r="4" fill="var(--k-bg)" stroke="var(--k-teal)" strokeWidth="1.4"/>
                        <path d="M18 16v4M16 18h4" stroke="var(--k-teal)" strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                    )}
                  </button>
                  <input ref={avatarInputRef} type="file" accept="image/png,image/jpeg"
                    onChange={handleAvatarChange} style={{ display: "none" }} />
                  <span style={{ fontSize: "0.76rem", color: "var(--k-fg-50)" }}>
                    {avatarPreview ? t("signup.changePhoto") : t("signup.addPhoto")}
                  </span>
                  {avatarTypeError && (
                    <span style={{ fontSize: "0.76rem", color: "var(--k-c-orange)", textAlign: "center" }}>
                      {avatarTypeError}
                    </span>
                  )}
                </div>

                {/* Name — Arabic row */}
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <Field label={t("signup.firstName")} style={{ flex: 1 }}>
                      <input type="text" value={firstName}
                        onChange={e => { setFirstName(e.target.value); setFirstNameErr(""); }}
                        onBlur={() => {
                          const AR_RE = /^[\u0600-\u06FF\s]+$/;
                          if (firstName.trim() && !AR_RE.test(firstName.trim())) setFirstNameErr(t("signup.errFirstNameArOnly"));
                          else setFirstNameErr("");
                        }}
                        placeholder={t("signup.firstNamePh")} style={{ ...inputStyle, borderColor: firstNameErr ? "rgba(239,68,68,0.6)" : undefined }} />
                    </Field>
                    {firstNameErr && <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "-0.2rem" }}>{firstNameErr}</span>}
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <Field label={t("signup.lastName")} style={{ flex: 1 }}>
                      <input type="text" value={lastName}
                        onChange={e => { setLastName(e.target.value); setLastNameErr(""); }}
                        onBlur={() => {
                          const AR_RE = /^[\u0600-\u06FF\s]+$/;
                          if (lastName.trim() && !AR_RE.test(lastName.trim())) setLastNameErr(t("signup.errLastNameArOnly"));
                          else setLastNameErr("");
                        }}
                        placeholder={t("signup.lastNamePh")} style={{ ...inputStyle, borderColor: lastNameErr ? "rgba(239,68,68,0.6)" : undefined }} />
                    </Field>
                    {lastNameErr && <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "-0.2rem" }}>{lastNameErr}</span>}
                  </div>
                </div>

                {/* Name — English row */}
                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <Field label={t("signup.firstNameEn")} style={{ flex: 1 }}>
                      <input type="text" value={firstNameEn}
                        onChange={e => { setFirstNameEn(e.target.value); setFirstNameEnErr(""); }}
                        onBlur={() => {
                          const EN_RE = /^[A-Za-z\s]+$/;
                          if (!firstNameEn.trim()) setFirstNameEnErr(t("signup.errFirstNameEn"));
                          else if (!EN_RE.test(firstNameEn.trim())) setFirstNameEnErr(t("signup.errFirstNameEnOnly"));
                          else setFirstNameEnErr("");
                        }}
                        placeholder={t("signup.firstNameEnPh")} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", borderColor: firstNameEnErr ? "rgba(239,68,68,0.6)" : undefined }} />
                    </Field>
                    {firstNameEnErr && <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "-0.2rem" }}>{firstNameEnErr}</span>}
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <Field label={t("signup.lastNameEn")} style={{ flex: 1 }}>
                      <input type="text" value={lastNameEn}
                        onChange={e => { setLastNameEn(e.target.value); setLastNameEnErr(""); }}
                        onBlur={() => {
                          const EN_RE = /^[A-Za-z\s]+$/;
                          if (!lastNameEn.trim()) setLastNameEnErr(t("signup.errLastNameEn"));
                          else if (!EN_RE.test(lastNameEn.trim())) setLastNameEnErr(t("signup.errLastNameEnOnly"));
                          else setLastNameEnErr("");
                        }}
                        placeholder={t("signup.lastNameEnPh")} style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", borderColor: lastNameEnErr ? "rgba(239,68,68,0.6)" : undefined }} />
                    </Field>
                    {lastNameEnErr && <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "-0.2rem" }}>{lastNameEnErr}</span>}
                  </div>
                </div>

                {/* Gender */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
                    {t("signup.gender")}
                  </label>
                  <div style={{ display: "flex", gap: "0.6rem" }}>
                    {([
                      { val: "male",   label: t("signup.male"),   icon: "♂" },
                      { val: "female", label: t("signup.female"), icon: "♀" },
                    ] as const).map(opt => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setGender(opt.val)}
                        style={{
                          flex: 1,
                          padding: "0.65rem 0.5rem",
                          border: `1.5px solid ${gender === opt.val ? "var(--k-teal)" : "var(--k-border)"}`,
                          borderRadius: "0.65rem",
                          background: gender === opt.val ? "var(--k-teal-10)" : "var(--k-bg)",
                          color: gender === opt.val ? "var(--k-teal)" : "var(--k-fg-60)",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "0.9rem",
                          fontWeight: gender === opt.val ? 700 : 400,
                          cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span style={{ fontSize: "1rem" }}>{opt.icon}</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email */}
                <Field label={t("signup.email")}>
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setEmailError(""); }}
                    onBlur={handleEmailBlur}
                    placeholder="example@kfupm.edu.sa"
                    style={{
                      ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left",
                      borderColor: emailError ? "var(--k-c-orange)" : "var(--k-border)",
                    }}
                  />
                  {checkingEmail && (
                    <span style={{ fontSize: "0.74rem", color: "var(--k-fg-50)", marginTop: "0.15rem" }}>
                      {t("signup.checking")}
                    </span>
                  )}
                  {emailError && !checkingEmail && (
                    <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)", marginTop: "0.15rem" }}>
                      {emailError}
                    </span>
                  )}
                </Field>

                {/* Phone */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
                    {t("signup.phoneLabel")}
                  </label>
                  <div style={{
                    display: "flex", gap: "0", borderRadius: "0.65rem", overflow: "hidden",
                    border: `1px solid ${phoneError ? "var(--k-c-orange)" : "var(--k-border)"}`,
                    background: "var(--k-bg)", direction: "ltr",
                  }}>
                    <div style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      padding: "0 0.85rem",
                      background: "var(--k-bg-2)",
                      borderRight: "1px solid var(--k-border)",
                      flexShrink: 0,
                      fontSize: "0.92rem", fontWeight: 600,
                      color: "var(--k-fg-60)", whiteSpace: "nowrap",
                    }}>
                      +966
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={e => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
                        setPhone(digits);
                        setPhoneError("");
                      }}
                      onBlur={handlePhoneBlur}
                      placeholder="5x xxx xxxx"
                      style={{
                        flex: 1, padding: "0.72rem 0.95rem",
                        background: "transparent", border: "none",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.92rem", color: "var(--k-fg)",
                        outline: "none", direction: "ltr", textAlign: "left",
                        letterSpacing: "0.04em",
                      }}
                    />
                  </div>
                  {checkingPhone && (
                    <span style={{ fontSize: "0.74rem", color: "var(--k-fg-50)" }}>{t("signup.checking")}</span>
                  )}
                  {phoneError && !checkingPhone && (
                    <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)" }}>{phoneError}</span>
                  )}
                </div>

                {/* Password */}
                <Field label={t("signup.passwordLabel")}>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={t("signup.passwordPh")}
                      style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", paddingLeft: "2.8rem" }}
                    />
                    <EyeToggle show={showPw} onToggle={() => setShowPw(p => !p)} />
                  </div>
                </Field>

                {/* Confirm password */}
                <Field label={t("signup.confirmPassword")}>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirm}
                      onChange={e => setConfirm(e.target.value)}
                      placeholder={t("signup.confirmPasswordPh")}
                      style={{ ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", paddingLeft: "2.8rem" }}
                    />
                    <EyeToggle show={showConfirm} onToggle={() => setShowConfirm(p => !p)} />
                  </div>
                </Field>

                {error && <ErrorBox msg={error} />}

                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.15rem" }}>
                  <button type="button" onClick={() => { setLocation("/sign-in"); }}
                    style={{
                      flex: "0 0 auto",
                      padding: "0.78rem 1.2rem",
                      background: "none",
                      border: "1px solid var(--k-border)",
                      borderRadius: "0.65rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.92rem",
                      color: "var(--k-fg-60)",
                      cursor: "pointer",
                    }}>
                    {t("signup.signIn")}
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !!emailError || !!phoneError || checkingEmail || checkingPhone}
                    style={{
                      flex: 1,
                      padding: "0.78rem",
                      background: (loading || !!emailError || !!phoneError || checkingEmail || checkingPhone)
                        ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
                      color: "#fff", border: "none",
                      borderRadius: "0.65rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.97rem", fontWeight: 700,
                      cursor: (loading || !!emailError || !!phoneError || checkingEmail || checkingPhone) ? "default" : "pointer",
                    }}>
                    {loading ? t("signup.creating") : category === "petroleum" ? t("signup.nextBtn") : t("signup.createAccount")}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* ── Step 3: Petroleum-specific ── */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                background: "var(--k-bg-2)",
                border: "1px solid var(--k-divider)",
                borderRadius: "1.35rem",
                padding: "2.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "1.6rem",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  background: "var(--k-teal-10)",
                  border: "1px solid rgba(26,171,181,0.25)",
                  borderRadius: "2rem",
                  padding: "0.3rem 0.9rem",
                  marginBottom: "1rem",
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                  <span style={{ fontSize: "0.78rem", color: "var(--k-teal)", fontWeight: 600 }}>{t("signup.step2of2")}</span>
                </div>
                <h1 style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "1.4rem", fontWeight: 800,
                  color: "var(--k-fg)", margin: "0 0 0.3rem",
                }}>
                  {t("signup.academicTitle")}
                </h1>
                <p style={{ fontSize: "0.84rem", color: "var(--k-fg-60)", margin: 0 }}>
                  {t("signup.academicDesc")}
                </p>
              </div>

              <form onSubmit={handleFinalSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

                {/* University ID — 9 digits only */}
                <Field label={t("signup.universityId")}>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={studentId}
                    onChange={e => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
                      setStudentId(digits);
                      setSidError("");
                    }}
                    onBlur={handleStudentIdBlur}
                    placeholder={t("signup.universityIdPh")}
                    style={{
                      ...inputStyle, direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", letterSpacing: "0.06em",
                      borderColor: sidError ? "var(--k-c-orange)" : "var(--k-border)",
                    }}
                  />
                  <span style={{ fontSize: "0.74rem", color: "var(--k-fg-50)", marginTop: "0.15rem" }}>
                    {t("signup.digits9")} · {studentId.length}/9
                  </span>
                  {checkingSid && (
                    <span style={{ fontSize: "0.74rem", color: "var(--k-fg-50)" }}>{t("signup.checking")}</span>
                  )}
                  {sidError === "exists" && !checkingSid && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                      <span style={{ fontSize: "0.78rem", color: "var(--k-c-orange)" }}>
                        {t("signup.sidUsed")}
                      </span>
                      <span style={{ fontSize: "0.76rem", color: "var(--k-fg-60)" }}>
                        {t("signup.sidContactMsg")}{" "}
                        <a
                          href="mailto:support@yourapp.com"
                          style={{ color: "var(--k-teal)", textDecoration: "underline" }}
                        >
                          support@yourapp.com
                        </a>
                      </span>
                    </div>
                  )}
                </Field>

                {/* Graduation year */}
                <Field label={t("signup.gradYear")}>
                  <select value={gradYear} onChange={e => setGradYear(e.target.value)} style={selectStyle}>
                    <option value="">{t("signup.selectYear")}</option>
                    {getGradYears().map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </Field>

                {/* Major */}
                <Field label={t("signup.majorLabel")}>
                  <select value={major} onChange={e => setMajor(e.target.value)} style={selectStyle}>
                    <option value="">{t("signup.selectMajor")}</option>
                    {MAJORS.map(m => (
                      <option key={m.ar} value={m.ar}>
                        {lang === "ar" ? m.ar : m.en}{m.abbr ? ` (${m.abbr})` : ""}
                      </option>
                    ))}
                  </select>
                </Field>

                {/* Hours section */}
                <div style={{
                  padding: "1rem 1.1rem",
                  background: "var(--k-bg)",
                  border: "1px solid var(--k-border)",
                  borderRadius: "0.85rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}>
                  <div style={{
                    fontSize: "0.8rem", color: "var(--k-teal)", fontWeight: 600,
                    display: "flex", alignItems: "center", gap: "0.4rem",
                  }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8"/>
                      <path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                    </svg>
                    {t("signup.hoursTitle")}
                  </div>

                  <Field label={t("signup.term261")}>
                    <select value={hours261} onChange={e => setHours261(e.target.value)} style={selectStyle}>
                      <option value="">{t("signup.selectHours")}</option>
                      {HOURS_OPTIONS.map(h => (
                        <option key={h} value={h}>{t("signup.hours", { n: h })}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label={t("signup.term262")}>
                    <select value={hours262} onChange={e => setHours262(e.target.value)} style={selectStyle}>
                      <option value="">{t("signup.selectHours")}</option>
                      {HOURS_262_OPTIONS.map(h => (
                        <option key={h} value={h}>
                          {h === "خريج" ? t("signup.graduate") : t("signup.hours", { n: h })}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                {error && <ErrorBox msg={error} />}

                <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.15rem" }}>
                  <button type="button" onClick={() => { setStep(2); setError(""); setSidError(""); }}
                    style={{
                      flex: "0 0 auto",
                      padding: "0.78rem 1.2rem",
                      background: "none",
                      border: "1px solid var(--k-border)",
                      borderRadius: "0.65rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.92rem",
                      color: "var(--k-fg-60)",
                      cursor: "pointer",
                    }}>
                    {t("signup.back")}
                  </button>
                  <button
                    type="submit"
                    disabled={loading || sidError === "exists" || checkingSid}
                    style={{
                      flex: 1,
                      padding: "0.78rem",
                      background: (loading || sidError === "exists" || checkingSid) ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
                      color: "#fff", border: "none",
                      borderRadius: "0.65rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.97rem", fontWeight: 700,
                      cursor: (loading || sidError === "exists" || checkingSid) ? "default" : "pointer",
                    }}>
                    {loading ? t("signup.creating") : t("signup.createAccount")}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  style,
}: {
  label: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", ...style }}>
      <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <p style={{
      fontSize: "0.82rem",
      color: "var(--k-c-orange)",
      margin: 0,
      padding: "0.55rem 0.8rem",
      background: "var(--k-c-orange-bg)",
      border: "1px solid var(--k-c-orange-border)",
      borderRadius: "0.5rem",
    }}>
      {msg}
    </p>
  );
}
