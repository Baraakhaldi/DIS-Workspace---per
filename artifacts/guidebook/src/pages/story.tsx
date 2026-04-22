// =============================================================================
//  KFUPM – Scroll-Driven WebGL 3D Story Page  (/story)
//
//  ┌──────────────────────────────────────────────────────────────────────────┐
//  │  SECTIONS                                                                │
//  │  1. Types & constants                                                    │
//  │  2. HTML structure   — outer spacer, pinned scene container              │
//  │  3. CSS styling      — injected <style> tag + inline styles              │
//  │  4. Three.js scene   — camera, lights, torus-knot mesh (→ swap GLB here)│
//  │  5. GSAP timeline    — ScrollTrigger pins scene, scrubs everything       │
//  │  6. Text-panel overlay — 4 story steps that fade in/out                 │
//  │  7. Reduced-motion fallback — static card layout, no GPU required        │
//  └──────────────────────────────────────────────────────────────────────────┘
// =============================================================================

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);

// ─── 1. CONSTANTS ─────────────────────────────────────────────────────────────

/** Each story step definition */
interface StoryStep {
  tag: string;        // small overline label
  heading: string;    // main heading (Arabic)
  body: string;       // description text
  accent: string;     // hex accent colour for the dot / border
}

const STEPS: StoryStep[] = [
  { tag: "story.step1.tag", heading: "story.step1.heading", body: "story.step1.body", accent: "#63B3ED" },
  { tag: "story.step2.tag", heading: "story.step2.heading", body: "story.step2.body", accent: "#9F7AEA" },
  { tag: "story.step3.tag", heading: "story.step3.heading", body: "story.step3.body", accent: "#38A169" },
  { tag: "story.step4.tag", heading: "story.step4.heading", body: "story.step4.body", accent: "#ED8936" },
];

/** Number of scroll-lengths the pin lasts (e.g. 4 = 400vh extra scroll room) */
const PIN_LENGTHS = 4;

// ─── 2. WebGL DETECTION ───────────────────────────────────────────────────────

function canUseWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(
      c.getContext("webgl2") ||
      c.getContext("webgl") ||
      (c as any).getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

// ─── 3. THREE.JS SCENE SETUP ──────────────────────────────────────────────────

interface SceneRefs {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  mesh: THREE.Mesh;
  raf: number;
}

function buildScene(canvas: HTMLCanvasElement): SceneRefs {
  // ── Renderer ────────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.setClearColor(0x000000, 0); // transparent — background comes from CSS

  // ── Camera ──────────────────────────────────────────────────────────────────
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 0.8, 6);
  camera.lookAt(0, 0, 0);

  // ── Scene & lighting ────────────────────────────────────────────────────────
  const scene = new THREE.Scene();

  // Ambient fill
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  // Key light — warm teal
  const key = new THREE.DirectionalLight(0x3ad6a0, 2.2);
  key.position.set(4, 6, 5);
  scene.add(key);

  // Rim light — cool blue
  const rim = new THREE.DirectionalLight(0x2a5080, 1.4);
  rim.position.set(-5, -2, -4);
  scene.add(rim);

  // Fill from below
  const fill = new THREE.PointLight(0x115f66, 1.8, 20);
  fill.position.set(0, -3, 2);
  scene.add(fill);

  // ── 3D Object ───────────────────────────────────────────────────────────────
  //
  //  ✦ SWAP THIS BLOCK to load a real GLB model:
  //
  //    import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
  //    const loader = new GLTFLoader();
  //    loader.load('/model.glb', (gltf) => {
  //      mesh = gltf.scene.children[0] as THREE.Mesh;
  //      mesh.scale.setScalar(1.5);
  //      scene.add(mesh);
  //    });
  //
  const geometry = new THREE.TorusKnotGeometry(1.35, 0.42, 180, 24, 2, 3);
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#115F66"),
    metalness: 0.55,
    roughness: 0.28,
    envMapIntensity: 1.2,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // ── Ambient render loop (idle rotation, no GSAP) ────────────────────────────
  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    // Gentle idle rotation — GSAP will override .rotation.y during scroll
    mesh.rotation.z += 0.0015;
    renderer.render(scene, camera);
  };
  tick();

  return { renderer, scene, camera, mesh, raf };
}

// ─── 4. GSAP SCROLL TIMELINE ──────────────────────────────────────────────────

