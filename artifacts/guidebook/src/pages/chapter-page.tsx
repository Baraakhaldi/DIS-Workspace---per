import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/lib/i18n";
import { useIsMobile } from "@/lib/useIsMobile";

// ─── Palette ────────────────────────────────────────────────────────────────

export const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

export type PalEntry = typeof PAL[number];

// ─── Slide & IntroCard types ────────────────────────────────────────────────

export type SlideItem = {
  label: string;
  desc?: string;
  palIdx?: number;
  icon?: string;
};

export type VisualDef =
  | { kind: "bullets"; items: SlideItem[] }
  | { kind: "stepper"; items: SlideItem[] }
  | { kind: "comparison"; leftTitle: string; leftItems: string[]; rightTitle: string; rightItems: string[] }
  | { kind: "cards"; items: SlideItem[] }
  | { kind: "matrix"; headers: [string, string, string]; rows: [string, string, string][] }
  | { kind: "adkar"; steps: { letter: string; word: string; desc: string }[] }
  | { kind: "two-col"; leftItems: SlideItem[]; rightItems: SlideItem[] }
  | { kind: "info-box"; items: SlideItem[] }
  | { kind: "three-cards"; items: SlideItem[] };

export type Slide = {
  num: number;
  title: string;
  paragraphs?: string[];
  note?: string;
  visual?: VisualDef;
};

export type IntroCard = {
  palIdx: number;
  icon: React.ReactNode;
  title: string;
  desc: string;
};

// ─── Generic Visual Components ───────────────────────────────────────────────

