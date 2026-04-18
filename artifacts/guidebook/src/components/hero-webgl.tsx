import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* ── WebGL support detection ─────────────────────────── */
function supportsWebGL(): boolean {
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

/* ── CSS fallback (no GPU / iframe sandbox) ──────────── */
function HeroFallback() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: "#f7f5f0",
      }}
    >
      <style>{`
        @keyframes blob1 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(60px,-40px) scale(1.08)} 66%{transform:translate(-30px,30px) scale(0.94)} }
        @keyframes blob2 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-70px,50px) scale(1.05)} 66%{transform:translate(40px,-20px) scale(0.96)} }
        @keyframes blob3 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(30px,60px) scale(0.92)} 66%{transform:translate(-50px,-40px) scale(1.07)} }
        @keyframes blob4 { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-40px,-60px) scale(1.04)} 66%{transform:translate(55px,30px) scale(0.95)} }
      `}</style>
      {[
        { style: { top: "5%",  left: "10%", width: 520, height: 520, background: "radial-gradient(circle, rgba(42,101,117,0.18) 0%, transparent 70%)", filter: "blur(72px)", animation: "blob1 9s ease-in-out infinite" } },
        { style: { top: "30%", right: "5%", width: 420, height: 420, background: "radial-gradient(circle, rgba(58,173,108,0.16) 0%, transparent 70%)", filter: "blur(80px)", animation: "blob2 7s ease-in-out infinite" } },
        { style: { bottom: "5%", left: "25%", width: 480, height: 480, background: "radial-gradient(circle, rgba(42,101,117,0.13) 0%, transparent 70%)", filter: "blur(90px)", animation: "blob3 11s ease-in-out infinite" } },
        { style: { top: "20%", left: "45%", width: 360, height: 360, background: "radial-gradient(circle, rgba(58,173,108,0.12) 0%, transparent 70%)", filter: "blur(65px)", animation: "blob4 8s ease-in-out infinite" } },
      ].map((b, i) => (
        <div key={i} style={{ position: "absolute", borderRadius: "50%", pointerEvents: "none", ...b.style }} />
      ))}
    </div>
  );
}

/* ── Three.js WebGL scene ─────────────────────────────── */
const COLS = 90;
const ROWS = 60;
const SPACING = 1.4;
const COLOR_A = new THREE.Color("#2A6575");
const COLOR_B = new THREE.Color("#3AAD6C");

function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
    camera.position.set(0, 38, 68);
    camera.lookAt(0, 0, 0);

    const count = COLS * ROWS;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const offsetX = ((COLS - 1) * SPACING) / 2;
    const offsetZ = ((ROWS - 1) * SPACING) / 2;
    const tmpColor = new THREE.Color();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        positions[i * 3]     = c * SPACING - offsetX;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = r * SPACING - offsetZ;
        tmpColor.lerpColors(COLOR_A, COLOR_B, c / (COLS - 1));
        colors[i * 3]     = tmpColor.r;
        colors[i * 3 + 1] = tmpColor.g;
        colors[i * 3 + 2] = tmpColor.b;
      }
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", posAttr);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({ size: 0.55, vertexColors: true, transparent: true, opacity: 0.78, sizeAttenuation: true });
    scene.add(new THREE.Points(geo, mat));

    let mouseNx = 0.5, mouseNy = 0.5, isHovering = false;
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseNx = (e.clientX - rect.left) / rect.width;
      mouseNy = (e.clientY - rect.top) / rect.height;
      isHovering = true;
    };
    const onLeave = () => { isHovering = false; };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0, t = 0;
    const pos = posAttr.array as Float32Array;
    const col = geo.attributes.color.array as Float32Array;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      t += 0.012;
      const mwx = (mouseNx - 0.5) * COLS * SPACING;
      const mwz = (mouseNy - 0.5) * ROWS * SPACING;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          const px = pos[i * 3];
          const pz = pos[i * 3 + 2];
          const wave =
            Math.sin(t + c * 0.22) * 1.8 +
            Math.sin(t * 0.7 + r * 0.18) * 1.3 +
            Math.sin(t * 1.3 + (c + r) * 0.14) * 0.9;
          let ripple = 0;
          if (isHovering) {
            const dx = px - mwx, dz = pz - mwz;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < 14) {
              const pull = 1 - dist / 14;
              ripple = pull * pull * 10 * Math.sin(dist * 0.5 - t * 4);
            }
          }
          const y = wave + ripple;
          pos[i * 3 + 1] = y;
          const t01 = Math.max(0, Math.min(1, (y + 4) / 12));
          tmpColor.lerpColors(COLOR_A, COLOR_B, (c / (COLS - 1)) * 0.6 + t01 * 0.4);
          col[i * 3]     = tmpColor.r;
          col[i * 3 + 1] = tmpColor.g;
          col[i * 3 + 2] = tmpColor.b;
        }
      }
      posAttr.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      camera.position.x = Math.sin(t * 0.05) * 5;
      camera.position.y = 38 + Math.sin(t * 0.08) * 2;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
      ro.disconnect();
      renderer.dispose();
      geo.dispose();
      mat.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
    />
  );
}

/* ── Public export — auto-selects WebGL or CSS fallback ── */
export default function HeroWebGL({ className }: { className?: string }) {
  const [webgl] = useState(() => supportsWebGL());
  return (
    <div className={className} style={{ position: "absolute", inset: 0 }}>
      {webgl ? <HeroCanvas /> : <HeroFallback />}
    </div>
  );
}
