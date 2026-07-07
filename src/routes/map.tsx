import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Cloud,
  Filter,
  Layers,
  Locate,
  Radio,
  Satellite,
  Search,
  Waves,
  Wind,
} from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { CATEGORIES, type CategoryId, type Severity } from "@/lib/aqi";

const PollutionMap = lazy(() =>
  import("@/components/app/pollution-map").then((m) => ({ default: m.PollutionMap })),
);

export const Route = createFileRoute("/map")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Live Pollution Map — AirGuard AI" },
      { name: "description", content: "Interactive hyperlocal pollution map with heatmap, sensors, and citizen reports." },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const [search, setSearch] = useState("");
  const [hour, setHour] = useState(new Date().getHours());
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [showWind, setShowWind] = useState(false);
  const [severity, setSeverity] = useState<Record<Severity, boolean>>({
    good: true, moderate: true, unhealthy: true, hazardous: true,
  });
  const [categories, setCategories] = useState<Record<CategoryId, boolean>>(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.id, true])) as Record<CategoryId, boolean>,
  );

  const filters = useMemo(
    () => ({ severity, categories, hour, showHeatmap, showSensors, showWind }),
    [severity, categories, hour, showHeatmap, showSensors, showWind],
  );

  return (
    <AppShell title="Live Pollution Map" fullBleed>
      <div className="mx-auto grid max-w-[1400px] gap-4 px-4 pb-8 sm:px-6 lg:grid-cols-[320px_1fr]">
        {/* Filter panel */}
        <motion.aside
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="order-2 h-fit rounded-3xl glass p-5 lg:order-1"
        >
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-accent"><Filter className="h-4 w-4" /></span>
            <p className="text-sm font-semibold">Filters</p>
          </div>

          <div className="mt-4">
            <label className="text-xs text-muted-foreground">Search location</label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try 'Indiranagar'" className="pl-9" />
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label className="text-xs text-muted-foreground">Time · {String(hour).padStart(2, "0")}:00</label>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Today</span>
            </div>
            <Slider className="mt-2" value={[hour]} onValueChange={([v]) => setHour(v)} min={0} max={23} step={1} />
          </div>

          <FilterGroup title="Severity">
            {(Object.keys(severity) as Severity[]).map((s) => (
              <PillToggle
                key={s}
                active={severity[s]}
                onClick={() => setSeverity((prev) => ({ ...prev, [s]: !prev[s] }))}
                colorClass={`bg-aq-${s}`}
                label={s[0].toUpperCase() + s.slice(1)}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Category">
            {CATEGORIES.map((c) => (
              <PillToggle
                key={c.id}
                active={categories[c.id]}
                onClick={() => setCategories((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                label={<><span className="mr-1">{c.emoji}</span>{c.label}</>}
              />
            ))}
          </FilterGroup>

          <FilterGroup title="Layers">
            <LayerRow icon={Waves} label="Heatmap" checked={showHeatmap} onChange={setShowHeatmap} />
            <LayerRow icon={Radio} label="Sensors" checked={showSensors} onChange={setShowSensors} />
            <LayerRow icon={Wind} label="Wind" checked={showWind} onChange={setShowWind} />
          </FilterGroup>

          <div className="mt-5 flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl" size="sm">
              <Locate className="mr-1.5 h-3.5 w-3.5" /> My location
            </Button>
            <Button variant="outline" className="flex-1 rounded-xl" size="sm">
              <Layers className="mr-1.5 h-3.5 w-3.5" /> Base
            </Button>
          </div>

          <Legend />
        </motion.aside>

        {/* Map */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="order-1 h-[calc(100dvh-8rem)] min-h-[520px] overflow-hidden rounded-3xl border border-border shadow-2xl shadow-black/10 lg:order-2"
        >
          <Suspense fallback={<MapSkeleton />}>
            <PollutionMap filters={filters} />
          </Suspense>
        </motion.div>
      </div>
    </AppShell>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function PillToggle({
  active,
  onClick,
  label,
  colorClass,
}: {
  active: boolean;
  onClick: () => void;
  label: React.ReactNode;
  colorClass?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-active={active}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-2.5 py-1 text-xs transition-all data-[active=false]:opacity-40 data-[active=true]:border-brand/40 data-[active=true]:bg-brand/10"
    >
      {colorClass && <span className={`h-2 w-2 rounded-full ${colorClass}`} />}
      {label}
    </button>
  );
}

function LayerRow({
  icon: Icon,
  label,
  checked,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex w-full items-center justify-between rounded-xl bg-background/40 px-3 py-2">
      <span className="flex items-center gap-2 text-sm">
        <Icon className="h-4 w-4 text-muted-foreground" /> {label}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function Legend() {
  const items: Array<{ label: string; sev: Severity }> = [
    { label: "0-50 Good", sev: "good" },
    { label: "51-100 Moderate", sev: "moderate" },
    { label: "101-200 Unhealthy", sev: "unhealthy" },
    { label: "201+ Hazardous", sev: "hazardous" },
  ];
  return (
    <div className="mt-5 rounded-2xl bg-background/40 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Legend</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((i) => (
          <li key={i.sev} className="flex items-center gap-2 text-xs">
            <span className={`h-2.5 w-2.5 rounded-full bg-aq-${i.sev}`} />
            {i.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MapSkeleton() {
  return (
    <div className="grid h-full w-full place-items-center bg-accent/30">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Cloud className="h-4 w-4 animate-pulse" />
        <Satellite className="h-4 w-4 animate-pulse" />
        Loading map…
      </div>
    </div>
  );
}