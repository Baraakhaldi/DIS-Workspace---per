import { motion } from "framer-motion";

interface BreathingProgressProps {
  current: number;
  total: number;
}

export function BreathingProgress({ current, total }: BreathingProgressProps) {
  const progress = total > 1 ? current / (total - 1) : 1;

  return (
    <div className="flex flex-col items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => {
        const isActive = i === current;
        const isPast = i < current;

        return (
          <motion.div
            key={i}
            animate={{
              height: isActive ? 20 : 4,
              opacity: isActive ? 1 : isPast ? 0.5 : 0.2,
              backgroundColor: isActive ? "#115F66" : isPast ? "#115F66" : "#9CA3AF",
            }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            style={{ width: 2, borderRadius: 2 }}
          />
        );
      })}
    </div>
  );
}
