/**
 * gen-depth.mjs — offline depth-map generator for tower.jpg
 *
 * Reads public/tower.jpg (PNG format), performs per-pixel warm/cool colour
 * analysis (sandy tower = near/bright, blue sky = far/dark), applies a
 * separable box-blur to smooth depth edges, and saves the result as
 * public/tower-depth.png (greyscale PNG, same dimensions).
 *
 * Usage:  node gen-depth.mjs
 */

import { createReadStream, createWriteStream } from "fs";
import { PNG } from "pngjs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC  = path.join(__dirname, "public", "tower.jpg");   // actually a PNG
const DEST = path.join(__dirname, "public", "tower-depth.png");

console.log("Reading", SRC, "...");

const src = new PNG();
createReadStream(SRC).pipe(src);

src.on("parsed", function () {
  const { width: W, height: H, data } = this;
  console.log(`Image size: ${W}×${H}`);

  // ── Step 1: per-pixel warm/cool → depth value [0,1] ──────────────────────
  const raw = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = data[i * 4]     / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    // Warm sandy tones (tower) → near (1.0); cool blue (sky) → far (0.0)
    raw[i] = Math.max(0, Math.min(1, r * 1.25 + g * 0.1 - b * 1.35 + 0.28));
  }

  // ── Step 2: separable box-blur (radius 12) ───────────────────────────────
  const R = 12;
  const tmp     = new Float32Array(W * H);
  const blurred = new Float32Array(W * H);

  // Horizontal pass
  for (let y = 0; y < H; y++) {
    let sum = 0, cnt = 0;
    for (let x = 0; x < R; x++) { sum += raw[y * W + x]; cnt++; }
    for (let x = 0; x < W; x++) {
      if (x + R < W)      { sum += raw[y * W + x + R]; cnt++; }
      if (x - R - 1 >= 0) { sum -= raw[y * W + x - R - 1]; cnt--; }
      tmp[y * W + x] = sum / cnt;
    }
  }

  // Vertical pass
  for (let x = 0; x < W; x++) {
    let sum = 0, cnt = 0;
    for (let y = 0; y < R; y++) { sum += tmp[y * W + x]; cnt++; }
    for (let y = 0; y < H; y++) {
      if (y + R < H)      { sum += tmp[(y + R) * W + x]; cnt++; }
      if (y - R - 1 >= 0) { sum -= tmp[(y - R - 1) * W + x]; cnt--; }
      blurred[y * W + x] = sum / cnt;
    }
  }

  // ── Step 3: write greyscale PNG ──────────────────────────────────────────
  const out = new PNG({ width: W, height: H, colorType: 0 }); // colorType 0 = greyscale
  for (let i = 0; i < W * H; i++) {
    const v = Math.round(Math.max(0, Math.min(1, blurred[i])) * 255);
    out.data[i * 4]     = v; // R (treated as grey by colorType 0)
    out.data[i * 4 + 1] = v;
    out.data[i * 4 + 2] = v;
    out.data[i * 4 + 3] = 255;
  }

  const ws = createWriteStream(DEST);
  out.pack().pipe(ws);
  ws.on("finish", () => console.log("✅  Depth map written to", DEST));
});

src.on("error", (err) => { console.error("Error reading source:", err); process.exit(1); });
