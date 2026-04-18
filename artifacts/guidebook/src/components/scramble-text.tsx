import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

interface ScrambleTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  trigger?: boolean;
}

export function ScrambleText({ text, className, style, trigger = true }: ScrambleTextProps) {
  const [displayed, setDisplayed] = useState(text);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!trigger) return;

    let iteration = 0;
    const total = text.length * 3;

    const animate = () => {
      setDisplayed(
        text
          .split("")
          .map((char, i) => {
            if (char === " ") return " ";
            if (i < iteration / 3) return text[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join(""),
      );

      iteration++;
      if (iteration <= total) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayed(text);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [text, trigger]);

  return (
    <span className={className} style={style}>
      {displayed}
    </span>
  );
}
