import { motion } from "framer-motion";
import { aqiLabel, severityFromAqi } from "@/lib/aqi";

export function AqiGauge({ value, size = 220 }: { value: number; size?: number }) {
  const sev = severityFromAqi(value);
  const pct = Math.min(1, value / 300);
  const stroke = 14;
  const r = size / 2 - stroke;
  const c = 2 * Math.PI * r;
  const dash = c * 0.75; // 3/4 circle
  const filled = dash * pct;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="rotate-[135deg]">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} stroke="oklch(1 0 0 / .08)" fill="none" strokeLinecap="round" strokeDasharray={`${dash} ${c}`} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          stroke={`var(--color-aq-${sev})`}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${c}` }}
          animate={{ strokeDasharray: `${filled} ${c}` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">AQI</p>
        <p className={`font-display text-5xl font-bold text-aq-${sev}`}>{value}</p>
        <p className="mt-1 text-sm font-medium">{aqiLabel(value)}</p>
      </div>
    </div>
  );
}