import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { SlideHeader } from "@/components/SlideHeader";
import { useLanguage } from "@/lib/i18n";
import { useIsMobile } from "@/lib/useIsMobile";

// ─── 7-colour rotating palette (matches CSS variables in index.css) ────────────

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

// ─── Slides data ───────────────────────────────────────────────────────────────

type Slide = {
  num: number;
  title: string;
  paragraphs: string[];
  questions?: string[];
  visual?: string;
  interactive?: { id: string; label: string; type: "checkbox" }[];
};

function getSlides(t: (k: string) => string): Slide[] { return [
  {
    num: 1,
    title: t("apply.s1.title"),
    paragraphs: [t("apply.s1.p1"), t("apply.s1.p2"), t("apply.s1.p3")],
    visual: "initiative-pillars",
  },
  {
    num: 2,
    title: t("apply.s2.title"),
    paragraphs: [t("apply.s2.p1"), t("apply.s2.p2"), t("apply.s2.p3")],
    visual: "good-initiative-criteria",
  },
  {
    num: 3,
    title: t("apply.s3.title"),
    paragraphs: [t("apply.s3.p1")],
    questions: [t("apply.s3.q1"), t("apply.s3.q2"), t("apply.s3.q3")],
  },
  {
    num: 4,
    title: t("apply.s4.title"),
    paragraphs: [t("apply.s4.p1")],
    questions: [t("apply.s4.q1")],
    visual: "need-types",
  },
  {
    num: 5,
    title: t("apply.s5.title"),
    paragraphs: [t("apply.s5.p1"), t("apply.s5.p2")],
    visual: "roles",
  },
  {
    num: 6,
    title: t("apply.s6.title"),
    paragraphs: [t("apply.s6.p1")],
    questions: [t("apply.s6.q1"), t("apply.s6.q2")],
    visual: "team-types",
  },
  {
    num: 7,
    title: t("apply.s7.title"),
    paragraphs: [t("apply.s7.p1")],
    visual: "resources",
  },
  {
    num: 8,
    title: t("apply.s8.title"),
    paragraphs: [t("apply.s8.p1")],
    questions: [t("apply.s8.q1")],
    visual: "budget-table",
  },
  {
    num: 9,
    title: t("apply.s9.title"),
    paragraphs: [t("apply.s9.p1"), t("apply.s9.p2")],
    visual: "communication-flow",
  },
  {
    num: 10,
    title: t("apply.s10.title"),
    paragraphs: [t("apply.s10.p1")],
    interactive: [
      { id: "c1", label: t("apply.s10.c1"), type: "checkbox" },
      { id: "c2", label: t("apply.s10.c2"), type: "checkbox" },
      { id: "c3", label: t("apply.s10.c3"), type: "checkbox" },
      { id: "c4", label: t("apply.s10.c4"), type: "checkbox" },
    ],
  },
  {
    num: 11,
    title: t("apply.s11.title"),
    paragraphs: [t("apply.s11.p1"), t("apply.s11.p2")],
    visual: "timeline",
  },
  {
    num: 12,
    title: t("apply.s12.title"),
    paragraphs: [t("apply.s12.p1"), t("apply.s12.p2"), t("apply.s12.p3")],
  },
]; }

// ─── Intro cards ───────────────────────────────────────────────────────────────

function getIntroCards(t: (k: string) => string) { return [
  {
    palIdx: 0,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 8v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: t("apply.card1.title"),
    desc: t("apply.card1.desc"),
  },
  {
    palIdx: 1,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="4" y="4" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 14h10M14 9v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: t("apply.card2.title"),
    desc: t("apply.card2.desc"),
  },
  {
    palIdx: 2,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="10" cy="11" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="19" cy="11" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 23c0-3.314 2.686-6 6-6h8c3.314 0 6 2.686 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: t("apply.card3.title"),
    desc: t("apply.card3.desc"),
  },
  {
    palIdx: 3,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7 21V11l7-7 7 7v10H7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="11" y="15" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: t("apply.card4.title"),
    desc: t("apply.card4.desc"),
  },
]; }

// ─── Visual sub-components ─────────────────────────────────────────────────────

