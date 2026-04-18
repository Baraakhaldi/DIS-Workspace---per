import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

import { BlockRenderer } from "@/components/block-renderer";
import ScrollStorySection from "@/components/scroll-story-section";
import { AmbientBlobs } from "@/components/ambient-blobs";
import { Navbar } from "@/components/Navbar";
import { useTheme } from "@/lib/theme-context";
import { fetchSlides } from "@/lib/api";
import type { Slide, SlidePage } from "@/types/blocks";

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
];

function slugify(text: string): string {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "page";
}

const slideVariants = {
  enter: (d: number) => ({ opacity: 0, y: d > 0 ? 30 : -30 }),
  center: { opacity: 1, y: 0 },
  exit: (d: number) => ({ opacity: 0, y: d > 0 ? -16 : 16 }),
};

/* ── Theme-aware ambient background ─────────────────────────── */
function AmbientBackground() {
  const { isDark } = useTheme();

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden style={{ zIndex: 0 }}>

      {/* Base fill — always present, CSS-transitions with the theme class */}
      <div className="absolute inset-0" style={{ background: "var(--k-bg)" }} />

      {/* ── LIGHT mode overlay — fades out when dark ── */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isDark ? 0 : 1,
          transition: "opacity 0.45s ease",
          background: "radial-gradient(ellipse at 30% 20%, rgba(17,95,102,0.06) 0%, transparent 60%)",
          pointerEvents: "none",
        }}
      />

      {/* ── DARK mode layer — fades out when light ── */}
      <div
        className="absolute inset-0"
        style={{
          opacity: isDark ? 1 : 0,
          transition: "opacity 0.45s ease",
          pointerEvents: "none",
        }}
      >
        {/* CSS-animated gaussian blobs */}
        <AmbientBlobs />

        {/* SVG orbital + radial glow layer */}
        <svg
          aria-hidden
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.65 }}
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="hbg-blue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hbg-purple" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-purple)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="var(--k-c-purple)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hbg-teal" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.20" />
              <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hbg-amber" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-amber)" stopOpacity="0.13" />
              <stop offset="100%" stopColor="var(--k-c-amber)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hbg-indigo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-indigo)" stopOpacity="0.14" />
              <stop offset="100%" stopColor="var(--k-c-indigo)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="720" cy="380" rx="620" ry="340" fill="url(#hbg-blue)" />
          <ellipse cx="180" cy="200" rx="280" ry="220" fill="url(#hbg-purple)" />
          <ellipse cx="1260" cy="500" rx="280" ry="210" fill="url(#hbg-teal)" />
          <ellipse cx="1050" cy="120" rx="210" ry="140" fill="url(#hbg-amber)" />
          <ellipse cx="300" cy="700" rx="240" ry="180" fill="url(#hbg-indigo)" />
          {Array.from({ length: 12 }).map((_, row) =>
            Array.from({ length: 22 }).map((_, col) => {
              const dotColors = ["var(--k-c-blue)", "var(--k-c-purple)", "var(--k-c-teal)", "var(--k-c-amber)", "var(--k-c-orange)", "var(--k-c-pink)"];
              return (
                <circle key={`${row}-${col}`} cx={col * 68 + 34} cy={row * 76 + 38} r="1.3" fill={dotColors[(row + col) % dotColors.length]} opacity={0.12} />
              );
            })
          )}
          <circle cx="720" cy="450" r="220" stroke="var(--k-c-blue)" strokeWidth="0.8" fill="none" opacity="0.18" strokeDasharray="5 12">
            <animateTransform attributeName="transform" type="rotate" from="0 720 450" to="360 720 450" dur="70s" repeatCount="indefinite" />
          </circle>
          <circle cx="720" cy="450" r="350" stroke="var(--k-c-purple)" strokeWidth="0.5" fill="none" opacity="0.12" strokeDasharray="7 16">
            <animateTransform attributeName="transform" type="rotate" from="360 720 450" to="0 720 450" dur="110s" repeatCount="indefinite" />
          </circle>
          <circle cx="720" cy="450" r="480" stroke="var(--k-c-teal)" strokeWidth="0.4" fill="none" opacity="0.09" strokeDasharray="9 20">
            <animateTransform attributeName="transform" type="rotate" from="0 720 450" to="360 720 450" dur="150s" repeatCount="indefinite" />
          </circle>
        </svg>

        {/* Additional framer-motion soft glows */}
        <motion.div
          className="absolute rounded-full"
          style={{ width: 900, height: 900, top: "-30%", left: "-22%", background: "radial-gradient(circle, rgba(17,95,102,0.14) 0%, transparent 60%)", filter: "blur(120px)" }}
          animate={{ x: [0, 30, -18, 0], y: [0, -22, 16, 0], scale: [1, 1.05, 0.96, 1] }}
          transition={{ duration: 11, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
        />
        <motion.div
          className="absolute rounded-full"
          style={{ width: 700, height: 700, bottom: "-18%", right: "-14%", background: "radial-gradient(circle, rgba(26,171,181,0.10) 0%, transparent 60%)", filter: "blur(130px)" }}
          animate={{ x: [0, -28, 12, 0], y: [0, 20, -12, 0], scale: [1, 0.95, 1.04, 1] }}
          transition={{ duration: 9, ease: "easeInOut", repeat: Infinity, repeatType: "mirror", delay: 2.2 }}
        />

        {/* Film grain */}
        <div
          className="absolute inset-0"
          style={{ opacity: 0.055, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`, backgroundSize: "180px 180px", animation: "grain-shift 0.18s steps(1) infinite" }}
        />

        {/* Top vignette */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(4,9,10,0.5) 0%, transparent 20%, rgba(4,9,10,0.25) 100%)" }} />

        {/* Waveform */}
        <div aria-hidden style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "flex-end", gap: 3, height: 48, pointerEvents: "none", opacity: 0.22 }}>
          {[0.4,0.7,1,0.6,1.4,0.9,1.6,1.2,0.8,1.5,1,0.6,1.3,0.9,1.1,0.5,1.4,0.8,1,0.6,0.4,0.9,1.3,0.7,0.5,1.1,0.8,1.4,0.6,1].map((h, i) => (
            <div key={i} style={{ width: 3, height: `${h * 28}px`, borderRadius: 2, background: "var(--k-teal)", animation: `waveform-pulse ${1.2 + (i % 5) * 0.18}s ease-in-out infinite`, animationDelay: `${(i * 0.07) % 1}s` }} />
          ))}
        </div>
      </div>

    </div>
  );
}

/* ── Hero text — cream on dark ──────────────────────────────── */
function HeroText() {
  const controls = useAnimation();

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    async function run() {
      await controls.start({
        opacity: 1,
        filter: "blur(0px)",
        scale: 1,
        transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.3 },
      });
      if (!prefersReduced) {
        controls.start({
          opacity: [1, 0.9, 1],
          scale: [1, 1.008, 1],
          transition: { duration: 5, ease: "easeInOut", repeat: Infinity, repeatType: "loop" },
        });
      }
    }

    run();
  }, [controls]);

  return (
    <motion.h1
      initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
      animate={controls}
      style={{
        fontFamily: "'KFUPM Display', sans-serif",
        fontWeight: 700,
        fontSize: "clamp(2.2rem, 5vw, 4rem)",
        color: "var(--k-fg)",
        lineHeight: 1,
        letterSpacing: "-0.02em",
        maxWidth: 640,
      }}
    >
      الدليل
      <br />
      <motion.span
        style={{ color: "var(--k-teal)", display: "block" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        التفاعلي
      </motion.span>
    </motion.h1>
  );
}


export default function Home() {
  const [location, setLocation] = useLocation();
  const { isDark } = useTheme();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState<number | null>(null);
  const [forwardTarget, setForwardTarget] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [subPageDirection, setSubPageDirection] = useState(1);
  const [contentDirection, setContentDirection] = useState(1);
  const [subPageIdx, setSubPageIdx] = useState(0);
  const initialSyncDone = useRef(false);
  const selfNavRef = useRef(false);


  const initialParts = useRef(location.split("/").filter(Boolean));
  const [pendingDeepLink, setPendingDeepLink] = useState(
    () => initialParts.current.length > 0
  );

  useEffect(() => {
    fetchSlides()
      .then(setSlides)
      .catch(() => { setSlides([]); setPendingDeepLink(false); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!loading && slides.length === 0) setPendingDeepLink(false);
  }, [loading, slides.length]);

  useEffect(() => {
    if (slides.length === 0 || initialSyncDone.current) return;
    initialSyncDone.current = true;
    const parts = location.split("/").filter(Boolean);
    const urlSlug = parts[0];
    const urlSubSlug = parts[1];
    if (!urlSlug) { setPendingDeepLink(false); return; }
    const idx = slides.findIndex((s) => s.slug === urlSlug);
    if (idx === -1) { setPendingDeepLink(false); selfNavRef.current = true; setLocation("/"); return; }
    setCurrentSlide(idx);
    if (urlSubSlug) {
      const subIdx = (slides[idx].sub_pages ?? []).findIndex((p) => slugify(p.title) === urlSubSlug);
      if (subIdx !== -1) setSubPageIdx(subIdx + 1);
    }
    setPendingDeepLink(false);
  }, [slides]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selfNavRef.current) { selfNavRef.current = false; return; }
    if (!initialSyncDone.current || slides.length === 0) return;
    const parts = location.split("/").filter(Boolean);
    const urlSlug = parts[0];
    const urlSubSlug = parts[1];
    if (!urlSlug) { setCurrentSlide(null); setForwardTarget(null); setSubPageIdx(0); return; }
    const idx = slides.findIndex((s) => s.slug === urlSlug);
    if (idx === -1) { selfNavRef.current = true; setCurrentSlide(null); setLocation("/"); return; }
    setCurrentSlide(idx);
    if (urlSubSlug) {
      const subIdx = (slides[idx].sub_pages ?? []).findIndex((p) => slugify(p.title) === urlSubSlug);
      setSubPageIdx(subIdx !== -1 ? subIdx + 1 : 0);
    } else {
      setSubPageIdx(0);
    }
  }, [location]); // eslint-disable-line react-hooks/exhaustive-deps

  const buildSlideUrl = useCallback(
    (slideIdx: number, subIdx: number) => {
      const slide = slides[slideIdx];
      if (!slide) return "/";
      if (subIdx === 0) return `/${slide.slug}`;
      const subPage = slide.sub_pages?.[subIdx - 1];
      const spSlug = subPage ? (slugify(subPage.title) || `page-${subIdx + 1}`) : `page-${subIdx + 1}`;
      return `/${slide.slug}/${spSlug}`;
    },
    [slides]
  );

  const navigateTo = useCallback(
    (idx: number) => {
      selfNavRef.current = true;
      setDirection(1);
      setContentDirection(1);
      setCurrentSlide(idx);
      setForwardTarget(null);
      setSubPageIdx(0);
      setLocation(`/${slides[idx]?.slug ?? ""}`);
    },
    [slides, setLocation]
  );

  const goHome = useCallback(() => {
    selfNavRef.current = true;
    setDirection(-1);
    setContentDirection(-1);
    setCurrentSlide(null);
    setForwardTarget(null);
    setSubPageIdx(0);
    setLocation("/");
  }, [setLocation]);

  const goBack = useCallback(() => {
    if (currentSlide === null) return;
    selfNavRef.current = true;
    setForwardTarget(currentSlide);
    setDirection(-1);
    setContentDirection(-1);
    setSubPageIdx(0);
    let newSlide: number | null = null;
    for (let i = currentSlide - 1; i >= 0; i--) {
      if ((slides[i]?.visibility ?? "shown") !== "hidden") { newSlide = i; break; }
    }
    setCurrentSlide(newSlide);
    if (newSlide === null) {
      setLocation("/");
    } else {
      setLocation(`/${slides[newSlide]?.slug ?? ""}`);
    }
  }, [currentSlide, slides, setLocation]);

  const goForward = useCallback(() => {
    if (forwardTarget === null) return;
    selfNavRef.current = true;
    setDirection(1);
    setContentDirection(1);
    setCurrentSlide(forwardTarget);
    setForwardTarget(null);
    setLocation(`/${slides[forwardTarget]?.slug ?? ""}`);
  }, [forwardTarget, slides, setLocation]);

  const gotoSubPage = useCallback(
    (idx: number) => {
      selfNavRef.current = true;
      const d = idx > subPageIdx ? 1 : -1;
      setSubPageDirection(d);
      setContentDirection(d);
      setSubPageIdx(idx);
      if (currentSlide === null) return;
      setLocation(buildSlideUrl(currentSlide, idx));
    },
    [currentSlide, subPageIdx, buildSlideUrl, setLocation]
  );

  if (pendingDeepLink) {
    return <div className="h-screen w-full overflow-hidden relative" style={{ background: "var(--k-bg)" }} />;
  }

  const isSlideView = currentSlide !== null;

  return (
    <div
      className={isSlideView ? "h-screen w-full overflow-hidden relative" : "w-full relative"}
      style={{ minHeight: "100dvh" }}
    >
      <AnimatePresence initial={false} custom={direction} mode="wait">

        {currentSlide === null ? (
          /* ─── LANDING PAGE ─────────────────────────────────────── */
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex flex-col"
            style={{ minHeight: "100dvh" }}
          >

            {/* ── AMBIENT BG ─────────────────────────────────────── */}
            <AmbientBackground />

            {/* ── NAVBAR ───────────────────────────────────────────── */}
            <Navbar />

            {/* ── SCROLL STORY HERO ────────────────────────────── */}
            <ScrollStorySection />

            {/* ── DARK CONTENT SECTIONS ─────────────────────── */}
            <div style={{ position: "relative", zIndex: 1 }}>

            {/* ── ABOUT ─────────────────────────────────────────── */}
            <section
              style={{
                position: "relative",
                padding: "5.5rem 2rem",
                borderTop: "1px solid var(--k-border-weak)",
              }}
            >
              <div style={{ maxWidth: 960, margin: "0 auto" }}>
                <motion.span
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.72rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "var(--k-teal)",
                    display: "block",
                    marginBottom: "0.75rem",
                    textAlign: "right",
                    direction: "rtl",
                  }}
                >
                  عن القسم
                </motion.span>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center", direction: "rtl" }}>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                  >
                    <h2 style={{
                      fontFamily: "'KFUPM Display', sans-serif",
                      fontWeight: 700,
                      fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)",
                      color: "var(--k-fg)",
                      lineHeight: 1.2,
                      letterSpacing: "-0.01em",
                      marginBottom: "1.25rem",
                    }}>
                      نُشكّل قادة الغد في العلوم والتقنية
                    </h2>
                    <p style={{
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "1rem",
                      color: "var(--k-fg-muted)",
                      lineHeight: 1.9,
                    }}>
                      قسم المبادرات الطلابية جزءٌ من عمادة شؤون الطلاب في جامعة الملك فهد للبترول والمعادن، يسعى إلى تمكين الطلاب من إطلاق مبادراتهم وتحويل أفكارهم إلى مشاريع أثر حقيقية.
                    </p>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="glass-card"
                    style={{
                      borderRadius: "1.25rem",
                      padding: "2rem",
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "1.5rem",
                    }}
                  >
                    {[
                      { value: "1963", label: "التأسيس" },
                      { value: "+12k", label: "طالب وطالبة" },
                      { value: "+700", label: "عضو هيئة تدريس" },
                      { value: "+50", label: "مركز بحثي" },
                    ].map((stat, si) => (
                      <div key={stat.label}>
                        <div style={{
                          fontFamily: "'KFUPM Display', sans-serif",
                          fontWeight: 700,
                          fontSize: "1.9rem",
                          color: PAL[si % PAL.length].c,
                          letterSpacing: "-0.02em",
                        }}>{stat.value}</div>
                        <div style={{
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "0.78rem",
                          color: "var(--k-fg-60)",
                          marginTop: "0.2rem",
                        }}>{stat.label}</div>
                      </div>
                    ))}
                  </motion.div>
                </div>
              </div>
            </section>

            {/* ── SERVICES ─────────────────────────────────────────── */}
            <section
              style={{
                position: "relative",
                padding: "5rem 2rem",
                borderTop: "1px solid var(--k-divider)",
                borderBottom: "1px solid var(--k-divider)",
              }}
            >
              <div style={{ maxWidth: 960, margin: "0 auto" }}>
                <motion.span
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.72rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "var(--k-teal)",
                    display: "block",
                    marginBottom: "0.5rem",
                    textAlign: "right",
                    direction: "rtl",
                  }}
                >
                  خدماتنا
                </motion.span>
                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  style={{
                    fontFamily: "'KFUPM Display', sans-serif",
                    fontWeight: 700,
                    fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                    color: "var(--k-fg)",
                    letterSpacing: "-0.01em",
                    marginBottom: "2.5rem",
                    lineHeight: 1.2,
                    direction: "rtl",
                  }}
                >
                  ماذا نُقدِّم
                </motion.h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.25rem", direction: "rtl" }}>
                  {[
                    { icon: "🚀", title: "دعم المبادرات", desc: "نرافق الطلاب في كل خطوة من الفكرة حتى التنفيذ بتوجيه متخصص ودعم مؤسسي." },
                    { icon: "🤝", title: "شراكات استراتيجية", desc: "شراكات مع القطاعين الحكومي والخاص لتعزيز أثر المبادرات الطلابية." },
                    { icon: "📚", title: "برامج تدريبية", desc: "ورش عمل وبرامج تطوير مهاري تُجهّز الطلاب لقيادة مشاريع ناجحة." },
                    { icon: "🌍", title: "التواصل المجتمعي", desc: "ربط الطلاب بالمجتمع المحلي وتوسيع نطاق أثرهم خارج أسوار الجامعة." },
                  ].map((svc, i) => (
                    <motion.div
                      key={svc.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                      whileHover={{ y: -4 }}
                      className="glass-card glass-card-hover"
                      style={{
                        borderRadius: "1rem",
                        padding: "1.75rem 1.5rem",
                        transition: "all 250ms ease",
                      }}
                    >
                      <div style={{ fontSize: "1.75rem", marginBottom: "1rem" }}>{svc.icon}</div>
                      <h3 style={{
                        fontFamily: "'KFUPM Display', sans-serif",
                        fontWeight: 700,
                        fontSize: "1rem",
                        color: "var(--k-fg)",
                        marginBottom: "0.6rem",
                      }}>{svc.title}</h3>
                      <p style={{
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.85rem",
                        color: "var(--k-fg-60)",
                        lineHeight: 1.65,
                      }}>{svc.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── STEPS ─────────────────────────────────────────── */}
            <section
              style={{
                position: "relative",
                padding: "5rem 2rem",
                borderBottom: "1px solid var(--k-divider)",
              }}
            >
              <div style={{ maxWidth: 960, margin: "0 auto" }}>
                <motion.span
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.72rem",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "var(--k-teal)",
                    display: "block",
                    marginBottom: "0.5rem",
                    textAlign: "right",
                    direction: "rtl",
                  }}
                >
                  كيف يعمل
                </motion.span>
                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  style={{
                    fontFamily: "'KFUPM Display', sans-serif",
                    fontWeight: 700,
                    fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                    color: "var(--k-fg)",
                    letterSpacing: "-0.01em",
                    marginBottom: "3rem",
                    lineHeight: 1.2,
                    direction: "rtl",
                  }}
                >
                  رحلتك تبدأ من هنا
                </motion.h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "0", direction: "rtl" }}>
                  {[
                    { step: "1", title: "استكشف الدليل", desc: "تصفّح الأقسام المتنوعة التي تغطي جوانب الحياة الجامعية والأكاديمية وخدمات الطلاب." },
                    { step: "2", title: "اختر قسمك", desc: "كل قسم مُصمَّم خصيصاً لجانب معين من حياتك في الجامعة مع أدلة تفصيلية شاملة." },
                    { step: "3", title: "تعمّق في المحتوى", desc: "استخدم العناصر التفاعلية — من جداول زمنية وقوائم مهام ومقاطع فيديو — بالسرعة التي تناسبك." },
                    { step: "4", title: "تواصل وانضم", desc: "تواصل مع الأقسام المختصة أو خدمات الطلاب مباشرةً من داخل كل قسم في الدليل." },
                  ].map((step, i) => (
                    <motion.div
                      key={step.step}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "2rem",
                        padding: "2rem 0",
                        borderBottom: i < 3 ? "1px solid var(--k-divider)" : "none",
                      }}
                    >
                      <div style={{
                        fontFamily: "'KFUPM Display', sans-serif",
                        fontWeight: 900,
                        fontSize: "2.5rem",
                        color: PAL[i % PAL.length].c,
                        letterSpacing: "-0.03em",
                        lineHeight: 1,
                        flexShrink: 0,
                        width: "3.5rem",
                        fontVariantNumeric: "lining-nums",
                      }}>{step.step}</div>
                      <div>
                        <h3 style={{
                          fontFamily: "'KFUPM Display', sans-serif",
                          fontWeight: 700,
                          fontSize: "1.1rem",
                          color: "var(--k-fg)",
                          marginBottom: "0.4rem",
                        }}>{step.title}</h3>
                        <p style={{
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "0.9rem",
                          color: "var(--k-fg-60)",
                          lineHeight: 1.7,
                          maxWidth: 520,
                        }}>{step.desc}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── CTA ─────────────────────────────────────────── */}
            <section
              style={{
                position: "relative",
                padding: "6rem 2rem",
                borderBottom: "1px solid var(--k-divider)",
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                style={{
                  maxWidth: 700,
                  margin: "0 auto",
                  textAlign: "center",
                }}
              >
                <span style={{
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.72rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "var(--k-teal)",
                  display: "block",
                  marginBottom: "1rem",
                }}>
                  ابدأ الآن
                </span>
                <h2 style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontWeight: 700,
                  fontSize: "clamp(2rem, 4vw, 3rem)",
                  color: "var(--k-fg)",
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                  marginBottom: "1.25rem",
                  direction: "rtl",
                }}>
                  هل أنت مستعد لاستكشاف الدليل التفاعلي؟
                </h2>
                <p style={{
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "1rem",
                  color: "var(--k-fg-muted)",
                  lineHeight: 1.9,
                  marginBottom: "2rem",
                  direction: "rtl",
                }}>
                  انطلق في تجربة تفاعلية متكاملة صُمِّمت لتُرشد كل طالب جديد وعائد في مجتمع KFUPM خطوةً بخطوة.
                </p>
                <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                  <motion.button
                    onClick={() => setLocation("/apply")}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: "0.85rem 2.25rem",
                      background: "#115F66",
                      color: "var(--k-fg)",
                      border: "1px solid var(--k-teal-45)",
                      borderRadius: "999px",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.9rem",
                      cursor: "pointer",
                      boxShadow: "0 4px 24px var(--k-border-strong)",
                    }}
                  >
                    تصفح الأقسام ←
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: "0.85rem 2.25rem",
                      background: "transparent",
                      color: "var(--k-fg-82)",
                      border: "1px solid var(--k-fg-25)",
                      borderRadius: "999px",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    }}
                  >
                    اعرف المزيد
                  </motion.button>
                </div>
              </motion.div>
            </section>

            {/* ── FOOTER ─────────────────────────────────────────── */}
            <footer
              style={{
                position: "relative",
                padding: "3rem 2rem 2rem",
                background: "var(--k-nav-bg)",
                borderTop: "1px solid var(--k-border)",
              }}
            >
              <div style={{ maxWidth: 960, margin: "0 auto" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "2rem", marginBottom: "3rem", direction: "rtl" }}>
                  <div>
                    <div style={{
                      fontFamily: "'KFUPM Display', sans-serif",
                      fontWeight: 900,
                      fontSize: "1.4rem",
                      color: "var(--k-fg)",
                      letterSpacing: "-0.01em",
                      marginBottom: "0.5rem",
                      direction: "rtl",
                    }}>قسم المبادرات الطلابية</div>
                    <div style={{
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.7rem",
                      color: "var(--k-fg-faint)",
                      marginBottom: "1rem",
                      direction: "rtl",
                    }}>مدار من قبل عمادة شؤون الطلاب — KFUPM</div>
                    <p style={{
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.85rem",
                      color: "var(--k-fg-faint)",
                      lineHeight: 1.8,
                      maxWidth: 260,
                      direction: "rtl",
                    }}>
                      الظهران ٣١٢٦١، المملكة العربية السعودية. نحلم بمجتمع طلابي قادر على التأثير والتغيير.
                    </p>
                  </div>
                  {[
                    { heading: "الدليل", links: ["مرحباً", "ابدأ من هنا", "الفصول", "الموارد"] },
                    { heading: "الجامعة", links: ["عن KFUPM", "الكليات", "البحث العلمي", "القبول"] },
                    { heading: "تواصل معنا", links: ["اتصل بنا", "بوابة الطالب", "البريد الإلكتروني", "وسائل التواصل"] },
                  ].map((col) => (
                    <div key={col.heading}>
                      <div style={{
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.7rem",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "var(--k-fg-25)",
                        marginBottom: "1rem",
                      }}>{col.heading}</div>
                      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                        {col.links.map((link) => (
                          <li key={link} style={{ marginBottom: "0.6rem" }}>
                            <a href="#" style={{
                              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                              fontSize: "0.88rem",
                              color: "var(--k-fg-60)",
                              textDecoration: "none",
                              transition: "color 150ms ease",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--k-teal)")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--k-fg-60)")}
                            >{link}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div style={{
                  borderTop: "1px solid var(--k-border)",
                  paddingTop: "1.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}>
                  <span style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.78rem",
                    color: "var(--k-fg-25)",
                  }}>
                    © ٢٠٢٥ قسم المبادرات الطلابية — جامعة الملك فهد للبترول والمعادن. جميع الحقوق محفوظة.
                  </span>
                  <img
                    src="/logo-sid.png"
                    alt=""
                    style={{ height: 26, opacity: 0.35 }}
                  />
                </div>
              </div>
            </footer>

            </div>
          </motion.div>

        ) : (
          /* ─── SLIDE VIEWER ──────────────────────────────────────── */
          <motion.div
            key="slide-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="h-screen w-full flex flex-col overflow-hidden"
            style={{ background: "var(--k-bg)", position: "relative" }}
          >
            {/* ── Dark-mode ambient background (same as home page) ── */}
            {isDark && (
              <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
                {/* Base dark bg */}
                <div style={{ position: "absolute", inset: 0, background: "var(--k-bg)" }} />
                {/* Blob 1 — large teal top-left */}
                <div style={{ position: "absolute", width: 720, height: 720, top: "-12%", left: "-18%", borderRadius: "50%", background: "radial-gradient(circle at center, rgba(17,95,102,0.32) 0%, rgba(17,95,102,0.12) 45%, transparent 72%)", filter: "blur(80px)", animation: "blob-float-1 22s ease-in-out infinite", willChange: "transform" }} />
                {/* Blob 2 — bright teal bottom-right */}
                <div style={{ position: "absolute", width: 620, height: 620, bottom: "-14%", right: "-10%", borderRadius: "50%", background: "radial-gradient(circle at center, rgba(26,171,181,0.25) 0%, rgba(26,171,181,0.08) 50%, transparent 72%)", filter: "blur(90px)", animation: "blob-float-2 18s ease-in-out infinite", animationDelay: "3s", willChange: "transform" }} />
                {/* Blob 3 — deep blue-teal center */}
                <div style={{ position: "absolute", width: 480, height: 480, top: "30%", left: "40%", borderRadius: "50%", background: "radial-gradient(circle at center, rgba(10,55,75,0.38) 0%, rgba(10,55,75,0.12) 50%, transparent 72%)", filter: "blur(100px)", animation: "blob-float-3 26s ease-in-out infinite", animationDelay: "1.5s", willChange: "transform" }} />
                {/* Blob 4 — accent teal top-right */}
                <div style={{ position: "absolute", width: 400, height: 400, top: "-5%", right: "15%", borderRadius: "50%", background: "radial-gradient(circle at center, rgba(26,171,181,0.18) 0%, rgba(26,171,181,0.06) 50%, transparent 72%)", filter: "blur(70px)", animation: "blob-float-4 20s ease-in-out infinite", animationDelay: "6s", willChange: "transform" }} />
                {/* Blob 5 — deep teal bottom-left */}
                <div style={{ position: "absolute", width: 550, height: 550, bottom: "5%", left: "8%", borderRadius: "50%", background: "radial-gradient(circle at center, rgba(17,95,102,0.22) 0%, rgba(17,95,102,0.07) 50%, transparent 72%)", filter: "blur(110px)", animation: "blob-float-5 24s ease-in-out infinite", animationDelay: "9s", willChange: "transform" }} />
                {/* Framer-motion soft glows */}
                <motion.div
                  style={{ position: "absolute", width: 900, height: 900, top: "-30%", left: "-22%", borderRadius: "50%", background: "radial-gradient(circle, rgba(17,95,102,0.14) 0%, transparent 60%)", filter: "blur(120px)" }}
                  animate={{ x: [0, 30, -18, 0], y: [0, -22, 16, 0], scale: [1, 1.05, 0.96, 1] }}
                  transition={{ duration: 11, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
                />
                <motion.div
                  style={{ position: "absolute", width: 700, height: 700, bottom: "-18%", right: "-14%", borderRadius: "50%", background: "radial-gradient(circle, rgba(26,171,181,0.10) 0%, transparent 60%)", filter: "blur(130px)" }}
                  animate={{ x: [0, -28, 12, 0], y: [0, 20, -12, 0], scale: [1, 0.95, 1.04, 1] }}
                  transition={{ duration: 9, ease: "easeInOut", repeat: Infinity, repeatType: "mirror", delay: 2.2 }}
                />
                {/* Film grain */}
                <div style={{ position: "absolute", inset: 0, opacity: 0.055, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`, backgroundSize: "180px 180px", animation: "grain-shift 0.18s steps(1) infinite" }} />
                {/* Top vignette */}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(4,9,10,0.5) 0%, transparent 20%, rgba(4,9,10,0.25) 100%)" }} />
                {/* Waveform decoration */}
                <div aria-hidden style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "flex-end", gap: 3, height: 48, pointerEvents: "none", opacity: 0.22 }}>
                  {[0.4,0.7,1,0.6,1.4,0.9,1.6,1.2,0.8,1.5,1,0.6,1.3,0.9,1.1,0.5,1.4,0.8,1,0.6,0.4,0.9,1.3,0.7,0.5,1.1,0.8,1.4,0.6,1].map((h, i) => (
                    <div key={i} style={{ width: 3, height: `${h * 28}px`, borderRadius: 2, background: "var(--k-teal)", animation: `waveform-pulse ${1.2 + (i % 5) * 0.18}s ease-in-out infinite`, animationDelay: `${(i * 0.07) % 1}s` }} />
                  ))}
                </div>
              </div>
            )}

            {/* All slide content — above ambient background */}
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", flex: 1, overflow: "hidden" }}>

            {/* Slide nav header */}
            <div
              style={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 1.5rem",
                borderBottom: "1px solid var(--k-border)",
                background: "var(--k-nav-bg)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
              }}
            >
              {/* Left controls */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <button
                  onClick={goHome}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.4rem",
                    background: "none", border: "none", cursor: "pointer",
                    padding: "0.35rem 0.6rem", borderRadius: "0.4rem",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.82rem",
                    color: "var(--k-fg-60)",
                    transition: "color 150ms ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--k-teal)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--k-fg-60)")}
                >
                  <span style={{ fontSize: "0.8rem" }}>⌂</span> الرئيسية
                </button>
                <span style={{ color: "var(--k-border-strong)", fontSize: "0.7rem" }}>›</span>
                <button
                  onClick={goBack}
                  disabled={currentSlide === null}
                  style={{
                    display: "flex", alignItems: "center",
                    background: "none", border: "none", cursor: "pointer",
                    padding: "0.35rem 0.4rem", borderRadius: "0.4rem",
                    color: "var(--k-fg-faint)",
                    transition: "color 150ms ease",
                    opacity: currentSlide === null ? 0.2 : 1,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--k-teal)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--k-fg-faint)")}
                >
                  <ChevronRight size={14} />
                </button>
                <button
                  onClick={goForward}
                  disabled={forwardTarget === null}
                  style={{
                    display: "flex", alignItems: "center",
                    background: "none", border: "none", cursor: "pointer",
                    padding: "0.35rem 0.4rem", borderRadius: "0.4rem",
                    color: "var(--k-fg-faint)",
                    transition: "color 150ms ease",
                    opacity: forwardTarget === null ? 0.2 : 1,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--k-teal)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--k-fg-faint)")}
                >
                  <ChevronLeft size={14} />
                </button>
              </div>

              {/* Center: slide title */}
              <div style={{ textAlign: "center" }}>
                <span style={{
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                  color: "var(--k-fg-82)",
                  letterSpacing: "-0.005em",
                }}>
                  {slides[currentSlide]?.title ?? ""}
                </span>
              </div>

              {/* Right: slide count label */}
              <div style={{
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.75rem",
                color: "var(--k-fg-25)",
              }}>
                {(() => {
                  const visSlides = slides.filter((s) => (s.visibility ?? "shown") !== "hidden");
                  const visIdx = currentSlide !== null ? visSlides.findIndex((s) => s === slides[currentSlide]) : -1;
                  return visIdx >= 0 ? `${visIdx + 1} / ${visSlides.length}` : "";
                })()}
              </div>
            </div>

            {/* Top progress bar */}
            {(() => {
              const visSlides = slides.filter((s) => (s.visibility ?? "shown") !== "hidden");
              const visIdx = currentSlide !== null ? visSlides.findIndex((s) => s === slides[currentSlide]) : -1;
              const progress = visSlides.length > 0 ? (visIdx + 1) / visSlides.length : 0;
              return (
                <div style={{ flexShrink: 0, height: "4px", background: "var(--k-border-weak)", position: "relative" }}>
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    right: `${(1 - progress) * 100}%`,
                    background: "linear-gradient(to left, #115F66, rgba(17,95,102,0.15))",
                    transition: "right 400ms ease",
                    borderRadius: "0 2px 2px 0",
                  }} />
                  {progress > 0 && (
                    <div style={{
                      position: "absolute",
                      top: "50%",
                      left: `${progress * 100}%`,
                      transform: "translate(-50%, -50%)",
                      width: "10px",
                      height: "10px",
                      borderRadius: "50%",
                      background: "#ffffff",
                      border: "2px solid #115F66",
                      boxShadow: "0 0 0 2px rgba(17,95,102,0.25)",
                      transition: "left 400ms ease",
                    }} />
                  )}
                </div>
              );
            })()}

            {/* Sub-page tabs */}
            {(() => {
              const subPages = slides[currentSlide]?.sub_pages ?? [];
              if (subPages.length === 0) return null;
              const allPages = [
                { title: slides[currentSlide]?.title ?? "", idx: 0 },
                ...subPages.map((p, i) => ({ title: p.title, idx: i + 1 })),
              ];
              return (
                <div style={{
                  flexShrink: 0,
                  display: "flex",
                  gap: "0.25rem",
                  padding: "0.5rem 1.5rem",
                  background: "var(--k-nav-bg)",
                  backdropFilter: "blur(12px)",
                  borderBottom: "1px solid var(--k-border)",
                  overflowX: "auto",
                }}>
                  {allPages.map((page) => (
                    <button
                      key={page.idx}
                      onClick={() => gotoSubPage(page.idx)}
                      style={{
                        padding: "0.3rem 0.9rem",
                        borderRadius: "9999px",
                        border: page.idx === subPageIdx
                          ? "1px solid rgba(17,95,102,0.35)"
                          : "1px solid transparent",
                        background: page.idx === subPageIdx
                          ? "rgba(17,95,102,0.10)"
                          : "transparent",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.78rem",
                        color: page.idx === subPageIdx ? "#115F66" : "var(--k-fg-60)",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        transition: "all 180ms ease",
                      }}
                    >
                      {page.title}
                    </button>
                  ))}
                </div>
              );
            })()}

            {/* Slide content */}
            <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
              <AnimatePresence custom={contentDirection} mode="wait">
                <motion.div
                  key={`${currentSlide}-${subPageIdx}`}
                  custom={contentDirection}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: "100%", overflowY: "auto", padding: "2rem 1.5rem" }}
                >
                  {subPageIdx === 0 ? (
                    <BlockRenderer
                      blocks={slides[currentSlide]?.blocks ?? []}
                      onNavigate={(subPageId) => {
                        const subPages = slides[currentSlide]?.sub_pages ?? [];
                        const idx = subPages.findIndex((p) => p.id === subPageId);
                        if (idx !== -1) gotoSubPage(idx + 1);
                      }}
                    />
                  ) : (
                    <BlockRenderer
                      blocks={slides[currentSlide]?.sub_pages?.[subPageIdx - 1]?.blocks ?? []}
                      onNavigate={(subPageId) => {
                        const subPages = slides[currentSlide]?.sub_pages ?? [];
                        const idx = subPages.findIndex((p) => p.id === subPageId);
                        if (idx !== -1) gotoSubPage(idx + 1);
                      }}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom navigation bar */}
            {(() => {
              const visSlides = slides.filter((s) => (s.visibility ?? "shown") !== "hidden");
              const nextVisibleIdx = currentSlide !== null
                ? slides.findIndex((s, i) => i > currentSlide && (s.visibility ?? "shown") !== "hidden")
                : -1;
              const hasPrev = currentSlide !== null && visSlides.findIndex((s) => s === slides[currentSlide]) > 0;
              const hasNext = nextVisibleIdx !== -1;

              return (
                <div style={{
                  flexShrink: 0,
                  borderTop: "1px solid var(--k-border)",
                  background: "var(--k-nav-bg)",
                  backdropFilter: "blur(20px)",
                  WebkitBackdropFilter: "blur(20px)",
                  padding: "0.75rem 1.5rem 0.6rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                  alignItems: "center",
                }}>
                  {/* Buttons + dots row */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", maxWidth: "480px" }}>
                    {/* التالي (next — LTR left) — filled teal */}
                    <button
                      onClick={() => hasNext && navigateTo(nextVisibleIdx)}
                      disabled={!hasNext}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.45rem",
                        padding: "0.45rem 1.1rem",
                        borderRadius: "9999px",
                        border: "1px solid #115F66",
                        background: hasNext ? "#115F66" : "transparent",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.82rem",
                        cursor: hasNext ? "pointer" : "default",
                        transition: "all 180ms ease",
                        color: "#ffffff",
                        opacity: hasNext ? 1 : 0.3,
                        fontWeight: 600,
                      }}
                      onMouseEnter={(e) => { if (hasNext) { e.currentTarget.style.background = "#0d4d53"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(17,95,102,0.35)"; } }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#115F66"; e.currentTarget.style.boxShadow = "none"; }}
                    >
                      <span>التالي</span>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.18)",
                      }}>
                        <ChevronRight size={13} strokeWidth={2.5} />
                      </span>
                    </button>

                    {/* Dots — all teal */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      {visSlides.map((s) => {
                        const realIdx = slides.indexOf(s);
                        const isActive = currentSlide === realIdx;
                        return (
                          <button
                            key={s.id}
                            onClick={() => navigateTo(realIdx)}
                            style={{
                              width: isActive ? "22px" : "6px",
                              height: "6px",
                              borderRadius: "9999px",
                              background: isActive ? "#115F66" : "var(--k-border)",
                              border: "none",
                              cursor: "pointer",
                              transition: "all 300ms ease",
                              padding: 0,
                            }}
                          />
                        );
                      })}
                    </div>

                    {/* السابق (prev — LTR right) — teal outline */}
                    <button
                      onClick={() => hasPrev && goBack()}
                      disabled={!hasPrev}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.45rem",
                        padding: "0.45rem 1.1rem",
                        borderRadius: "9999px",
                        border: "1px solid #115F66",
                        background: "transparent",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.82rem",
                        cursor: hasPrev ? "pointer" : "default",
                        transition: "all 180ms ease",
                        color: "#115F66",
                        opacity: hasPrev ? 1 : 0.3,
                        fontWeight: 600,
                      }}
                      onMouseEnter={(e) => { if (hasPrev) { e.currentTarget.style.background = "rgba(17,95,102,0.08)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(17,95,102,0.18)"; } }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.boxShadow = "none"; }}
                    >
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: "rgba(17,95,102,0.12)",
                      }}>
                        <ChevronLeft size={13} strokeWidth={2.5} />
                      </span>
                      <span>السابق</span>
                    </button>
                  </div>

                  {/* Keyboard hint */}
                  <div style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.68rem",
                    color: "var(--k-fg-25)",
                    letterSpacing: "0.01em",
                  }}>
                    يمكنك استخدام أسهم لوحة المفاتيح للتنقل ⟵⟶
                  </div>
                </div>
              );
            })()}
            </div>{/* end content wrapper */}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