function Bullets({ items }: { items: SlideItem[] }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {items.map((item, i) => {
        const pal = PAL[(item.palIdx ?? i) % PAL.length];
        return (
          <div key={i} style={{ background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.75rem", padding: "0.85rem 1rem" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: pal.c, color: "#fff", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", marginTop: "0.05rem" }}>
                {item.icon ?? (i + 1)}
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem", color: pal.c, lineHeight: 1.35 }}>{item.label}</div>
                {item.desc && <div style={{ fontSize: "0.81rem", color: "var(--k-fg-muted)", marginTop: "0.3rem", lineHeight: 1.65 }}>{item.desc}</div>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Stepper({ items }: { items: SlideItem[] }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: 0 }}>
      {items.map((item, i) => {
        const pal = PAL[(item.palIdx ?? i) % PAL.length];
        return (
          <div key={i} style={{ display: "flex", alignItems: "stretch", gap: "0.85rem" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 22 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: pal.c, color: "#fff", fontSize: "0.7rem", fontWeight: 700, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", marginTop: "0.75rem" }}>{i + 1}</div>
              {i < items.length - 1 && <div style={{ flex: 1, width: 1.5, background: "var(--k-border)", margin: "4px 0" }} />}
            </div>
            <div style={{ flex: 1, paddingBottom: "0.9rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: pal.c, paddingTop: "0.72rem" }}>{item.label}</div>
              {item.desc && <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", marginTop: "0.15rem", lineHeight: 1.6 }}>{item.desc}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Comparison({ leftTitle, leftItems, rightTitle, rightItems }: { leftTitle: string; leftItems: string[]; rightTitle: string; rightItems: string[] }) {
  const lp = PAL[1];
  const rp = PAL[0];
  const isMobile = useIsMobile();
  return (
    <div style={{ marginTop: "1.4rem", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.7rem" }}>
      <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${lp.b}` }}>
        <div style={{ background: lp.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${lp.b}` }}>
          <span style={{ color: lp.c, fontWeight: 700, fontSize: "0.88rem" }}>{leftTitle}</span>
        </div>
        {leftItems.map((item, i) => (
          <div key={i} style={{ padding: "0.55rem 1rem", background: i % 2 === 0 ? lp.bg : "transparent", borderTop: `1px solid ${lp.b}`, fontSize: "0.83rem", color: "var(--k-fg-82)", lineHeight: 1.5 }}>{item}</div>
        ))}
      </div>
      <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${rp.b}` }}>
        <div style={{ background: rp.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${rp.b}` }}>
          <span style={{ color: rp.c, fontWeight: 700, fontSize: "0.88rem" }}>{rightTitle}</span>
        </div>
        {rightItems.map((item, i) => (
          <div key={i} style={{ padding: "0.55rem 1rem", background: i % 2 === 0 ? rp.bg : "transparent", borderTop: `1px solid ${rp.b}`, fontSize: "0.83rem", color: "var(--k-fg-82)", lineHeight: 1.5 }}>{item}</div>
        ))}
      </div>
    </div>
  );
}

function Cards({ items }: { items: SlideItem[] }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "0.65rem" }}>
      {items.map((item, i) => {
        const pal = PAL[(item.palIdx ?? i) % PAL.length];
        return (
          <div key={i} style={{ padding: "1rem", background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.85rem", textAlign: "center" }}>
            {item.icon && <div style={{ fontSize: "1.6rem", marginBottom: "0.4rem" }}>{item.icon}</div>}
            <div style={{ fontSize: "0.85rem", fontWeight: 700, color: pal.c, lineHeight: 1.3 }}>{item.label}</div>
            {item.desc && <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginTop: "0.3rem", lineHeight: 1.5 }}>{item.desc}</div>}
          </div>
        );
      })}
    </div>
  );
}

function Matrix({ headers, rows }: { headers: [string, string, string]; rows: [string, string, string][] }) {
  const headPal = PAL[0];
  return (
    <div style={{ marginTop: "1.4rem", overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ padding: "0.6rem 0.8rem", background: headPal.bg, border: `1px solid ${headPal.b}`, color: headPal.c, fontWeight: 700, textAlign: "center" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td style={{ padding: "0.55rem 0.8rem", border: "1px solid var(--k-border)", color: "var(--k-fg-82)", fontWeight: 600 }}>{row[0]}</td>
              <td style={{ padding: "0.55rem 0.8rem", border: "1px solid var(--k-border)", color: PAL[1].c, fontWeight: 600, textAlign: "center" }}>{row[1]}</td>
              <td style={{ padding: "0.55rem 0.8rem", border: "1px solid var(--k-border)", color: PAL[4].c, fontWeight: 600, textAlign: "center" }}>{row[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ADKAR({ steps }: { steps: { letter: string; word: string; desc: string }[] }) {
  const colors = [PAL[0], PAL[1], PAL[2], PAL[3], PAL[4]];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
      {steps.map((step, i) => {
        const pal = colors[i % colors.length];
        return (
          <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem", padding: "0.85rem 1rem", background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.75rem" }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: pal.c, color: "#fff", fontWeight: 900, fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{step.letter}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.92rem", color: pal.c }}>{step.word}</div>
              <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", marginTop: "0.25rem", lineHeight: 1.6 }}>{step.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TwoCol({ leftItems, rightItems }: { leftItems: SlideItem[]; rightItems: SlideItem[] }) {
  const isMobile = useIsMobile();
  return (
    <div style={{ marginTop: "1.4rem", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.6rem" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {leftItems.map((item, i) => {
          const pal = PAL[(item.palIdx ?? i) % PAL.length];
          return (
            <div key={i} style={{ padding: "0.75rem 0.9rem", background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.7rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.85rem", color: pal.c }}>{item.label}</div>
              {item.desc && <div style={{ fontSize: "0.77rem", color: "var(--k-fg-muted)", marginTop: "0.2rem", lineHeight: 1.5 }}>{item.desc}</div>}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {rightItems.map((item, i) => {
          const pal = PAL[(item.palIdx ?? (i + 4)) % PAL.length];
          return (
            <div key={i} style={{ padding: "0.75rem 0.9rem", background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.7rem" }}>
              <div style={{ fontWeight: 700, fontSize: "0.85rem", color: pal.c }}>{item.label}</div>
              {item.desc && <div style={{ fontSize: "0.77rem", color: "var(--k-fg-muted)", marginTop: "0.2rem", lineHeight: 1.5 }}>{item.desc}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InfoBox({ items }: { items: SlideItem[] }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {items.map((item, i) => {
        const pal = PAL[(item.palIdx ?? i) % PAL.length];
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.85rem", padding: "0.85rem 1rem", background: pal.bg, border: `1px solid ${pal.b}`, borderRadius: "0.75rem" }}>
            {item.icon && <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>{item.icon}</span>}
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", color: pal.c }}>{item.label}</div>
              {item.desc && <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", marginTop: "0.15rem", lineHeight: 1.6 }}>{item.desc}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ThreeCards({ items }: { items: SlideItem[] }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
      {items.map((item, i) => {
        const pal = PAL[(item.palIdx ?? i) % PAL.length];
        return (
          <div key={i} style={{ flex: "1 1 120px", padding: "1rem", background: pal.bg, border: `1.5px solid ${pal.b}`, borderRadius: "0.85rem", textAlign: "center" }}>
            {item.icon && <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>{item.icon}</div>}
            <div style={{ fontWeight: 700, fontSize: "0.88rem", color: pal.c }}>{item.label}</div>
            {item.desc && <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginTop: "0.3rem", lineHeight: 1.5 }}>{item.desc}</div>}
          </div>
        );
      })}
    </div>
  );
}

function SlideVisual({ visual }: { visual: VisualDef }) {
  switch (visual.kind) {
    case "bullets":     return <Bullets items={visual.items} />;
    case "stepper":     return <Stepper items={visual.items} />;
    case "comparison":  return <Comparison leftTitle={visual.leftTitle} leftItems={visual.leftItems} rightTitle={visual.rightTitle} rightItems={visual.rightItems} />;
    case "cards":       return <Cards items={visual.items} />;
    case "matrix":      return <Matrix headers={visual.headers} rows={visual.rows} />;
    case "adkar":       return <ADKAR steps={visual.steps} />;
    case "two-col":     return <TwoCol leftItems={visual.leftItems} rightItems={visual.rightItems} />;
    case "info-box":    return <InfoBox items={visual.items} />;
    case "three-cards": return <ThreeCards items={visual.items} />;
    default:            return null;
  }
}

// ─── ChapterPage component ────────────────────────────────────────────────────

type ChapterPageProps = {
  chapterNum: number;
  sectionId: string;
  badge: string;
  title: string;
  subtitle: string;
  chapterLabel: string;
  backPath: string;
  getSlides: (lang: string) => Slide[];
  getIntroCards: (lang: string) => IntroCard[];
  prevChapter?: { path: string; label: string };
  nextChapter?: { path: string; label: string };
};

export default function ChapterPage({
  chapterNum,
  sectionId,
  badge,
  title,
  subtitle,
  chapterLabel,
  backPath,
  getSlides: getSlidesFn,
  getIntroCards: getIntroCardsFn,
  prevChapter,
  nextChapter,
}: ChapterPageProps) {
  const { t, lang, dir } = useLanguage();
  const ar = lang === "ar";
  const SLIDES = getSlidesFn(lang);
  const INTRO_CARDS = getIntroCardsFn(lang);

  const [location, navigate] = useLocation();
  const view: "intro" | "slides" = location.includes("slides") ? "slides" : "intro";
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const [animating, setAnimating] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  const slidesPath = backPath.replace(/\/?$/, "") + "/slides";

  useEffect(() => {
    if (view !== "slides") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        if (slideIdx < SLIDES.length - 1) goTo(slideIdx + 1, "next");
      } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        if (slideIdx > 0) goTo(slideIdx - 1, "prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, slideIdx, animating]);

  const currentSlide = SLIDES[slideIdx];
  const accent = PAL[slideIdx % PAL.length];
  const isLast = slideIdx === SLIDES.length - 1;

  function goTo(idx: number, gdir: "next" | "prev") {
    if (animating) return;
    setSlideDir(gdir);
    setAnimating(true);
    setTimeout(() => {
      setSlideIdx(idx);
      setAnimating(false);
      slideRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }, 220);
  }

  const isMobile = useIsMobile();

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", color: "var(--k-fg)", overflowX: "hidden" }}>
      <Navbar />

      {/* ── Breadcrumb ── */}
      <div style={{
        padding: isMobile ? "0.55rem 1rem" : "0.55rem 2rem", borderBottom: "1px solid var(--k-border)",
        display: "flex", alignItems: "center", gap: "0.4rem",
        direction: dir, fontSize: "0.8rem", color: "var(--k-fg-faint)", flexWrap: "wrap",
      }}>
        <button onClick={() => navigate("/guidebook")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.8rem" }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--k-teal)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--k-fg-faint)"; }}>
          {t("nav.guidebook")}
        </button>
        <span>›</span>
        <button onClick={() => navigate(`/guidebook/chapter-${chapterNum}`)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.8rem" }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--k-teal)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--k-fg-faint)"; }}>
          {chapterLabel}
        </button>
        <span>›</span>
        <span style={{ color: "var(--k-fg-muted)", fontWeight: 600 }}>{sectionId} — {title}</span>
      </div>

      {/* ── Slide counter strip (slides view only) ── */}
      {view === "slides" && (
        <div style={{
          position: "sticky", top: 64, zIndex: 40,
          background: "var(--k-nav-bg)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--k-nav-border)",
          padding: isMobile ? "0.45rem 1rem" : "0.45rem 2rem",
          display: "flex", alignItems: "center", justifyContent: "flex-start",
          direction: dir,
        }}>
          <span style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", fontWeight: 500 }}>
            {ar ? `الشريحة ${slideIdx + 1} من ${SLIDES.length}` : `Slide ${slideIdx + 1} of ${SLIDES.length}`}
          </span>
        </div>
      )}

      {/* ════════════════ INTRO VIEW ════════════════ */}
      {view === "intro" && (
        <div>
          {/* Hero */}
          <div style={{ position: "relative", overflow: "hidden", paddingTop: "clamp(3rem, 8vh, 6rem)", paddingBottom: "clamp(3rem, 8vh, 5rem)", textAlign: "center" }}>
            <svg aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.7 }} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="cp-rg-t" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="cp-rg-b" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="600" cy="280" rx="520" ry="250" fill="url(#cp-rg-t)" />
              <ellipse cx="200" cy="180" rx="220" ry="160" fill="url(#cp-rg-b)" />
              {Array.from({ length: 9 }).map((_, row) =>
                Array.from({ length: 20 }).map((_, col) => {
                  const colors = ["var(--k-c-teal)", "var(--k-c-blue)", "var(--k-c-amber)", "var(--k-c-purple)"];
                  return (
                    <circle key={`${row}-${col}`} cx={col * 65 + 30} cy={row * 65 + 30} r="1.2" fill={colors[(row + col) % colors.length]} opacity={0.12} />
                  );
                })
              )}
              <circle cx="600" cy="300" r="180" stroke="var(--k-c-teal)" strokeWidth="0.7" fill="none" opacity="0.15" strokeDasharray="4 10">
                <animateTransform attributeName="transform" type="rotate" from="0 600 300" to="360 600 300" dur="60s" repeatCount="indefinite" />
              </circle>
            </svg>
            <div style={{ position: "relative", zIndex: 2, maxWidth: 680, margin: "0 auto", padding: "0 1.5rem" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "var(--k-teal-10)", border: "1px solid rgba(26,171,181,0.25)", borderRadius: "2rem", padding: "0.35rem 1rem", marginBottom: "1.75rem" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                <span style={{ fontSize: "0.8rem", color: "var(--k-teal)", fontWeight: 600, letterSpacing: "0.04em" }}>{badge}</span>
              </div>
              <h1 style={{ fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif", fontSize: "clamp(2rem, 5vw, 3.2rem)", fontWeight: 700, color: "var(--k-fg)", lineHeight: 1.2, margin: "0 0 1.25rem" }}>
                {sectionId} — {title}
              </h1>
              <p style={{ fontSize: "clamp(1rem, 1.8vw, 1.1rem)", color: "var(--k-fg-muted)", lineHeight: 1.85, margin: "0 0 2.25rem", maxWidth: 560, marginInline: "auto" }}>{subtitle}</p>
              <button
                onClick={() => navigate(slidesPath)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.6rem",
                  background: "var(--k-teal)", color: "#fff",
                  border: "none", borderRadius: "999px",
                  padding: "0.85rem 2.2rem", fontSize: "1rem", fontWeight: 700,
                  cursor: "pointer", transition: "filter 0.18s ease",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  boxShadow: "0 4px 18px rgba(26,171,181,0.28)",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.12)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = "none"; }}
              >
                {ar ? "ابدأ العرض التقديمي" : "Start Presentation"}
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 9h10M10 5l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
          </div>

          {/* Intro cards */}
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 1.5rem 3rem" }}>
            <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", letterSpacing: "0.1em", fontWeight: 600, marginBottom: "1.25rem", textTransform: "uppercase" }}>
              {ar ? "ما ستتعلمه" : "What You Will Learn"}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "0.9rem" }}>
              {INTRO_CARDS.map((card, i) => {
                const pal = PAL[card.palIdx % PAL.length];
                return (
                  <div key={i} style={{ background: "var(--k-bg-card)", border: `1px solid var(--k-border)`, borderRadius: "0.85rem", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ display: "inline-flex", width: 44, height: 44, borderRadius: "0.6rem", background: pal.bg, border: `1px solid ${pal.b}`, alignItems: "center", justifyContent: "center", color: pal.c }}>
                      {card.icon}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif" }}>{card.title}</div>
                    <div style={{ fontSize: "0.83rem", color: "var(--k-fg-muted)", lineHeight: 1.7 }}>{card.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chapter-level prev / next navigation */}
          {(prevChapter || nextChapter) && (
            <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 1.5rem 4rem" }}>
              <div style={{ borderTop: "1px solid var(--k-border)", paddingTop: "1.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", direction: dir }}>
                {prevChapter ? (
                  <button
                    onClick={() => navigate(prevChapter.path)}
                    style={{ display: "flex", flexDirection: "column", alignItems: ar ? "flex-end" : "flex-start", background: "var(--k-bg-card)", border: "1px solid var(--k-border)", borderRadius: "0.85rem", padding: "0.9rem 1.25rem", cursor: "pointer", transition: "border-color 0.18s ease, filter 0.18s ease", fontFamily: "'IBM Plex Sans Arabic', sans-serif", maxWidth: 280 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-border)"; }}
                  >
                    <span style={{ fontSize: "0.73rem", color: "var(--k-fg-faint)", fontWeight: 600, marginBottom: "0.25rem" }}>{ar ? "← الفصل السابق" : "← Previous Chapter"}</span>
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--k-fg)", lineHeight: 1.3 }}>{prevChapter.label}</span>
                  </button>
                ) : <div />}
                {nextChapter ? (
                  <button
                    onClick={() => navigate(nextChapter.path)}
                    style={{ display: "flex", flexDirection: "column", alignItems: ar ? "flex-start" : "flex-end", background: "var(--k-bg-card)", border: "1px solid var(--k-border)", borderRadius: "0.85rem", padding: "0.9rem 1.25rem", cursor: "pointer", transition: "border-color 0.18s ease, filter 0.18s ease", fontFamily: "'IBM Plex Sans Arabic', sans-serif", maxWidth: 280 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-border)"; }}
                  >
                    <span style={{ fontSize: "0.73rem", color: "var(--k-fg-faint)", fontWeight: 600, marginBottom: "0.25rem" }}>{ar ? "الفصل التالي →" : "Next Chapter →"}</span>
                    <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--k-fg)", lineHeight: 1.3 }}>{nextChapter.label}</span>
                  </button>
                ) : <div />}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════ SLIDES VIEW ════════════════ */}
      {view === "slides" && (
        <div>
          {/* Progress bar */}
          <div style={{ height: 3, background: "var(--k-border)", position: "relative" }}>
            <div style={{ position: "absolute", insetInlineStart: 0, top: 0, height: "100%", background: accent.c, width: `${((slideIdx + 1) / SLIDES.length) * 100}%`, transition: "width 0.4s ease" }} />
          </div>

          {/* Slide content */}
          <div ref={slideRef} style={{ maxWidth: 760, margin: "0 auto", padding: "2.5rem 1.5rem 6rem", overflowY: "auto" }}>
            <div
              style={{
                opacity: animating ? 0 : 1,
                transform: animating ? `translateX(${slideDir === "next" ? "-18px" : "18px"})` : "translateX(0)",
                transition: "opacity 0.22s ease, transform 0.22s ease",
              }}
            >
              {/* Slide num badge */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.1rem" }}>
                <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "0.25rem 0.75rem", background: accent.bg, border: `1px solid ${accent.b}`, borderRadius: "2rem", fontSize: "0.75rem", fontWeight: 700, color: accent.c }}>
                  {ar ? `${slideIdx + 1} / ${SLIDES.length}` : `${slideIdx + 1} / ${SLIDES.length}`}
                </span>
              </div>

              {/* Title */}
              <h2 style={{ fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif", fontSize: "clamp(1.4rem, 3.5vw, 2rem)", fontWeight: 700, color: "var(--k-fg)", lineHeight: 1.25, margin: "0 0 1.25rem" }}>
                {currentSlide.title}
              </h2>

              {/* Paragraphs */}
              {currentSlide.paragraphs?.map((p, i) => (
                <p key={i} style={{ fontSize: "0.97rem", color: "var(--k-fg-muted)", lineHeight: 1.85, margin: "0 0 0.85rem" }}>{p}</p>
              ))}

              {/* Visual */}
              {currentSlide.visual && <SlideVisual visual={currentSlide.visual} />}

              {/* Note */}
              {currentSlide.note && (
                <div style={{ marginTop: "1.4rem", padding: "0.9rem 1.1rem", background: accent.bg, border: `1px dashed ${accent.b}`, borderRadius: "0.75rem" }}>
                  <p style={{ margin: 0, fontSize: "0.83rem", color: accent.c, lineHeight: 1.7, fontStyle: "italic" }}>
                    {ar ? "📌 " : "📌 "}{currentSlide.note}
                  </p>
                </div>
              )}
            </div>

            {/* Navigation buttons */}
            <div style={{ marginTop: "2.5rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", direction: dir }}>
              <button
                onClick={() => {
                  if (slideIdx > 0) goTo(slideIdx - 1, "prev");
                  else navigate(backPath);
                }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  background: "none", border: "1px solid var(--k-border)", borderRadius: "999px",
                  padding: "0.6rem 1.4rem", fontSize: "0.88rem", fontWeight: 600, color: "var(--k-fg-muted)",
                  cursor: "pointer", transition: "all 0.18s ease",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--k-teal)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-border)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--k-fg-muted)"; }}
              >
                {slideIdx === 0 ? (ar ? "← العودة" : "← Back") : (ar ? "← السابق" : "← Previous")}
              </button>

              <button
                onClick={() => {
                  if (!isLast) goTo(slideIdx + 1, "next");
                  else navigate(backPath);
                }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  background: isLast ? accent.bg : accent.c,
                  border: `1px solid ${accent.b}`,
                  borderRadius: "999px",
                  padding: "0.6rem 1.4rem", fontSize: "0.88rem", fontWeight: 700,
                  color: isLast ? accent.c : "#fff",
                  cursor: "pointer", transition: "filter 0.18s ease",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.1)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = "none"; }}
              >
                {isLast ? (ar ? "إنهاء الفصل ✓" : "Finish Chapter ✓") : (ar ? "التالي →" : "Next →")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
