// =============================================================================
//  ScrollStorySection — photo hero with scroll-driven zoom in/out
//
//  Layout (redesigned):
//  ┌─ outer wrapper ─ height: 500vh ─────────────────────────────────────────┐
//  │  ┌─ sticky stage ─ position:sticky top:0 height:100vh ────────────────┐│
//  │  │  <img>  (hero photo, GSAP animates scale + translate on scroll)    ││
//  │  │  <panels inset:0>                                                   ││
//  │  │    • tag  — top-right corner                                        ││
//  │  │    • heading + body — bottom of viewport (large display type)       ││
//  │  │    • CTA button on last step                                        ││
//  │  │  <progress bar>                                                     ││
//  │  └────────────────────────────────────────────────────────────────────┘│
//  └─────────────────────────────────────────────────────────────────────────┘
// =============================================================================

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ─── Story steps ──────────────────────────────────────────────────────────────

const STEPS = [
  {
    num: "01",
    tag: "الرؤية",
    heading: "طموح بلا حدود",
    body: "قسم المبادرات الطلابية منصةٌ تُمكِّن طلاب KFUPM من تحويل أفكارهم إلى واقع ملموس يخدم المجتمع والوطن.",
    accent: "#63B3ED",
  },
  {
    num: "02",
    tag: "المبادرات",
    heading: "أفكار تُلهم المجتمع",
    body: "أكثر من ٥٠ مبادرة طلابية نشطة — من البرامج التقنية إلى المشاريع الاجتماعية — كل مبادرة تبدأ بفكرة جريئة.",
    accent: "#9F7AEA",
  },
  {
    num: "03",
    tag: "الأثر",
    heading: "مجتمع يُبنى معاً",
    body: "آلاف الطلاب المستفيدين وشراكات مع القطاعين الحكومي والخاص وأثرٌ يمتد خارج أسوار الجامعة.",
    accent: "#1AABB5",
  },
  {
    num: "04",
    tag: "الانضمام",
    heading: "انضم وكن جزءاً من الأثر",
    body: "قدّم مبادرتك اليوم وابدأ رحلتك مع فريق متخصص يدعمك في كل خطوة — من الفكرة إلى التنفيذ.",
    accent: "#ED8936",
  },
];

// ─── Main component ────────────────────────────────────────────────────────────