function buildScrollTimeline(
  trigger: HTMLElement,
  sceneRef: SceneRefs,
  panels: HTMLElement[],
): ScrollTrigger {
  const { camera, mesh } = sceneRef;

  // Master timeline — fully scrubbed by scroll progress
  const tl = gsap.timeline({ paused: true });

  // ── Step 0 → 1: object materialises, camera pulls in ──────────────────────
  tl.fromTo(mesh.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 0.2, ease: "back.out(1.8)" }, 0)
    .fromTo(camera.position, { y: 3, z: 9 }, { y: 0.8, z: 6, duration: 0.22, ease: "power2.inOut" }, 0)
    .fromTo(panels[0], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.06);

  // ── Step 1 → 2: orbit right, object rotates ────────────────────────────────
  tl.to(panels[0], { opacity: 0, y: -20, duration: 0.08, ease: "power1.in" }, 0.2)
    .to(camera.position, { x: 2.8, y: -0.4, z: 5.4, duration: 0.22, ease: "power2.inOut" }, 0.22)
    .to(mesh.rotation, { y: Math.PI * 0.75, duration: 0.26, ease: "power1.inOut" }, 0.22)
    .to(mesh.scale, { x: 1.18, y: 1.18, z: 1.18, duration: 0.14, ease: "power2.out" }, 0.3)
    .fromTo(panels[1], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.31);

  // ── Step 2 → 3: sweep left, scale down slightly ────────────────────────────
  tl.to(panels[1], { opacity: 0, y: -20, duration: 0.08, ease: "power1.in" }, 0.46)
    .to(camera.position, { x: -2.6, y: 0.5, z: 5.8, duration: 0.22, ease: "power2.inOut" }, 0.48)
    .to(mesh.rotation, { y: Math.PI * 1.7, duration: 0.24, ease: "power1.inOut" }, 0.48)
    .to(mesh.scale, { x: 0.92, y: 0.92, z: 0.92, duration: 0.14, ease: "power2.out" }, 0.55)
    .fromTo(panels[2], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.56);

  // ── Step 3 → 4: camera centres, object blooms ─────────────────────────────
  tl.to(panels[2], { opacity: 0, y: -20, duration: 0.08, ease: "power1.in" }, 0.72)
    .to(camera.position, { x: 0, y: 0.2, z: 5, duration: 0.22, ease: "power2.inOut" }, 0.74)
    .to(mesh.rotation, { y: Math.PI * 2.8, duration: 0.22, ease: "power2.inOut" }, 0.74)
    .to(mesh.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 0.14, ease: "back.out(2)" }, 0.84)
    .fromTo(panels[3], { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.12, ease: "power2.out" }, 0.85)
    .to({}, { duration: 0.04 }, 1.0); // tiny pad at the end before unpin

  // ── ScrollTrigger — pins the scene wrapper, scrubs the timeline ────────────
  return ScrollTrigger.create({
    trigger,
    start: "top top",
    end: `+=${PIN_LENGTHS * 100}%`,
    pin: true,
    pinSpacing: true,
    scrub: 0.85,                // slight lag for cinematic feel
    animation: tl,
    anticipatePin: 1,
    onUpdate: (self) => {
      // Drive the progress bar
      const bar = document.getElementById("story-progress-fill");
      if (bar) bar.style.width = `${self.progress * 100}%`;
      // Highlight active step dot
      const dots = document.querySelectorAll<HTMLElement>(".story-step-dot");
      const activeIndex = Math.min(
        Math.floor(self.progress * STEPS.length),
        STEPS.length - 1,
      );
      dots.forEach((d, i) => {
        d.style.background = i === activeIndex
          ? STEPS[i].accent
          : "rgba(255,255,255,0.25)";
        d.style.transform = i === activeIndex ? "scale(1.5)" : "scale(1)";
      });
    },
  });
}

// ─── 5. REDUCED-MOTION / NO-WEBGL FALLBACK ────────────────────────────────────

