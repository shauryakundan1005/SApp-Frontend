import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Play, Sparkles } from "lucide-react";

export default function HeroPlay3D() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-80, 80], [14, -14]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(x, [-80, 80], [-14, 14]), {
    stiffness: 180,
    damping: 20,
  });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex h-64 w-64 items-center justify-center select-none sm:h-72 sm:w-72"
      style={{ perspective: 900 }}
    >
      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#7C3AED]/40 via-[#9B5CFF]/25 to-[#C084FC]/30 blur-3xl" />

      {/* Outer orbiting ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute h-56 w-56 rounded-full border border-dashed border-[#A78BFA]/25 sm:h-64 sm:w-64"
      />

      {/* Floating decorative pills */}
      <motion.div
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="glass-surface pointer-events-none absolute top-4 right-2 flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#C084FC] shadow-lg"
      >
        <Sparkles className="h-3 w-3" />
        4K Ready
      </motion.div>

      <motion.div
        animate={{ y: [5, -5, 5] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        className="glass-surface pointer-events-none absolute bottom-6 left-1 rounded-full px-3 py-1 text-[11px] font-medium text-[#F5F3FA]/90 shadow-lg"
      >
        Creator Studio
      </motion.div>

      {/* 3D Play Sculpture */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative flex h-36 w-36 items-center justify-center rounded-[2.2rem] border border-[#C084FC]/35 bg-gradient-to-br from-[#201B2B] via-[#171521] to-[#111019] shadow-[0_24px_60px_rgba(124,58,237,0.35)] sm:h-40 sm:w-40"
      >
        {/* Inner beveled glass plate */}
        <div
          style={{ transform: "translateZ(20px)" }}
          className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#7C3AED] via-[#9B5CFF] to-[#C084FC] shadow-[0_12px_35px_rgba(155,92,255,0.55)] sm:h-28 sm:w-28"
        >
          <Play
            style={{ transform: "translateZ(35px)" }}
            className="h-11 w-11 translate-x-[2px] fill-white text-white drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
          />
        </div>
      </motion.div>
    </div>
  );
}
