import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, type Easing } from "framer-motion";

interface IntroAnimationProps {
  onComplete: () => void;
}

type Phase = "waiting" | "reveal" | "hold" | "morph" | "exit";

export function IntroAnimation({ onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<Phase>("waiting");
  const [visible, setVisible] = useState(true);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    document.fonts.ready.then(() => {
      setPhase("reveal");
      timers.push(setTimeout(() => setPhase("hold"), 1800));
      timers.push(setTimeout(() => setPhase("morph"), 3200));
      timers.push(setTimeout(() => {
        onCompleteRef.current();
        setPhase("exit");
      }, 5000));
      timers.push(setTimeout(() => setVisible(false), 5700));
    });

    return () => timers.forEach(clearTimeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSkip = () => {
    onComplete();
    setVisible(false);
  };

  const isMorph  = phase === "morph" || phase === "exit";
  const isExit   = phase === "exit";
  const isReveal = phase !== "waiting";

  const morphEase: Easing = [0.4, 0, 0.2, 1];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[9999] overflow-hidden"
          initial={{ opacity: 1 }}
          animate={{ opacity: isExit ? 0 : 1 }}
          transition={{ duration: 0.65, ease: "easeInOut" }}
        >
          <motion.img
            src="/campus.jpg"
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: isMorph ? 1 : 0 }}
            transition={{ duration: 1.8, ease: morphEase, delay: 0.1 }}
          />

          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/80 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: isMorph ? 1 : 0 }}
            transition={{ duration: 1.8, ease: morphEase, delay: 0.2 }}
          />

          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "#115F66" }}
            initial={{ opacity: 1 }}
            animate={{ opacity: isMorph ? 0 : 1 }}
            transition={{ duration: 2.2, ease: morphEase }}
          />

          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundColor: "#115F66", mixBlendMode: "color" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: isMorph ? 0.32 : 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none"
            animate={{ opacity: isMorph ? 0 : 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            <div style={{ height: "clamp(3rem, 9vw, 5.5rem)" }} />

            <div className="overflow-hidden mt-1">
              <motion.div
                initial={{ y: 32, opacity: 0 }}
                animate={isReveal ? { y: 0, opacity: 1 } : { y: 32, opacity: 0 }}
                transition={{ delay: 0.22, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="text-[clamp(0.75rem,2vw,1.1rem)] tracking-[0.35em] uppercase font-medium"
                style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
              >
                King Fahd University of Petroleum &amp; Minerals
              </motion.div>
            </div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={isReveal ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ delay: 1.0, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="my-8 w-24 h-px origin-left"
              style={{ backgroundColor: "rgba(255,255,255,0.35)" }}
            />

            <motion.div
              initial={{ opacity: 0 }}
              animate={isReveal ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 1.3, duration: 0.8 }}
              className="text-[clamp(0.65rem,1.8vw,0.9rem)] tracking-[0.2em] uppercase"
              style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
            >
              Interactive Guidebook
            </motion.div>
          </motion.div>

          <motion.div
            style={{
              position: "fixed",
              top: "38vh",
              left: "50%",
              transform: "translate(-50%, -50%)",
              color: "#FFFFFF",
              fontFamily: "'KFUPM Display', sans-serif",
              fontWeight: 900,
              fontSize: "clamp(2.5rem, 8vw, 5rem)",
              lineHeight: 1,
              userSelect: "none",
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "waiting" || isMorph ? 0 : 1 }}
            transition={{ duration: 0.25 }}
          >
            KFUPM
          </motion.div>

          <AnimatePresence>
            {!isMorph && (
              <motion.button
                key="skip"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
                transition={{ delay: 2.0, duration: 0.6 }}
                onClick={handleSkip}
                className="fixed bottom-8 right-8 text-xs tracking-widest uppercase"
                style={{ color: "#FFFFFF", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
              >
                Skip →
              </motion.button>
            )}
          </AnimatePresence>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