function StoryFallback() {
  const { t, dir } = useLanguage();
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "var(--k-bg)",
        color: "var(--k-fg)",
        fontFamily: "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif",
        direction: dir,
        padding: "0 0 80px",
      }}
    >
      {/* Steps as static cards */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "60px 24px 0" }}>
        {STEPS.map((s, i) => (
          <div
            key={i}
            style={{
              marginBottom: 48,
              padding: "40px 36px",
              borderRadius: 20,
              background: "var(--k-bg-card-alt)",
              border: `1px solid ${s.accent}33`,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", top: 0, right: 0, width: 6, height: "100%", background: s.accent, borderRadius: "0 20px 20px 0" }} />
            <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: s.accent, marginBottom: 12, fontWeight: 600 }}>{String(i + 1).padStart(2, "0")} — {t(s.tag)}</div>
            <h2 style={{ margin: "0 0 16px", fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, lineHeight: 1.2 }}>{t(s.heading)}</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.9, color: "var(--k-fg-muted)" }}>{t(s.body)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 6. MAIN WEBGL SCENE COMPONENT ────────────────────────────────────────────

function ScrollStoryScene({ onBack }: { onBack: () => void }) {
  const { t, dir } = useLanguage();
  const wrapRef  = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const wrap   = wrapRef.current;
    const canvas = canvasRef.current;
    const panels = panelRefs.current.filter(Boolean) as HTMLElement[];
    if (!wrap || !canvas || panels.length < 4) return;

    // ── Resize handler ──────────────────────────────────────────────────────
    const sceneRefs = buildScene(canvas);
    const { renderer, camera } = sceneRefs;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // ── Build GSAP timeline ─────────────────────────────────────────────────
    const st = buildScrollTimeline(wrap, sceneRefs, panels);

    return () => {
      cancelAnimationFrame(sceneRefs.raf);
      st.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      ro.disconnect();
      sceneRefs.renderer.dispose();
    };
  }, []);

  return (
    // ── OUTER WRAPPER — pinned by ScrollTrigger ────────────────────────────
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
        /* ── CSS BACKGROUND GRADIENT ────────────────────────────────────── */
        background: "var(--k-bg)",
      }}
    >
      {/* ── INJECTED CSS ─────────────────────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;800&display=swap');

        .story-panel {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 0 clamp(24px, 6vw, 100px);
          pointer-events: none;
          opacity: 0;
          direction: rtl;
          font-family: 'IBM Plex Sans Arabic', 'Segoe UI', sans-serif;
        }

        .story-panel__card {
          max-width: min(480px, 90vw);
          background: rgba(255, 255, 255, 0.045);
          backdrop-filter: blur(22px) saturate(1.4);
          -webkit-backdrop-filter: blur(22px) saturate(1.4);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: clamp(24px, 4vw, 48px);
          box-shadow: 0 24px 60px rgba(0,0,0,0.45), 0 0 0 1px rgba(58,173,108,0.08) inset;
        }

        .story-panel__tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 16px;
          opacity: 0.9;
        }

        .story-panel__tag::before {
          content: '';
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          flex-shrink: 0;
        }

        .story-panel__heading {
          margin: 0 0 18px;
          font-size: clamp(26px, 3.8vw, 44px);
          font-weight: 800;
          line-height: 1.18;
          color: #FFFFFF;
          letter-spacing: -0.5px;
        }

        .story-panel__body {
          margin: 0;
          font-size: clamp(14px, 1.5vw, 17px);
          line-height: 1.85;
          color: rgba(220, 240, 240, 0.78);
        }

        .story-step-indicator {
          position: absolute;
          left: clamp(20px, 4vw, 60px);
          top: 50%;
          transform: translateY(-50%);
          display: flex;
          flex-direction: column;
          gap: 12px;
          z-index: 10;
        }

        .story-step-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          transition: background 0.3s, transform 0.3s;
        }

        .story-scroll-hint {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          color: rgba(255,255,255,0.35);
          font-family: 'IBM Plex Sans Arabic', 'Segoe UI', sans-serif;
          font-size: 12px;
          letter-spacing: 2px;
          direction: rtl;
          pointer-events: none;
          animation: scrollHintPulse 2s ease-in-out infinite;
        }
        @keyframes scrollHintPulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) translateY(0); }
          50%       { opacity: 0.9; transform: translateX(-50%) translateY(5px); }
        }

        .story-back-btn {
          position: absolute;
          top: 24px;
          right: 32px;
          z-index: 20;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.8);
          border-radius: 10px;
          padding: 9px 20px;
          font-size: 13px;
          cursor: pointer;
          backdrop-filter: blur(8px);
          transition: background 0.2s, border-color 0.2s;
          font-family: 'IBM Plex Sans Arabic', 'Segoe UI', sans-serif;
          direction: rtl;
        }
        .story-back-btn:hover {
          background: rgba(255,255,255,0.1);
          border-color: rgba(26,171,181,0.5);
        }

        /* ── PROGRESS BAR ─────────────────────────────────────────────── */
        .story-progress-track {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: rgba(255,255,255,0.08);
          z-index: 20;
        }
        .story-progress-fill {
          height: 100%;
          width: 0%;
          background: linear-gradient(90deg, #115F66, #1AABB5);
          transition: width 0.1s linear;
        }

        /* ── MOBILE OVERRIDES ──────────────────────────────────────── */
        @media (max-width: 480px) {
          .story-step-indicator {
            display: none;
          }
          .story-panel {
            align-items: flex-end;
            justify-content: center;
            padding: 0 1rem 5rem;
          }
          .story-panel__card {
            max-width: 100%;
          }
          .story-back-btn {
            top: 16px;
            right: 16px;
            padding: 7px 14px;
            font-size: 12px;
          }
        }
      `}</style>

      {/* ── THREE.JS CANVAS ──────────────────────────────────────────────── */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />

      {/* ── RADIAL VIGNETTE ──────────────────────────────────────────────── */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 70% 70% at 50% 50%, transparent 40%, rgba(4,9,10,0.5) 100%)",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* ── STEP INDICATOR DOTS ──────────────────────────────────────────── */}
      <div className="story-step-indicator" aria-hidden>
        {STEPS.map((_, i) => (
          <div key={i} className="story-step-dot" />
        ))}
      </div>

      {/* ── TEXT PANELS (4 story steps) ──────────────────────────────────── */}
      {STEPS.map((step, i) => (
        <div
          key={i}
          className="story-panel"
          ref={(el) => { panelRefs.current[i] = el; }}
          style={{ zIndex: 10, direction: dir }}
        >
          <div className="story-panel__card">
            <div className="story-panel__tag" style={{ color: step.accent }}>
              {String(i + 1).padStart(2, "0")} — {t(step.tag)}
            </div>
            <h2 className="story-panel__heading">{t(step.heading)}</h2>
            <p className="story-panel__body">{t(step.body)}</p>
          </div>
        </div>
      ))}

      {/* ── SCROLL HINT ──────────────────────────────────────────────────── */}
      <div className="story-scroll-hint" aria-hidden>
        <span>{t("story.scrollHint")}</span>
        <svg width="18" height="28" viewBox="0 0 18 28" fill="none">
          <rect x="1" y="1" width="16" height="26" rx="8" stroke="currentColor" strokeWidth="1.5" />
          <rect x="7.5" y="6" width="3" height="6" rx="1.5" fill="currentColor">
            <animate attributeName="y" values="6;14;6" dur="1.6s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0;1" dur="1.6s" repeatCount="indefinite" />
          </rect>
        </svg>
      </div>

      {/* ── PROGRESS BAR ─────────────────────────────────────────────────── */}
      <div className="story-progress-track">
        <div
          className="story-progress-fill"
          id="story-progress-fill"
        />
      </div>

    </div>
  );
}

// ─── 7. BOTTOM REVEAL SECTION ─────────────────────────────────────────────────

function BottomReveal({ onBack }: { onBack: () => void }) {
  const { t, dir } = useLanguage();
  return (
    <section
      style={{
        minHeight: "100dvh",
        background: "var(--k-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        padding: "80px 24px",
        direction: dir,
        fontFamily: "'IBM Plex Sans Arabic', 'Segoe UI', sans-serif",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 64,
          height: 4,
          borderRadius: 2,
          background: "linear-gradient(90deg, #2A6575, #0FA3B1)",
          marginBottom: 16,
        }}
      />
      <h2
        style={{
          color: "var(--k-fg)",
          fontSize: "clamp(28px, 5vw, 56px)",
          fontWeight: 800,
          margin: 0,
          lineHeight: 1.2,
        }}
      >
        {t("home.cta.title")}
      </h2>
      <p
        style={{
          color: "var(--k-fg-muted)",
          fontSize: "clamp(15px, 2vw, 19px)",
          lineHeight: 1.8,
          maxWidth: 560,
          margin: 0,
        }}
      >
        {t("home.cta.desc")}
      </p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          onClick={onBack}
          style={{
            padding: "15px 36px",
            borderRadius: 14,
            background: "linear-gradient(135deg, #2A6575, #0FA3B1)",
            border: "none",
            color: "#fff",
            fontSize: 15,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: 0.5,
            fontFamily: "inherit",
          }}
        >
          {t("story.applyBtn")}
        </button>
        <button
          onClick={onBack}
          style={{
            padding: "15px 36px",
            borderRadius: 14,
            background: "var(--k-bg-card-alt)",
            border: "1px solid var(--k-border)",
            color: "var(--k-fg)",
            fontSize: 15,
            cursor: "pointer",
            letterSpacing: 0.5,
            fontFamily: "inherit",
          }}
        >
          {t("guidebook.title")}
        </button>
      </div>
    </section>
  );
}

// ─── 8. PAGE ENTRY POINT ──────────────────────────────────────────────────────

export default function StoryPage() {
  const [, setLocation] = useLocation();
  const back = () => setLocation("/");

  const hasWebGL  = canUseWebGL();
  const reducedMotion = prefersReducedMotion();

  // If no WebGL or user prefers reduced motion → static fallback
  if (!hasWebGL || reducedMotion) {
    return (
      <div style={{ background: "var(--k-bg)" }}>
        <Navbar />
        <StoryFallback />
      </div>
    );
  }

  return (
    // The outer div sets up the scroll space:
    //   - 100dvh for the pinned section height
    //   - PIN_LENGTHS × 100dvh extra for the scroll room while pinned
    //   - The BottomReveal appears after the pin releases
    <div style={{ background: "var(--k-bg)" }}>
      <Navbar />
      {/* Spacer that gives ScrollTrigger room to pin inside */}
      <div style={{ position: "relative" }}>
        <ScrollStoryScene onBack={back} />
      </div>

      {/* Appears once the pin releases */}
      <BottomReveal onBack={back} />
    </div>
  );
}
