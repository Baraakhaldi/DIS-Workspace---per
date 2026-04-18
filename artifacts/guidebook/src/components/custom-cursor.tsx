import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

const TEAL = "#1A8F99";
const WHITE = "#FFFFFF";

function parseRgb(css: string): { r: number; g: number; b: number; a: number } | null {
  const m = css.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
}

function srgbToLinear(c: number) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function getLuminance(r: number, g: number, b: number) {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function getBackgroundLuminanceAt(x: number, y: number): number {
  const el = document.elementFromPoint(x, y);
  if (!el) return 0;

  let node: Element | null = el;
  while (node && node !== document.body) {
    const bg = getComputedStyle(node).backgroundColor;
    const parsed = parseRgb(bg);
    if (parsed && parsed.a > 0.05) {
      return getLuminance(parsed.r, parsed.g, parsed.b);
    }
    node = node.parentElement;
  }
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const parsed = parseRgb(bodyBg);
  if (parsed) return getLuminance(parsed.r, parsed.g, parsed.b);
  return 0;
}

export function CustomCursor() {
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);

  const springConfig = { damping: 28, stiffness: 180, mass: 0.6 };
  const ringX = useSpring(dotX, springConfig);
  const ringY = useSpring(dotY, springConfig);

  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [cursorColor, setCursorColor] = useState(WHITE);

  useEffect(() => {
    let lastEl: Element | null = null;

    const onMove = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);

      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (el !== lastEl) {
        lastEl = el;
        const lum = getBackgroundLuminanceAt(e.clientX, e.clientY);
        setCursorColor(lum > 0.18 ? TEAL : WHITE);
      }
    };

    const onDown = () => setClicking(true);
    const onUp   = () => setClicking(false);
    const onEnter = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a, button, [role='button'], input, textarea, select, label"))
        setHovering(true);
    };
    const onLeave = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("a, button, [role='button'], input, textarea, select, label"))
        setHovering(false);
    };

    window.addEventListener("mousemove",  onMove);
    window.addEventListener("mousedown",  onDown);
    window.addEventListener("mouseup",    onUp);
    window.addEventListener("mouseover",  onEnter);
    window.addEventListener("mouseout",   onLeave);
    return () => {
      window.removeEventListener("mousemove",  onMove);
      window.removeEventListener("mousedown",  onDown);
      window.removeEventListener("mouseup",    onUp);
      window.removeEventListener("mouseover",  onEnter);
      window.removeEventListener("mouseout",   onLeave);
    };
  }, [dotX, dotY]);

  return (
    <>
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          borderColor: cursorColor,
        }}
        animate={{
          width:   hovering ? 48 : clicking ? 20 : 32,
          height:  hovering ? 48 : clicking ? 20 : 32,
          opacity: hovering ? 0.8 : 0.5,
        }}
        transition={{ duration: 0.18 }}
        className="fixed top-0 left-0 rounded-full border pointer-events-none z-[99999]"
      />

      <motion.div
        style={{
          x: dotX,
          y: dotY,
          translateX: "-50%",
          translateY: "-50%",
          backgroundColor: cursorColor,
        }}
        animate={{
          width:   clicking ? 3 : 5,
          height:  clicking ? 3 : 5,
          opacity: clicking ? 0.6 : 1,
        }}
        transition={{ duration: 0.1 }}
        className="fixed top-0 left-0 rounded-full pointer-events-none z-[99999]"
      />
    </>
  );
}
