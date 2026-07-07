import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Cloud,
  Gauge,
  Route as RouteIcon,
  Share2,
  ShieldAlert,
  Sparkles,
  Wind,
} from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/app/severity-badge";
import { MOCK_DETECTIONS, MOCK_RECOMMENDATIONS } from "@/lib/mock-data";
import { aqiLabel, severityFromAqi } from "@/lib/aqi";

export const Route = createFileRoute("/analysis")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "AI Analysis — AirGuard AI" },
      { name: "description", content: "AI-analyzed pollution report with detections and recommendations." },
    ],
  }),
  component: AnalysisPage,
});

// Reproducible mock analysis result
const RESULT = {
  category: "Industrial smoke plume",
  confidence: 0.94,
  estimatedAqi: 178,
  aqiImpact: 42, // added to local AQI
  windSpread: "NE at 8 km/h",
  affectedRadius: "1.4 km",
};

function AnalysisPage() {
  const sev = severityFromAqi(RESULT.estimatedAqi);

  return (
    <AppShell
      title="AI analysis complete"
      subtitle="Detections and recommendations for your report."
      actions={
        <>
          <Button asChild variant="ghost" size="sm" className="rounded-xl">
            <Link to="/report"><ArrowLeft className="mr-1 h-3.5 w-3.5" /> New report</Link>
          </Button>
          <Button size="sm" className="rounded-xl"><Share2 className="mr-1.5 h-3.5 w-3.5" /> Share</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Left: image with bounding boxes */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl glass p-4"
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-black">
            <div
              className="relative aspect-video w-full"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, oklch(0.3 0.03 240 / 0.4), oklch(0.14 0.03 240 / 0.6)), url('https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?auto=format&fit=crop&w=1200&q=60')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Scanline overlay */}
              <motion.div
                initial={{ y: "-100%" }}
                animate={{ y: "100%" }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-brand/25 to-transparent"
              />
              {/* Bounding boxes */}
              {MOCK_DETECTIONS.map((d, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + i * 0.15, duration: 0.4 }}
                  className="absolute rounded-md border-2 border-brand shadow-[0_0_0_2px_oklch(0.72_0.18_155/.25)]"
                  style={{
                    left: `${d.box.x}%`,
                    top: `${d.box.y}%`,
                    width: `${d.box.w}%`,
                    height: `${d.box.h}%`,
                  }}
                >
                  <span className="absolute -top-6 left-0 whitespace-nowrap rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold text-brand-foreground">
                    {d.label} · {(d.confidence * 100).toFixed(0)}%
                  </span>
                </motion.div>
              ))}
              {/* HUD corners */}
              {[
                "top-2 left-2 border-l-2 border-t-2",
                "top-2 right-2 border-r-2 border-t-2",
                "bottom-2 left-2 border-l-2 border-b-2",
                "bottom-2 right-2 border-r-2 border-b-2",
              ].map((c) => (
                <span key={c} className={`absolute h-4 w-4 border-brand/70 ${c}`} />
              ))}
            </div>
          </div>

          {/* Detections list */}
          <div className="mt-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Detections</p>
            <ul className="mt-2 space-y-2">
              {MOCK_DETECTIONS.map((d, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background/40 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{d.label}</p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${d.confidence * 100}%` }}
                        transition={{ duration: 1, delay: 0.2 + i * 0.1 }}
                        className="h-full rounded-full bg-brand"
                      />
                    </div>
                  </div>
                  <span className="font-mono text-sm">{(d.confidence * 100).toFixed(0)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        {/* Right: verdict + severity + recommendations */}
        <div className="space-y-4">
          <div className="rounded-3xl glass p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand/15 text-brand">
                <Sparkles className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium">AirGuard AI verdict</p>
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold leading-tight">
              {RESULT.category}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <SeverityBadge aqi={RESULT.estimatedAqi} />
              <span className="rounded-full bg-background/50 px-2.5 py-0.5 text-xs text-muted-foreground ring-1 ring-border">
                {(RESULT.confidence * 100).toFixed(0)}% confidence
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <Metric icon={Gauge} label="Estimated AQI" value={RESULT.estimatedAqi} sub={aqiLabel(RESULT.estimatedAqi)} sev={sev} />
              <Metric icon={AlertTriangle} label="Local AQI impact" value={`+${RESULT.aqiImpact}`} sub="in 500m" />
              <Metric icon={Wind} label="Wind spread" value={RESULT.windSpread} />
              <Metric icon={Cloud} label="Affected radius" value={RESULT.affectedRadius} />
            </div>

            {/* Severity meter */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Severity</span>
                <span>0 · 300+</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-gradient-to-r from-aq-good via-aq-moderate to-aq-hazardous">
                <motion.div
                  initial={{ x: 0 }}
                  animate={{ x: 0 }}
                  className="relative h-full"
                >
                  <motion.div
                    initial={{ left: 0 }}
                    animate={{ left: `${Math.min(100, (RESULT.estimatedAqi / 300) * 100)}%` }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                    className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-white shadow-md"
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="rounded-3xl glass p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-aq-unhealthy/15 text-aq-unhealthy">
                <ShieldAlert className="h-4 w-4" />
              </span>
              <p className="text-sm font-medium">Recommendations</p>
            </div>
            <ul className="mt-4 space-y-2.5">
              {MOCK_RECOMMENDATIONS.map((r, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 * i }}
                  className="flex items-start gap-2 rounded-xl bg-background/40 p-3 text-sm"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  <span>{r}</span>
                </motion.li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <Button asChild variant="outline" className="flex-1 rounded-xl">
                <Link to="/map"><RouteIcon className="mr-1.5 h-4 w-4" /> View on map</Link>
              </Button>
              <Button asChild className="flex-1 rounded-xl">
                <Link to="/dashboard">Back to dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  sub,
  sev,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  sub?: string;
  sev?: "good" | "moderate" | "unhealthy" | "hazardous";
}) {
  return (
    <div className="rounded-2xl bg-background/40 p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <p className={`mt-1 font-display text-xl font-semibold ${sev ? `text-aq-${sev}` : ""}`}>{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  );
}