type PalEntry = typeof PAL[number];

function VisualInitiativePillars({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const items = [
    { label: t("apply.visual.clearIdea"),  sub: t("apply.visual.clearIdea.sub"),     pal: PAL[0] },
    { label: t("apply.visual.realNeed"), sub: t("apply.visual.realNeed.sub"),         pal: PAL[1] },
    { label: t("apply.visual.impact"),   sub: t("apply.visual.impact.sub"),   pal: PAL[2] },
  ];
  return (
    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.4rem", flexWrap: "wrap" }}>
      {items.map((item, i) => (
        <div key={i} style={{
          flex: "1 1 130px",
          background: item.pal.bg,
          border: `1px solid ${item.pal.b}`,
          borderRadius: "0.75rem",
          padding: "0.9rem 1rem",
          textAlign: "center",
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: item.pal.c, color: "#fff",
            fontSize: "0.78rem", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 0.5rem",
          }}>{i + 1}</div>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)", marginBottom: "0.25rem" }}>{item.label}</div>
          <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>{item.sub}</div>
        </div>
      ))}
    </div>
  );
}

function VisualGoodInitiativeCriteria({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const criteria = [
    { icon: "✦", text: t("apply.visual.criteria1"), pal: PAL[0] },
    { icon: "✦", text: t("apply.visual.criteria2"), pal: PAL[4] },
    { icon: "✦", text: t("apply.visual.criteria3"), pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {criteria.map((c, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: "0.75rem",
          padding: "0.7rem 1rem",
          background: c.pal.bg,
          border: `1px solid ${c.pal.b}`,
          borderRadius: "0.6rem",
        }}>
          <span style={{ color: c.pal.c, fontSize: "1rem", flexShrink: 0 }}>{c.icon}</span>
          <span style={{ fontSize: "0.95rem", color: "var(--k-fg-82)" }}>{c.text}</span>
        </div>
      ))}
    </div>
  );
}

