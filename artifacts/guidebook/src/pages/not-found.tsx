import { AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { useLanguage } from "@/lib/i18n";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      }}
    >
      <div style={{ padding: "1rem 1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <ThemeToggle />
        <LanguageToggle />
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
        }}
      >
        <div
          className="glass-card"
          style={{
            width: "100%",
            maxWidth: 420,
            borderRadius: "1.5rem",
            padding: "2.5rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "var(--k-border)",
              border: "1px solid var(--k-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem",
            }}
          >
            <AlertCircle size={24} style={{ color: "var(--k-teal)" }} />
          </div>

          <h1
            style={{
              fontFamily: "'KFUPM Display', sans-serif",
              fontWeight: 700,
              fontSize: "1.6rem",
              color: "var(--k-fg)",
              marginBottom: "0.5rem",
              letterSpacing: "-0.01em",
            }}
          >
            404
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--k-fg-muted)",
              marginBottom: "1.75rem",
              lineHeight: 1.6,
            }}
          >
            {t("notFound.message")}
          </p>

          <button
            onClick={() => setLocation("/")}
            style={{
              padding: "0.7rem 2rem",
              background: "var(--k-btn-primary-bg)",
              color: "var(--k-btn-primary-fg)",
              border: "1px solid var(--k-teal-45)",
              borderRadius: "999px",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.88rem",
              cursor: "pointer",
              transition: "all 200ms ease",
            }}
          >
            {t("notFound.back")}
          </button>
        </div>
      </div>
    </div>
  );
}
