export function AmbientBlobs() {
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {/* Blob 1 — large teal, top-left */}
      <div style={{
        position: "absolute",
        width: 720,
        height: 720,
        top: "-12%",
        left: "-18%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(17,95,102,0.32) 0%, rgba(17,95,102,0.12) 45%, transparent 72%)",
        filter: "blur(80px)",
        animation: "blob-float-1 22s ease-in-out infinite",
        willChange: "transform",
      }} />

      {/* Blob 2 — bright teal, bottom-right */}
      <div style={{
        position: "absolute",
        width: 620,
        height: 620,
        bottom: "-14%",
        right: "-10%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(26,171,181,0.25) 0%, rgba(26,171,181,0.08) 50%, transparent 72%)",
        filter: "blur(90px)",
        animation: "blob-float-2 18s ease-in-out infinite",
        willChange: "transform",
        animationDelay: "3s",
      }} />

      {/* Blob 3 — deep blue-teal, center */}
      <div style={{
        position: "absolute",
        width: 480,
        height: 480,
        top: "30%",
        left: "40%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(10,55,75,0.38) 0%, rgba(10,55,75,0.12) 50%, transparent 72%)",
        filter: "blur(100px)",
        animation: "blob-float-3 26s ease-in-out infinite",
        willChange: "transform",
        animationDelay: "1.5s",
      }} />

      {/* Blob 4 — accent teal, top-right */}
      <div style={{
        position: "absolute",
        width: 400,
        height: 400,
        top: "-5%",
        right: "15%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(26,171,181,0.18) 0%, rgba(26,171,181,0.06) 50%, transparent 72%)",
        filter: "blur(70px)",
        animation: "blob-float-4 20s ease-in-out infinite",
        willChange: "transform",
        animationDelay: "6s",
      }} />

      {/* Blob 5 — deep teal, bottom-left */}
      <div style={{
        position: "absolute",
        width: 550,
        height: 550,
        bottom: "5%",
        left: "8%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(17,95,102,0.22) 0%, rgba(17,95,102,0.07) 50%, transparent 72%)",
        filter: "blur(110px)",
        animation: "blob-float-5 24s ease-in-out infinite",
        willChange: "transform",
        animationDelay: "9s",
      }} />

      {/* Blob 6 — very faint bright center glow */}
      <div style={{
        position: "absolute",
        width: 300,
        height: 300,
        top: "55%",
        left: "22%",
        borderRadius: "50%",
        background: "radial-gradient(circle at center, rgba(26,171,181,0.14) 0%, transparent 65%)",
        filter: "blur(60px)",
        animation: "blob-float-2 15s ease-in-out infinite",
        willChange: "transform",
        animationDelay: "4.5s",
      }} />
    </div>
  );
}
