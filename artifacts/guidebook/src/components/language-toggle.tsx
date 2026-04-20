import { useLanguage } from "@/lib/i18n";

export function LanguageToggle({ style }: { style?: React.CSSProperties }) {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      onClick={toggleLang}
      aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 36,
        height: 36,
        borderRadius: "999px",
        border: "1px solid var(--k-border)",
        background: "var(--k-bg-card-alt)",
        cursor: "pointer",
        transition: "all 0.2s ease",
        flexShrink: 0,
        fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
        fontSize: "0.72rem",
        fontWeight: 800,
        color: "var(--k-teal)",
        letterSpacing: "0.03em",
        ...style,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)";
        (e.currentTarget as HTMLButtonElement).style.background = "var(--k-teal-12)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-border)";
        (e.currentTarget as HTMLButtonElement).style.background = "var(--k-bg-card-alt)";
      }}
    >
      {lang === "ar" ? "EN" : "AR"}
    </button>
  );
}
