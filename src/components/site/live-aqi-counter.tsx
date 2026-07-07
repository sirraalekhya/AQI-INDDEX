import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";

function severity(aqi: number) {
  if (aqi <= 50) return { label: "Good", color: "text-aq-good", bg: "bg-aq-good/15", ring: "ring-aq-good/30" };
  if (aqi <= 100) return { label: "Moderate", color: "text-aq-moderate", bg: "bg-aq-moderate/15", ring: "ring-aq-moderate/30" };
  if (aqi <= 200) return { label: "Unhealthy", color: "text-aq-unhealthy", bg: "bg-aq-unhealthy/15", ring: "ring-aq-unhealthy/30" };
  return { label: "Hazardous", color: "text-aq-hazardous", bg: "bg-aq-hazardous/15", ring: "ring-aq-hazardous/30" };
}

export function LiveAqiCounter({ target = 142, label = "Live neighborhood AQI" }: { target?: number; label?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [display, setDisplay] = useState(0);
  const sev = severity(display);

  useEffect(() => {
    const controls = animate(mv, target, { duration: 1.8, ease: "easeOut" });
    const unsub = rounded.on("change", (v) => setDisplay(v));
    return () => {
      controls.stop();
      unsub();
    };
  }, [mv, rounded, target]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={`inline-flex items-center gap-3 rounded-2xl glass px-4 py-3 ring-1 ${sev.ring}`}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${sev.bg}`} />
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${sev.color.replace("text-", "bg-")}`} />
      </span>
      <div className="text-left">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</p>
        <p className="font-display text-2xl font-semibold leading-none">
          <span className={sev.color}>{display}</span>
          <span className="ml-2 text-sm font-medium text-muted-foreground">{sev.label}</span>
        </p>
      </div>
    </motion.div>
  );
}