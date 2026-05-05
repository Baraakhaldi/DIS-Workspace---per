import { useState } from "react";
import { useLocation } from "wouter";
import { adminLogin, getAdminRole, getAdminToken } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";

const SESSION_KEY = "k_admin_auth";

export function isAdminAuthenticated(): boolean {
  return localStorage.getItem(SESSION_KEY) === "true" && !!getAdminToken();
}

export function getStoredAdminRole(): string {
  return getAdminRole();
}

export default function AdminLoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { t, dir } = useLanguage();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await adminLogin(email.trim(), password);
      localStorage.setItem(SESSION_KEY, "true");
      setLocation("/admin/dashboard");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("insufficient role") || msg.toLowerCase().includes("forbidden")) {
        setError(t("adminLogin.error.forbidden"));
      } else {
        setError(t("adminLogin.error.invalid"));
      }
      setLoading(false);
    }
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
        padding: "2rem",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", top: "1.25rem", insetInlineEnd: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <ThemeToggle />
        <LanguageToggle />
      </div>
      <div style={{
        width: "100%",
        maxWidth: 400,
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-divider)",
        borderRadius: "1.25rem",
        padding: "2.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: 48, height: 48,
            borderRadius: "50%",
            background: "var(--k-teal-18)",
            border: "1px solid var(--k-teal-30)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 1rem",
          }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="3" y="11" width="16" height="9" rx="1.5" stroke="var(--k-teal)" strokeWidth="1.6"/>
              <path d="M7 11V7a4 4 0 018 0v4" stroke="var(--k-teal)" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 style={{
            fontFamily: "'KFUPM Display', sans-serif",
            fontSize: "1.35rem", fontWeight: 800,
            color: "var(--k-fg)", margin: 0,
          }}>{t("adminLogin.title")}</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--k-fg-60)", margin: "0.4rem 0 0" }}>
            {t("adminLogin.subtitle")}
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
              {t("adminLogin.email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t("adminLogin.emailPh")}
              autoComplete="email"
              style={{
                padding: "0.7rem 0.9rem",
                background: "var(--k-bg)",
                border: `1px solid ${error ? "var(--k-c-orange)" : "var(--k-border)"}`,
                borderRadius: "0.6rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.92rem",
                color: "var(--k-fg)",
                outline: "none",
                direction: "ltr",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--k-fg-82)" }}>
              {t("adminLogin.password")}
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder={t("adminLogin.passwordPh")}
              autoComplete="current-password"
              style={{
                padding: "0.7rem 0.9rem",
                background: "var(--k-bg)",
                border: `1px solid ${error ? "var(--k-c-orange)" : "var(--k-border)"}`,
                borderRadius: "0.6rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.92rem",
                color: "var(--k-fg)",
                outline: "none",
                direction: "ltr",
                textAlign: dir === "rtl" ? "right" : "left",
              }}
            />
          </div>

          {error && (
            <p style={{ fontSize: "0.82rem", color: "var(--k-c-orange)", margin: 0 }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password}
            style={{
              marginTop: "0.25rem",
              padding: "0.75rem",
              background: loading || !email || !password ? "rgba(26,171,181,0.4)" : "var(--k-teal)",
              color: "var(--k-bg)",
              border: "none",
              borderRadius: "0.6rem",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.95rem",
              fontWeight: 700,
              cursor: loading || !email || !password ? "default" : "pointer",
              transition: "background 0.18s ease",
            }}
          >
            {loading ? t("adminLogin.loading") : t("adminLogin.submit")}
          </button>
        </form>

        <div style={{ padding: "0.75rem 1rem", background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "0.65rem", fontSize: "0.78rem", color: "var(--k-fg-faint)", lineHeight: 1.7 }}>
          <div style={{ fontWeight: 700, color: "var(--k-fg-60)", marginBottom: "0.25rem" }}>{t("adminLogin.testAccounts")}</div>
          <div>{t("adminLogin.generalAdmin")} <span style={{ direction: "ltr", display: "inline-block" }}>admin@kfupm.edu.sa</span></div>
          <div>{t("adminLogin.evaluator")} <span style={{ direction: "ltr", display: "inline-block" }}>evaluator_test@kfupm.edu.sa</span></div>
        </div>
      </div>
    </div>
  );
}