export default function ScrollStorySection() {
  const outerRef  = useRef<HTMLDivElement>(null);
  const stageRef  = useRef<HTMLDivElement>(null);
  const photoRef  = useRef<HTMLImageElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef    = useRef<HTMLDivElement>(null);

  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    const photo = photoRef.current;
    if (!outer || !stage || !photo) return;

    const panels = panelRefs.current.filter(Boolean) as HTMLDivElement[];

    // Panels now cover inset:0, no yPercent centering needed
    gsap.set(panels, { yPercent: 0 });

    // ── GSAP timeline (scrubbed by ScrollTrigger) ──────────────────────────
    const tl = gsap.timeline({ paused: true });

    // ── Text panels ────────────────────────────────────────────────────────
    tl.fromTo(panels[0], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.0)
      .to(panels[0], { opacity: 0, y: -20, duration: 0.06, ease: "power1.in" }, 0.22)

      .fromTo(panels[1], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.26)
      .to(panels[1], { opacity: 0, y: -20, duration: 0.06, ease: "power1.in" }, 0.48)

      .fromTo(panels[2], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.50)
      .to(panels[2], { opacity: 0, y: -20, duration: 0.06, ease: "power1.in" }, 0.72)

      .fromTo(panels[3], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.74)
      .to(panels[3], { opacity: 0, y: -20, duration: 0.06, ease: "power1.in" }, 0.96)
      .to({}, { duration: 0.04 }, 1.0);

    // ── Photo zoom ────────────────────────────────────────────────────────
    tl.fromTo(
      photo,
      { scale: 1.0, xPercent: 0, yPercent: 0 },
      { scale: 1.28, xPercent: -3, yPercent: -2, duration: 0.25, ease: "power1.inOut" },
      0.0,
    )
      .to(photo, { scale: 1.05, xPercent: 2, yPercent: 1, duration: 0.25, ease: "power1.inOut" }, 0.25)
      .to(photo, { scale: 1.32, xPercent: -2, yPercent: -3, duration: 0.25, ease: "power1.inOut" }, 0.50)
      .to(photo, { scale: 1.08, xPercent: 0, yPercent: 0, duration: 0.25, ease: "power1.inOut" }, 0.75);

    // ── ScrollTrigger ──────────────────────────────────────────────────────
    const navbar = document.querySelector("header") as HTMLElement | null;
    const navH   = navbar ? navbar.getBoundingClientRect().height : 62;

    const st = ScrollTrigger.create({
      trigger: outer,
      start:   `top ${navH}px`,
      end:     "bottom bottom",
      scrub:   1.2,
      animation: tl,
      onUpdate: (self) => {
        if (barRef.current) {
          barRef.current.style.width = `${self.progress * 100}%`;
        }
        const idx = Math.min(
          Math.floor(self.progress * STEPS.length),
          STEPS.length - 1,
        );
        setActiveStep(idx);
        document.querySelectorAll<HTMLElement>(".ss-dot").forEach((d, i) => {
          d.style.background = i === idx ? "#1AABB5" : "rgba(255,255,255,0.22)";
          d.style.transform  = i === idx ? "scale(1.6)" : "scale(1)";
        });
      },
    });

    return () => {
      st.kill();
      tl.kill();
    };
  }, []);

  const accent = STEPS[activeStep]?.accent ?? "#0FA3B1";

  return (
    <div
      ref={outerRef}
      style={{ position: "relative", height: "500vh" }}
    >
      {/* ── Sticky viewport ── */}
      <div
        ref={stageRef}
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          background: "var(--k-bg)",
        }}
      >
        {/* ── Hero photo ── */}
        <img
          ref={photoRef}
          src="/hero-photo.jpg"
          alt=""
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 60%",
            transformOrigin: "center center",
            willChange: "transform",
          }}
        />

        {/* ── Bottom-heavy gradient for text legibility ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(4,9,10,0.90) 0%, rgba(4,9,10,0.55) 35%, rgba(4,9,10,0.18) 62%, transparent 85%)",
            pointerEvents: "none",
          }}
        />

        {/* ── Accent tint per step ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at 50% 90%, ${accent}22 0%, transparent 60%)`,
            transition: "background 0.8s ease",
            pointerEvents: "none",
          }}
        />

        {/* ── Vignette edges ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, transparent 50%, rgba(4,9,10,0.55) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* ── Story text panels (each covers the full stage) ── */}
        {STEPS.map((step, i) => (
          <div
            key={i}
            ref={(el) => { panelRefs.current[i] = el; }}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              direction: "rtl",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: "clamp(4rem,8vh,6rem) clamp(1.5rem,5vw,4.5rem) clamp(7rem,14vh,11rem)",
              pointerEvents: "none",
            }}
          >
            {/* Heading + body + tag — bottom */}
            <div>
              {/* Tag — sits right above the heading */}
              <div style={{ display: "inline-flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.85rem" }}>
                <span style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: step.accent,
                  boxShadow: `0 0 10px 2px ${step.accent}99`,
                  display: "block",
                  flexShrink: 0,
                }} />
                <span style={{
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "1rem",
                  letterSpacing: "0.10em",
                  color: step.accent,
                  fontWeight: 600,
                  textShadow: `0 0 14px ${step.accent}66`,
                }}>
                  {step.num} — {step.tag}
                </span>
              </div>

              <h2 style={{
                fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: "clamp(2.8rem, 7vw, 6.2rem)",
                fontWeight: 700,
                color: "#FFFFFF",
                lineHeight: 1.0,
                margin: "0 0 1.1rem",
                textShadow: "0 2px 32px rgba(0,0,0,0.75)",
                letterSpacing: "-0.01em",
              }}>
                {step.heading}
              </h2>

              <p style={{
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "clamp(0.95rem, 1.6vw, 1.12rem)",
                color: "rgba(255,255,255,0.80)",
                lineHeight: 1.78,
                margin: 0,
                maxWidth: "52ch",
                textShadow: "0 1px 10px rgba(0,0,0,0.6)",
              }}>
                {step.body}
              </p>

              {i === 3 && (
                <a
                  href="/apply"
                  style={{
                    display: "inline-block",
                    marginTop: "1.75rem",
                    padding: "0.8rem 2.4rem",
                    background: "rgba(17,95,102,0.85)",
                    backdropFilter: "blur(8px)",
                    color: "#ECE0C7",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    borderRadius: "2rem",
                    textDecoration: "none",
                    border: "1px solid rgba(26,171,181,0.45)",
                    boxShadow: "0 4px 28px rgba(17,95,102,0.60), 0 0 0 0 rgba(26,171,181,0)",
                    transition: "transform 0.18s ease, box-shadow 0.18s ease",
                    pointerEvents: "auto",
                    cursor: "pointer",
                    animation: "cta-glow-pulse 2.6s ease-in-out infinite",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.transform = "scale(1.05)";
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 8px 36px rgba(17,95,102,0.80), 0 0 28px 8px rgba(26,171,181,0.30)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.transform = "scale(1)";
                    (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 4px 28px rgba(17,95,102,0.60), 0 0 0 0 rgba(26,171,181,0)";
                  }}
                >
                  قدم الآن!
                </a>
              )}
            </div>
          </div>
        ))}

        {/* ── Side progress dots ── */}
        <div style={{
          position: "absolute",
          left: "1.4rem",
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: "0.55rem",
        }}>
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="ss-dot"
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.22)",
                transition: "transform 0.3s ease, background 0.3s ease",
              }}
            />
          ))}
        </div>

        {/* ── Bottom progress bar ── */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "rgba(255,255,255,0.10)",
        }}>
          <div
            ref={barRef}
            style={{
              height: "100%",
              width: "0%",
              background: "linear-gradient(to left, #115F66, #1AABB5)",
              transition: "background 0.6s ease",
            }}
          />
        </div>
      </div>
    </div>
  );
}
