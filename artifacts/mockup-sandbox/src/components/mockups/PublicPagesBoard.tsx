import { useState } from "react";

const PAGES = [
  { label: "Home / الرئيسية", path: "/" },
  { label: "Apply / تقديم", path: "/apply" },
  { label: "News / أخبار", path: "/news" },
];

const DESKTOP_W = 1280;
const DESKTOP_H = 720;
const MOBILE_W = 390;
const MOBILE_H = 844;

function getOrigin(): string {
  return window.location.origin;
}

function FrameCard({
  label,
  path,
  frameW,
  frameH,
  displayW,
  displayH,
}: {
  label: string;
  path: string;
  frameW: number;
  frameH: number;
  displayW: number;
  displayH: number;
}) {
  const [loaded, setLoaded] = useState(false);
  const scale = displayW / frameW;
  const scaledH = frameH * scale;
  const src = getOrigin() + path;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.6rem",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "#6b7280",
          letterSpacing: "0.03em",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {label}
      </div>
      <div
        style={{
          width: displayW,
          height: displayH !== displayW / frameW * frameH ? displayW / frameW * frameH : scaledH,
          position: "relative",
          borderRadius: "0.5rem",
          overflow: "hidden",
          boxShadow: "0 2px 12px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.08)",
          background: "#f3f4f6",
          flexShrink: 0,
        }}
      >
        {!loaded && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9ca3af",
              fontSize: "0.8rem",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Loading…
          </div>
        )}
        <div
          style={{
            width: frameW,
            height: frameH,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        >
          <iframe
            src={src}
            width={frameW}
            height={frameH}
            style={{ border: "none", display: "block" }}
            onLoad={() => setLoaded(true)}
            title={label}
          />
        </div>
      </div>
      <div
        style={{
          fontSize: "0.68rem",
          color: "#9ca3af",
          fontFamily: "monospace",
        }}
      >
        {frameW}×{frameH}
      </div>
    </div>
  );
}

export default function PublicPagesBoard() {
  const DESKTOP_DISPLAY_W = 420;
  const MOBILE_DISPLAY_W = 195;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
        overflowX: "auto",
      }}
    >
      <h1
        style={{
          fontSize: "1.1rem",
          fontWeight: 700,
          color: "#111827",
          marginBottom: "0.25rem",
        }}
      >
        Public Pages — Responsive Preview
      </h1>
      <p style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "2rem" }}>
        Desktop (1280×720) and mobile iPhone 12 (390×844) side-by-side
      </p>

      {/* ── Desktop row ── */}
      <div style={{ marginBottom: "2.5rem" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "1rem",
            padding: "0.3rem 0.85rem",
            background: "#e0f2fe",
            borderRadius: "999px",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#0369a1",
          }}
        >
          <span>🖥</span> معاينة سطح المكتب — Desktop Preview
        </div>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "nowrap" }}>
          {PAGES.map((page) => (
            <FrameCard
              key={`desktop-${page.path}`}
              label={page.label}
              path={page.path}
              frameW={DESKTOP_W}
              frameH={DESKTOP_H}
              displayW={DESKTOP_DISPLAY_W}
              displayH={(DESKTOP_H * DESKTOP_DISPLAY_W) / DESKTOP_W}
            />
          ))}
        </div>
      </div>

      {/* ── Mobile row ── */}
      <div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "1rem",
            padding: "0.3rem 0.85rem",
            background: "#f0fdf4",
            borderRadius: "999px",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#15803d",
          }}
        >
          <span>📱</span> معاينة الجوال — Mobile Preview
        </div>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "nowrap" }}>
          {PAGES.map((page) => (
            <FrameCard
              key={`mobile-${page.path}`}
              label={page.label}
              path={page.path}
              frameW={MOBILE_W}
              frameH={MOBILE_H}
              displayW={MOBILE_DISPLAY_W}
              displayH={(MOBILE_H * MOBILE_DISPLAY_W) / MOBILE_W}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
