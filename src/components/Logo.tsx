import { useEffect, useRef } from "react";
import { motion } from "motion/react";

const EASE = [0.25, 0.1, 0.25, 1] as const;

// The logo belongs to the landing page only: it fades out over the first
// quarter of a screen of scroll and comes back when the user returns to the top.
const FADE_DISTANCE = 0.25;

export function Logo() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const fade = window.innerHeight * FADE_DISTANCE;
      ref.current.style.opacity = String(Math.max(0, 1 - window.scrollY / fade));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed left-[16px] top-[16px] z-50 w-[124px] mix-blend-exclusion sm:left-[32px] sm:top-[32px] sm:w-[266px] lg:w-[355px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0 }}
      >
        <svg
          viewBox="0 0 430 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <text
            x="0"
            y="92"
            fontFamily="'Inter Tight', sans-serif"
            fontWeight="600"
            fontSize="82"
            letterSpacing="-4"
            fill="white"
          >
            Portfolio
          </text>
        </svg>
      </motion.div>
    </div>
  );
}
