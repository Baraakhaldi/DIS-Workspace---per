import { useState } from "react";
import { useLocation } from "wouter";
import { loginUser } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

const USER_KEY = "k_user_auth";

export interface UserSession {
  id: number | null;
  name: string;
  email: string;
  position: string | null;
  token: string;
  firstName?: string | null;
  lastName?: string | null;
  firstNameEn?: string | null;
  lastNameEn?: string | null;
  avatarUrl?: string | null;
}

export function resolveAvatarUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  if (url.startsWith("/objects/")) return `/api/storage${url}`;
  if (url.startsWith("http")) return url;
  return null;
}

export function isUserAuthenticated(): boolean {
  return !!localStorage.getItem(USER_KEY);
}

export function getUserSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch { return null; }
}

export function getUserName(): string {
  return getDisplayName(getUserSession());
}

export function getDisplayName(session: UserSession | null): string {
  if (!session) return "";
  const ar = `${(session.firstName ?? "").trim()} ${(session.lastName ?? "").trim()}`.trim();
  if (ar) return ar;
  const en = `${(session.firstNameEn ?? "").trim()} ${(session.lastNameEn ?? "").trim()}`.trim();
  if (en) return en;
  return session.name ?? "";
}

export function getDisplayInitial(session: UserSession | null): string {
  const name = getDisplayName(session);
  return name ? name.charAt(0).toUpperCase() : "";
}

export function getUserToken(): string {
  return getUserSession()?.token ?? "";
}

export function dispatchAuthChange() {
  window.dispatchEvent(new Event("storage"));
}

export function signOut() {
  const token = getUserToken();
  if (token) {
    fetch("/api/auth/user", {
      method: "DELETE",
      headers: { "x-user-token": token },
    }).catch(() => {});
  }
  localStorage.removeItem(USER_KEY);
  dispatchAuthChange();
}

export default function SignInPage() {
  const [, setLocation] = useLocation();
  const { t, dir } = useLanguage();

  const returnTo = (() => {
    try {
      const u = new URL(window.location.href);
      return u.searchParams.get("returnTo") || u.searchParams.get("return") || "/apply";
    } catch { return "/apply"; }
  })();

  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPassword, setShowPw]   = useState(false);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { setError(t("signIn.error.invalid")); return; }
    if (!password)               { setError(t("signIn.error.invalid")); return; }
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      const session: UserSession = {
        id: data.id,
        name: data.name,
        email: data.email,
        position: data.position,
        token: data.token,
        firstName: data.firstName ?? null,
        lastName: data.lastName ?? null,
        firstNameEn: data.firstNameEn ?? null,
        lastNameEn: data.lastNameEn ?? null,
        avatarUrl: data.avatarUrl ?? null,
      };
      localStorage.setItem(USER_KEY, JSON.stringify(session));
      dispatchAuthChange();
      setLocation(returnTo);
    } catch (err) {
      const tooMany = err instanceof Error && err.message === "too_many_attempts";
      setError(t(tooMany ? "login.error.tooMany" : "signIn.error.invalid"));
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
    direction: "ltr",
    textAlign: dir === "rtl" ? "right" : "left",
    width: "100%",
    boxSizing: "border-box" as const,
  };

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
      }}
    >
      <div style={{
        width: "100%",
        maxWidth: 420,
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-divider)",
        borderRadius: "1.35rem",
        padding: "clamp(1.25rem, 5vw, 2.5rem)",
        display: "flex",
        flexDirection: "column",
        gap: "1.6rem",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 52, height: 52,
            borderRadius: "50%",
            background: "var(--k-teal-18)",
            border: "1px solid var(--k-teal-30)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 1rem",
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3.5" stroke="var(--k-teal)" strokeWidth="1.6"/>
              <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="var(--k-teal)" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 style={{
            fontFamily: "'KFUPM Display', sans-serif",
            fontSize: "1.4rem", fontWeight: 800,
            color: "var(--k-fg)", margin: 0,
          }}>
            {t("signIn.title")}
          </h1>
          <p style={{ fontSize: "0.84rem", color: "var(--k-fg-60)", margin: "0.4rem 0 0" }}>
            {t("signIn.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
              {t("signIn.email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t("signIn.emailPlaceholder")}
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
              {t("signIn.password")}
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={t("signIn.passwordPlaceholder")}
                style={{ ...inputStyle, paddingLeft: "2.8rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPw(p => !p)}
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
                  color: "var(--k-fg)",
                }}
              >
                {showPassword ? (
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
            </div>
          </div>

          {error && (
            <p style={{
              fontSize: "0.82rem",
              color: "var(--k-c-orange)",
              margin: 0,
              padding: "0.55rem 0.8rem",
              background: "var(--k-c-orange-bg)",
              border: "1px solid var(--k-c-orange-border)",
              borderRadius: "0.5rem",
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "0.15rem",
              padding: "0.78rem",
              background: loading ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
              color: "#fff",
              border: "none",
              borderRadius: "0.65rem",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.97rem",
              fontWeight: 700,
              cursor: loading ? "default" : "pointer",
              transition: "background 0.18s ease",
            }}
          >
            {loading ? t("signIn.loading") : t("signIn.submit")}
          </button>
        </form>

        <p style={{
          textAlign: "center",
          fontSize: "0.88rem",
          color: "var(--k-fg-60)",
          margin: 0,
        }}>
          {t("signIn.noAccount")}{" "}
          <button
            onClick={() => setLocation(`/sign-up${returnTo !== "/apply" ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`)}
            style={{
              background: "none",
              border: "none",
              color: "var(--k-teal)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.88rem",
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
              textDecoration: "underline",
              textUnderlineOffset: "3px",
            }}
          >
            {t("signIn.createAccount")}
          </button>
        </p>
      </div>
    </div>
  );
}
