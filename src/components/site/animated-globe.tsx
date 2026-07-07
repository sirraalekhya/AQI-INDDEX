import { motion } from "framer-motion";

/**
 * Pure-SVG animated globe with rotating meridians and pollution hotspots.
 * No external map dependency; safe to render on any route.
 */
export function AnimatedGlobe() {
  const hotspots = [
    { cx: 120, cy: 110, sev: "aq-hazardous", delay: 0 },
    { cx: 175, cy: 145, sev: "aq-unhealthy", delay: 0.4 },
    { cx: 95, cy: 170, sev: "aq-moderate", delay: 0.8 },
    { cx: 160, cy: 95, sev: "aq-good", delay: 1.2 },
    { cx: 205, cy: 175, sev: "aq-unhealthy", delay: 1.6 },
  ];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* glow */}
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,oklch(0.72_0.18_155/.35),transparent_60%)] blur-2xl" />
      <motion.div
        className="absolute inset-0"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 60, ease: "linear" }}
      >
        <svg viewBox="0 0 280 280" className="h-full w-full">
          <defs>
            <radialGradient id="sphere" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="oklch(0.35 0.06 220)" />
              <stop offset="60%" stopColor="oklch(0.22 0.05 240)" />
              <stop offset="100%" stopColor="oklch(0.14 0.03 240)" />
            </radialGradient>
            <linearGradient id="ring" x1="0" x2="1">
              <stop offset="0%" stopColor="oklch(0.72 0.18 155 / 0)" />
              <stop offset="50%" stopColor="oklch(0.72 0.18 155 / .9)" />
              <stop offset="100%" stopColor="oklch(0.72 0.18 155 / 0)" />
            </linearGradient>
          </defs>
          <circle cx="140" cy="140" r="120" fill="url(#sphere)" stroke="oklch(1 0 0 / .1)" />
          {/* meridians */}
          {[0.35, 0.55, 0.75, 0.95].map((r, i) => (
            <ellipse key={i} cx="140" cy="140" rx={120 * r} ry="120" fill="none" stroke="oklch(1 0 0 / .12)" />
          ))}
          {/* parallels */}
          {[-60, -30, 0, 30, 60].map((y) => (
            <ellipse key={y} cx="140" cy={140 + y} rx="120" ry={Math.max(6, 120 - Math.abs(y) * 1.8)} fill="none" stroke="oklch(1 0 0 / .1)" />
          ))}
          <circle cx="140" cy="140" r="120" fill="none" stroke="url(#ring)" strokeWidth="1.5" />
        </svg>
      </motion.div>

      {/* hotspots (counter-rotating so they don't spin) */}
      <svg viewBox="0 0 280 280" className="absolute inset-0 h-full w-full">
        {hotspots.map((h, i) => (
          <g key={i}>
            <circle cx={h.cx} cy={h.cy} r="18" fill={`var(--color-${h.sev})`} opacity="0.15">
              <animate attributeName="r" values="8;22;8" dur="2.8s" begin={`${h.delay}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values=".35;0;0.35" dur="2.8s" begin={`${h.delay}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={h.cx} cy={h.cy} r="4" fill={`var(--color-${h.sev})`} />
          </g>
        ))}
      </svg>
    </div>
  );
}