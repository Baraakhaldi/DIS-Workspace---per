import { useState } from "react";

const PAGES = [
  { label: "Guidebook / الدليل", path: "/guidebook" },
  { label: "Chapter 2 / الفصل 2", path: "/guidebook/chapter-2/budget-setup" },
  { label: "User Profile / الملف الشخصي", path: "/user/profile" },
];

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
}: {
  label: string;
  path: string;
  frameW: number;
  frameH: number;
  displayW: number;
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
          height: scaledH,
          position: "relative",
          borderRadius: "1rem",
          overflow: "hidden",
          boxShadow: "0 2px 18px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.08)",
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

export default function GuidebookPagesBoard() {
  const MOBILE_DISPLAY_W = 220;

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
        Guidebook &amp; User Pages — Mobile Preview
      </h1>
      <p style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "2rem" }}>
        iPhone 12 (390×844) — Guidebook, Chapter 1, and User Profile
      </p>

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
            />
          ))}
        </div>
      </div>
    </div>
  );
}