function VisualNeedTypes({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const types = [
    { label: t("apply.visual.nt1"), pal: PAL[0] },
    { label: t("apply.visual.nt2"), pal: PAL[1] },
    { label: t("apply.visual.nt3"), pal: PAL[3] },
    { label: t("apply.visual.nt4"), pal: PAL[4] },
  ];
  return (
    <div style={{ marginTop: "1.4rem" }}>
      <p style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", marginBottom: "0.65rem" }}>{t("apply.visual.needTypes")}</p>
      <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
        {types.map((tp, i) => (
          <span key={i} style={{
            padding: "0.4rem 0.95rem",
            background: tp.pal.bg,
            border: `1px solid ${tp.pal.b}`,
            borderRadius: "2rem",
            fontSize: "0.88rem",
            color: tp.pal.c,
            fontWeight: 600,
          }}>{tp.label}</span>
        ))}
      </div>
    </div>
  );
}

function VisualRoles({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const roles = [
    { role: t("apply.visual.leads"),       desc: t("apply.visual.leads.desc"),       icon: "▲", pal: PAL[0] },
    { role: t("apply.visual.coordinates"), desc: t("apply.visual.coordinates.desc"), icon: "⇄", pal: PAL[2] },
    { role: t("apply.visual.executes"),    desc: t("apply.visual.executes.desc"),    icon: "◆", pal: PAL[3] },
    { role: t("apply.visual.monitors"),    desc: t("apply.visual.monitors.desc"),    icon: "◎", pal: PAL[4] },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.65rem", marginTop: "1.4rem" }}>
      {roles.map((r, i) => (
        <div key={i} style={{
          padding: "0.85rem 1rem",
          background: r.pal.bg,
          border: `1px solid ${r.pal.b}`,
          borderRadius: "0.7rem",
          borderRight: `3px solid ${r.pal.c}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
            <span style={{ color: r.pal.c, fontSize: "0.9rem" }}>{r.icon}</span>
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>{r.role}</span>
          </div>
          <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.5 }}>{r.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualTeamTypes({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.75rem", marginTop: "1.4rem" }}>
      <div style={{
        padding: "1rem",
        background: PAL[0].bg,
        border: `1.5px solid ${PAL[0].b}`,
        borderRadius: "0.75rem",
        textAlign: "center",
      }}>
        <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>⬡</div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: PAL[0].c, marginBottom: "0.3rem" }}>{t("apply.visual.functional")}</div>
        <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)" }}>{t("apply.visual.functional.desc")}</div>
      </div>
      <div style={{
        padding: "1rem",
        background: PAL[2].bg,
        border: `1.5px solid ${PAL[2].b}`,
        borderRadius: "0.75rem",
        textAlign: "center",
      }}>
        <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>⬢</div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: PAL[2].c, marginBottom: "0.3rem" }}>{t("apply.visual.crossFunc")}</div>
        <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)" }}>{t("apply.visual.crossFunc.desc")}</div>
      </div>
    </div>
  );
}

function VisualResources({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const isMobile = useIsMobile();
  const resources = [
    { label: t("apply.visual.time"),    icon: "⏱", desc: t("apply.visual.time.desc"),    pal: PAL[0] },
    { label: t("apply.visual.people"),  icon: "👥", desc: t("apply.visual.people.desc"),  pal: PAL[1] },
    { label: t("apply.visual.tools"),   icon: "🛠", desc: t("apply.visual.tools.desc"),   pal: PAL[3] },
    { label: t("apply.visual.budget"),  icon: "﷼", desc: t("apply.visual.budget.desc"),  pal: PAL[4] },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0.65rem", marginTop: "1.4rem" }}>
      {resources.map((r, i) => (
        <div key={i} style={{
          padding: "0.85rem 1rem",
          background: r.pal.bg,
          border: `1px solid ${r.pal.b}`,
          borderRadius: "0.7rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "0.65rem",
        }}>
          <span style={{ fontSize: "1.2rem", lineHeight: 1, marginTop: "0.05rem" }}>{r.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: r.pal.c }}>{r.label}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>{r.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualBudgetTable({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const essential = [t("apply.visual.essItem1"), t("apply.visual.essItem2"), t("apply.visual.essItem3")];
  const optional  = [t("apply.visual.optItem1"), t("apply.visual.optItem2"), t("apply.visual.optItem3")];
  const essentialPal = PAL[1];
  const optionalPal  = PAL[6];
  return (
    <div style={{ marginTop: "1.4rem", borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${accent.b}` }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{ background: essentialPal.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${essentialPal.b}` }}>
          <span style={{ color: essentialPal.c, fontWeight: 700, fontSize: "0.88rem" }}>{t("apply.visual.essential")}</span>
        </div>
        <div style={{ background: optionalPal.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${optionalPal.b}` }}>
          <span style={{ color: optionalPal.c, fontWeight: 700, fontSize: "0.88rem" }}>{t("apply.visual.nonEssential")}</span>
        </div>
        {essential.map((item, i) => (
          <>
            <div key={`e-${i}`} style={{
              padding: "0.55rem 1rem",
              background: i % 2 === 0 ? essentialPal.bg : "transparent",
              borderTop: `1px solid ${essentialPal.b}`,
              fontSize: "0.85rem", color: "var(--k-fg-82)",
            }}>{item}</div>
            <div key={`o-${i}`} style={{
              padding: "0.55rem 1rem",
              background: i % 2 === 0 ? optionalPal.bg : "transparent",
              borderTop: `1px solid ${optionalPal.b}`,
              fontSize: "0.85rem", color: "var(--k-fg-60)",
            }}>{optional[i]}</div>
          </>
        ))}
      </div>
      <div style={{
        padding: "0.55rem 1rem",
        background: accent.bg,
        borderTop: `1px solid ${accent.b}`,
        fontSize: "0.8rem",
        color: accent.c,
        textAlign: "center",
        fontWeight: 600,
      }}>
        {t("apply.visual.budgetHint")}
      </div>
    </div>
  );
}

function VisualCommunicationFlow({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const steps = [
    { text: t("apply.visual.comm1"), pal: PAL[0] },
    { text: t("apply.visual.comm2"), pal: PAL[3] },
    { text: t("apply.visual.comm3"), pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", alignItems: "center", gap: "0", flexWrap: "wrap" }}>
      {steps.map((step, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: "1 1 auto" }}>
          <div style={{
            flex: 1,
            padding: "0.7rem 0.85rem",
            background: step.pal.bg,
            border: `1px solid ${step.pal.b}`,
            borderRadius: "0.6rem",
            textAlign: "center",
            fontSize: "0.85rem",
            color: "var(--k-fg-82)",
            fontWeight: 500,
            minWidth: 90,
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%",
              background: step.pal.c, color: "#fff",
              fontSize: "0.72rem", fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 0.35rem",
            }}>{i + 1}</div>
            {step.text}
          </div>
          {i < steps.length - 1 && (
            <div style={{ padding: "0 0.3rem", color: "var(--k-fg-25)", fontSize: "1rem", flexShrink: 0 }}>‹</div>
          )}
        </div>
      ))}
    </div>
  );
}

function VisualTimeline({ accent }: { accent: PalEntry }) {
  const { t } = useLanguage();
  const stages = [
    { label: t("apply.visual.tl1.label"), sub: t("apply.visual.tl1.sub"), pal: PAL[0] },
    { label: t("apply.visual.tl2.label"), sub: t("apply.visual.tl2.sub"), pal: PAL[3] },
    { label: t("apply.visual.tl3.label"), sub: t("apply.visual.tl3.sub"), pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0" }}>
      {stages.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch", gap: "0.75rem" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20 }}>
            <div style={{
              width: 16, height: 16, borderRadius: "50%",
              background: s.pal.c, flexShrink: 0,
              border: "2px solid var(--k-bg)",
              boxShadow: `0 0 0 2px ${s.pal.b}`,
              marginTop: "0.7rem",
            }} />
            {i < stages.length - 1 && (
              <div style={{ flex: 1, width: 1.5, background: "var(--k-border)", margin: "4px 0" }} />
            )}
          </div>
          <div style={{ flex: 1, paddingBottom: "0.75rem" }}>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: s.pal.c, paddingTop: "0.55rem" }}>{s.label}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>{s.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SlideVisual({ type, accent }: { type: string; accent: PalEntry }) {
  if (type === "initiative-pillars")      return <VisualInitiativePillars accent={accent} />;
  if (type === "good-initiative-criteria") return <VisualGoodInitiativeCriteria accent={accent} />;
  if (type === "need-types")              return <VisualNeedTypes accent={accent} />;
  if (type === "roles")                   return <VisualRoles accent={accent} />;
  if (type === "team-types")              return <VisualTeamTypes accent={accent} />;
  if (type === "resources")              return <VisualResources accent={accent} />;
  if (type === "budget-table")           return <VisualBudgetTable accent={accent} />;
  if (type === "communication-flow")     return <VisualCommunicationFlow accent={accent} />;
  if (type === "timeline")               return <VisualTimeline accent={accent} />;
  return null;
}

// ─── Slide stepper (dot progress indicator for slides view) ───────────────────

function SlideStepper({
  slides,
  currentIdx,
  onGoTo,
}: {
  slides: Slide[];
  currentIdx: number;
  onGoTo: (idx: number) => void;
}) {
  const { dir } = useLanguage();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [tipVisible, setTipVisible] = useState(false);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = slides.length;

  function dotColor(i: number): string {
    if (i <= currentIdx) return "#1aabb5";
    return "var(--k-border)";
  }
  function segColor(i: number): string {
    return i + 1 <= currentIdx ? "#1aabb5" : "var(--k-border)";
  }
  function rp(i: number) { return (i / (n - 1)) * 100; }

  function showTip(idx: number) {
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    setHoverIdx(idx);
    requestAnimationFrame(() => setTipVisible(true));
  }
  function hideTip() {
    setTipVisible(false);
    fadeTimer.current = setTimeout(() => setHoverIdx(null), 200);
  }

  return (
    <div
      style={{ width: "100%", maxWidth: 720, position: "relative", height: 24, marginBottom: "1.25rem", overflow: "visible" }}
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={hideTip}
    >
      {/* Background track */}
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 1.5, background: "var(--k-border)", transform: "translateY(-50%)", borderRadius: 2 }} />

      {/* Colored segments */}
      {Array.from({ length: n - 1 }, (_, i) => {
        const r = rp(i), w = rp(i + 1) - r, destIdx = i + 1;
        return (
          <div
            key={`seg-${i}`}
            onClick={() => onGoTo(destIdx)}
            onMouseEnter={() => showTip(destIdx)}
            style={{
              position: "absolute", top: "50%",
              right: `calc(${r}% + 5px)`, width: `calc(${w}% - 10px)`,
              height: 12, transform: "translateY(-50%)",
              cursor: "pointer", zIndex: 1,
              display: "flex", alignItems: "center",
            }}
          >
            <div style={{ width: "100%", height: 1.5, background: segColor(i), borderRadius: 2, transition: "background 0.3s ease" }} />
          </div>
        );
      })}

      {/* Dots */}
      {slides.map((_, i) => {
        const r = rp(i), isCurrent = i === currentIdx, col = dotColor(i);
        const isHov = hoverIdx === i;
        return (
          <div
            key={`dot-${i}`}
            onClick={() => onGoTo(i)}
            onMouseEnter={() => showTip(i)}
            style={{
              position: "absolute", top: "50%", right: `${r}%`,
              transform: "translate(50%, -50%)",
              width: isCurrent ? 10 : isHov ? 9 : 6,
              height: isCurrent ? 10 : isHov ? 9 : 6,
              borderRadius: "50%", background: col,
              cursor: "pointer", zIndex: 2,
              transition: "all 0.18s ease",
              boxShadow: isCurrent ? `0 0 0 3px ${col}40` : "none",
            }}
          />
        );
      })}

      {/* Tooltip */}
      {hoverIdx !== null && (
        <div style={{
          position: "fixed",
          left: mousePos.x,
          top: mousePos.y - 12,
          transform: "translate(-50%, -100%)",
          opacity: tipVisible ? 1 : 0,
          transition: "opacity 0.18s ease",
          background: "var(--k-bg-card)",
          border: "1px solid var(--k-border)",
          borderRadius: "0.55rem",
          padding: "0.38rem 0.75rem",
          fontSize: "0.72rem", color: "var(--k-fg-82)",
          maxWidth: 240, lineHeight: 1.55,
          pointerEvents: "none", zIndex: 9999,
          boxShadow: "0 4px 16px rgba(0,0,0,0.28)",
          direction: dir, whiteSpace: "normal",
        }}>
          <span style={{ color: "#1aabb5", fontWeight: 700, marginInlineEnd: "0.3rem" }}>
            {String(hoverIdx + 1).padStart(2, "0")}
          </span>
          {slides[hoverIdx].title}
        </div>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function ApplyPage() {
  const { t, dir } = useLanguage();
  const [location, navigate] = useLocation();
  const view: "intro" | "slides" = location.includes("intro-slides") ? "slides" : "intro";
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [animating, setAnimating] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const slideRef = useRef<HTMLDivElement>(null);
  const SLIDES = getSlides(t);
  const INTRO_CARDS = getIntroCards(t);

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
  const isLast = slideIdx === SLIDES.length - 1;

  function goTo(idx: number, dir: "next" | "prev") {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setSlideIdx(idx);
      setAnimating(false);
    }, 220);
  }

  function handleCheck(id: string, val: boolean) {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div
      dir={dir}
      style={{
        ...(view === "slides"
          ? { height: "100vh", overflow: "hidden", display: "flex", flexDirection: "column" }
          : { minHeight: "100vh" }
        ),
        background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", color: "var(--k-fg)",
      }}
    >
      {/* ── Header — Navbar for intro, SlideHeader for slides ── */}
      {view === "intro" ? (
        <Navbar />
      ) : (
        <SlideHeader backHref="/apply" title={t("apply.title")} />
      )}
      {/* ════════════════ INTRO VIEW ════════════════ */}
      {view === "intro" && (
        <div>
          {/* Hero */}
          <div
            style={{ position: "relative", overflow: "hidden", paddingTop: "clamp(3rem, 8vh, 6rem)", paddingBottom: "clamp(3rem, 8vh, 5rem)", textAlign: "center" }}
            className="pt-[32.6px] pb-[32.6px]">
            <svg aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.7 }} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="rg-b" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-p" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-purple)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-purple)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-g" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-a" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-amber)" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="var(--k-c-amber)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="600" cy="280" rx="520" ry="250" fill="url(#rg-b)" />
              <ellipse cx="200" cy="180" rx="220" ry="160" fill="url(#rg-p)" />
              <ellipse cx="1000" cy="400" rx="220" ry="160" fill="url(#rg-g)" />
              <ellipse cx="900" cy="100" rx="160" ry="100" fill="url(#rg-a)" />
              {Array.from({ length: 10 }).map((_, row) =>
                Array.from({ length: 20 }).map((_, col) => {
                  const colors = ["var(--k-c-blue)", "var(--k-c-purple)", "var(--k-c-teal)", "var(--k-c-amber)", "var(--k-c-orange)", "var(--k-c-pink)"];
                  return (
                    <circle key={`${row}-${col}`} cx={col * 65 + 30} cy={row * 65 + 30} r="1.2" fill={colors[(row + col) % colors.length]} opacity={0.13} />
                  );
                })
              )}
              <circle cx="600" cy="300" r="180" stroke="var(--k-c-blue)" strokeWidth="0.7" fill="none" opacity="0.15" strokeDasharray="4 10">
                <animateTransform attributeName="transform" type="rotate" from="0 600 300" to="360 600 300" dur="60s" repeatCount="indefinite" />
              </circle>
              <circle cx="600" cy="300" r="280" stroke="var(--k-c-purple)" strokeWidth="0.5" fill="none" opacity="0.1" strokeDasharray="6 14">
                <animateTransform attributeName="transform" type="rotate" from="360 600 300" to="0 600 300" dur="90s" repeatCount="indefinite" />
              </circle>
            </svg>
            <div style={{ position: "relative", zIndex: 2, maxWidth: 680, margin: "0 auto", padding: "0 1.5rem" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                background: "var(--k-teal-10)", border: "1px solid rgba(26,171,181,0.25)",
                borderRadius: "2rem", padding: "0.35rem 1rem", marginBottom: "1.75rem",
              }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                <span style={{ fontSize: "0.8rem", color: "var(--k-teal)", fontWeight: 600, letterSpacing: "0.04em" }}>
                  {t("apply.badge")}
                </span>
              </div>
              <h1 style={{
                fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: "clamp(2.2rem, 5vw, 3.4rem)", fontWeight: 700, color: "var(--k-fg)",
                lineHeight: 1.2, margin: "0 0 1.25rem",
              }}>{t("apply.heroTitle")}</h1>
              <p style={{ fontSize: "clamp(1rem, 1.8vw, 1.15rem)", color: "var(--k-fg-muted)", lineHeight: 1.85, margin: "0 0 2.25rem", maxWidth: 560, marginInline: "auto" }}>
                {t("apply.heroDesc")}
              </p>
              <div style={{ display: "inline-flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  onClick={() => navigate("/apply/intro-slides")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.6rem",
                    background: "var(--k-btn-primary-bg)", color: "var(--k-btn-primary-fg)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "1.02rem", fontWeight: 600,
                    padding: "0.85rem 2.2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)", cursor: "pointer",
                    boxShadow: "0 4px 24px rgba(17,95,102,0.4)",
                    transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.filter = "brightness(1.15)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  {t("apply.startBtn")}
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  onClick={() => navigate("/regulations")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.55rem",
                    background: "transparent", color: "var(--k-teal)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "1.02rem", fontWeight: 600,
                    padding: "0.85rem 2.2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)", cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                    <path d="M3 2h6l3 3v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
                    <path d="M9 2v3h3M5 8h5M5 10.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  {t("apply.regsBtn")}
                </button>
              </div>
            </div>
          </div>

          <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 1.5rem", borderTop: "1px solid var(--k-border)" }} />

          {/* Cards */}
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "3rem 1.5rem 4rem" }}>
            <p style={{ textAlign: "center", fontSize: "0.88rem", color: "var(--k-fg-faint)", letterSpacing: "0.1em", fontWeight: 500, marginBottom: "2rem", textTransform: "uppercase" }}>
              {t("apply.cardsLabel")}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1.1rem" }}>
              {INTRO_CARDS.map((card, i) => {
                const cp = PAL[card.palIdx];
                return (
                  <div
                    key={i}
                    style={{ background: cp.bg, border: `1px solid ${cp.b}`, borderRadius: "1rem", padding: "1.5rem 1.25rem", transition: "all 0.2s ease", color: cp.c }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.filter = "brightness(1.08)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.filter = "none"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
                  >
                    <div style={{ marginBottom: "0.9rem", color: cp.c }}>{card.icon}</div>
                    <h3 style={{ fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif", fontSize: "1rem", fontWeight: 700, color: cp.c, margin: "0 0 0.4rem" }}>{card.title}</h3>
                    <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: 0 }}>{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* ════════════════ SLIDES VIEW ════════════════ */}
      {view === "slides" && (
        <div style={{
          flex: 1, overflow: "hidden",
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "0.65rem 1.25rem 2rem",
        }}>
          {(() => {
            const accent = PAL[slideIdx % PAL.length];
            return (
              <>
          {/* Slide stepper */}
          <div style={{ width: "100%", maxWidth: 720, flexShrink: 0, paddingTop: "0.75rem" }}>
            <SlideStepper
              slides={SLIDES}
              currentIdx={slideIdx}
              onGoTo={(idx) => goTo(idx, idx > slideIdx ? "next" : "prev")}
            />
          </div>

          {/* Slide card */}
          <div
            ref={slideRef}
            style={{
              width: "100%", maxWidth: 720,
              background: "var(--k-bg-card)",
              borderRadius: "1.25rem",
              border: "1px solid var(--k-border)",
              boxShadow: "0 8px 48px rgba(0,0,0,0.22), 0 2px 12px rgba(26,171,181,0.05)",
              height: "clamp(320px, 54vh, 520px)",
              flexShrink: 0,
              overflow: "hidden",
              display: "flex", flexDirection: "column",
              opacity: animating ? 0 : 1,
              transform: animating ? `translateX(${direction === "next" ? "20px" : "-20px"})` : "translateX(0)",
              transition: "opacity 0.2s ease, transform 0.2s ease",
            }}
          >
            <div style={{
              flex: 1, overflowY: "auto", minHeight: 0,
              padding: "clamp(1.75rem, 4vw, 2.75rem)",
            }}>
            {/* Slide number badge */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.5rem" }}>
              <span style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "rgba(17,95,102,0.10)", border: "1.5px solid rgba(17,95,102,0.30)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.8rem", fontWeight: 700, color: "#115F66", flexShrink: 0,
              }}>
                {String(currentSlide.num).padStart(2, "0")}
              </span>
              <div style={{ height: 1.5, flex: 1, background: "rgba(17,95,102,0.12)", borderRadius: 1 }} />
            </div>

            {/* Title */}
            <h2 style={{
              fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
              fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 700, color: "var(--k-fg)",
              lineHeight: 1.3, margin: "0 0 1.25rem",
            }}>
              {currentSlide.title}
            </h2>

            {/* Body paragraphs */}
            {currentSlide.paragraphs.map((p, i) => (
              <p key={i} style={{ fontSize: "clamp(0.95rem, 1.6vw, 1.05rem)", color: "var(--k-fg-82)", lineHeight: 1.85, margin: "0 0 0.85rem" }}>
                {p}
              </p>
            ))}

            {/* Reflection questions */}
            {currentSlide.questions && (
              <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <p style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", margin: "0 0 0.3rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>{t("apply.reflections")}</p>
                {currentSlide.questions.map((q, qi) => {
                  const qp = PAL[(slideIdx + qi) % PAL.length];
                  return (
                    <div key={qi} style={{
                      display: "flex", alignItems: "flex-start", gap: "0.65rem",
                      padding: "0.8rem 1rem",
                      background: qp.bg,
                      border: `1px solid ${qp.b}`,
                      borderRadius: "0.65rem",
                    }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: "50%",
                        background: qp.c,
                        color: "#fff", fontSize: "0.75rem", fontWeight: 700,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, marginTop: "0.05rem",
                      }}>{qi + 1}</span>
                      <span style={{ fontSize: "0.93rem", color: "var(--k-fg-muted)", lineHeight: 1.65 }}>{q}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Slide-specific visual */}
            {currentSlide.visual && <SlideVisual type={currentSlide.visual} accent={accent} />}

            {/* Checkbox interactive (slide 10 only) */}
            {currentSlide.interactive && (
              <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {currentSlide.interactive.map((field) => (
                  <label
                    key={field.id}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      cursor: "pointer", padding: "0.75rem 1rem",
                      borderRadius: "0.6rem",
                      border: `1.5px solid ${answers[field.id] ? "rgba(26,171,181,0.45)" : "rgba(17,95,102,0.2)"}`,
                      background: answers[field.id] ? "rgba(26,171,181,0.08)" : "rgba(17,95,102,0.04)",
                      transition: "all 0.18s ease", userSelect: "none",
                    }}
                    onClick={() => handleCheck(field.id, !answers[field.id])}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: 5,
                      border: `2px solid ${answers[field.id] ? "var(--k-teal)" : "var(--k-fg-25)"}`,
                      background: answers[field.id] ? "var(--k-teal)" : "transparent",
                      flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.15s ease",
                    }}>
                      {answers[field.id] && (
                        <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                          <path d="M1 4.5L4 7.5L10 1" stroke="var(--k-bg)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: "0.97rem", color: answers[field.id] ? "var(--k-fg)" : "var(--k-fg-muted)", fontWeight: answers[field.id] ? 600 : 400 }}>
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {/* Last slide CTA */}
            {isLast && (
              <div style={{
                marginTop: "2rem", padding: "1.5rem",
                background: "rgba(17,95,102,0.07)",
                borderRadius: "1rem", border: "1px solid rgba(17,95,102,0.20)", textAlign: "center",
              }}>
                <p style={{ fontSize: "0.95rem", color: "var(--k-fg-muted)", margin: "0 0 1.1rem", lineHeight: 1.7, fontWeight: 500 }}>
                  {t("apply.readyMsg")}
                </p>
                <a
                  href="/submit"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.5rem",
                    background: "var(--k-btn-primary-bg)", color: "var(--k-btn-primary-fg)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontWeight: 700, fontSize: "1.02rem",
                    padding: "0.8rem 2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)",
                    textDecoration: "none", transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.filter = "brightness(1.15)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.filter = "none"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; }}
                >
                  {t("apply.submitBtn")}
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            )}
            </div>
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1.5rem", width: "100%", maxWidth: 720, justifyContent: "space-between", flexShrink: 0 }}>
            <button
              onClick={() => slideIdx > 0 && goTo(slideIdx - 1, "prev")}
              disabled={slideIdx === 0}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "transparent",
                border: "1.5px solid", borderColor: slideIdx === 0 ? "var(--k-border-weak)" : "rgba(17,95,102,0.40)",
                color: slideIdx === 0 ? "var(--k-fg-25)" : "#115F66",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600,
                padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
                cursor: slideIdx === 0 ? "default" : "pointer", transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { if (slideIdx > 0) { (e.currentTarget as HTMLButtonElement).style.borderColor = "#115F66"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(17,95,102,0.06)"; } }}
              onMouseLeave={e => { if (slideIdx > 0) { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(17,95,102,0.40)"; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; } }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("apply.prev")}
            </button>

            <span style={{ fontSize: "0.78rem", color: "var(--k-fg-25)" }}>
              {t("apply.keyHint")}
            </span>

            <button
              onClick={() => !isLast && goTo(slideIdx + 1, "next")}
              disabled={isLast}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: isLast ? "var(--k-border-weak)" : "#115F66",
                border: "none",
                color: isLast ? "var(--k-fg-25)" : "#fff",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600,
                padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
                cursor: isLast ? "default" : "pointer", transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { if (!isLast) (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.12)"; }}
              onMouseLeave={e => { if (!isLast) (e.currentTarget as HTMLButtonElement).style.filter = "none"; }}
            >
              {t("apply.next")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
