import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Camera,
  ChevronRight,
  Clock,
  Flame,
  Map as MapIcon,
  Sparkles,
  Trophy,
  TrendingDown,
  TrendingUp,
  Users,
  Wind,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from "recharts";
import { AppShell } from "@/components/app/app-shell";
import { AqiGauge } from "@/components/app/aqi-gauge";
import { SeverityBadge } from "@/components/app/severity-badge";
import { Button } from "@/components/ui/button";
import {
  MOCK_FORECAST_24H,
  MOCK_HOTSPOTS,
  MOCK_REPORTS,
  MOCK_REWARDS,
} from "@/lib/mock-data";
import { CATEGORIES, severityFromAqi } from "@/lib/aqi";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AirGuard AI" },
      { name: "description", content: "Your neighborhood air quality at a glance." },
    ],
  }),
  component: DashboardPage,
});

const CURRENT_AQI = 148;

function DashboardPage() {
  const catLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
  const recentReports = MOCK_REPORTS.slice(0, 5);

  return (
    <AppShell
      title="Good evening, Ada"
      subtitle="Here's what your air looks like right now."
      actions={
        <Button asChild size="sm" className="rounded-xl">
          <Link to="/report"><Camera className="mr-1.5 h-4 w-4" /> New report</Link>
        </Button>
      }
    >
      {/* Stat cards row */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.06 } } }}
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <StatCard icon={Activity} label="Your reports" value="18" delta="+3 this week" trend="up" />
        <StatCard icon={Users} label="Community" value="12,481" delta="+142 today" trend="up" />
        <StatCard icon={Flame} label="Active hotspots" value="7" delta="-2 vs. yesterday" trend="down" />
        <StatCard icon={Trophy} label="Your points" value={MOCK_REWARDS.points.toLocaleString()} delta={`Level ${MOCK_REWARDS.level}`} />
      </motion.div>

      {/* Main grid */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {/* AQI summary */}
        <div className="rounded-3xl glass p-6 lg:col-span-2">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Live AQI · Indiranagar</p>
              <h2 className="mt-1 truncate font-display text-2xl font-semibold">Your neighborhood</h2>
              <p className="mt-1 text-sm text-muted-foreground">Updated 2 min ago · from 4 sensors + 12 reports</p>
            </div>
            <SeverityBadge aqi={CURRENT_AQI} />
          </div>
          <div className="mt-6 grid items-center gap-6 sm:grid-cols-[auto_1fr]">
            <AqiGauge value={CURRENT_AQI} />
            <div className="h-40 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_FORECAST_24H.slice(0, 12)}>
                  <defs>
                    <linearGradient id="aqiFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.72 0.18 155)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="oklch(0.72 0.18 155)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="hour" hide />
                  <YAxis hide domain={[0, 260]} />
                  <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--color-muted-foreground)" }} />
                  <Area type="monotone" dataKey="aqi" stroke="oklch(0.72 0.18 155)" strokeWidth={2.5} fill="url(#aqiFill)" />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Next 12h forecast</span>
                <Link to="/map" className="inline-flex items-center gap-1 text-brand hover:underline">
                  Open live map <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* AI prediction */}
        <div className="rounded-3xl glass p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand/15 text-brand">
              <Sparkles className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">AI Prediction · next 24h</p>
          </div>
          <p className="mt-4 font-display text-3xl font-semibold">
            Peak <span className="text-aq-unhealthy">182</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Expected around 7pm as evening traffic peaks and winds calm.</p>
          <div className="mt-4 h-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_FORECAST_24H}>
                <XAxis dataKey="hour" hide />
                <YAxis hide />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="aqi" stroke="oklch(0.7 0.15 210)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-background/40 px-3 py-2">
            <span className="text-xs text-muted-foreground">Confidence</span>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-border">
                <div className="h-full w-[86%] rounded-full bg-brand" />
              </div>
              <span className="text-xs font-medium">86%</span>
            </div>
          </div>
        </div>

        {/* Nearby hotspots */}
        <div className="rounded-3xl glass p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Nearby hotspots</p>
              <h3 className="mt-1 font-display text-lg font-semibold">Hottest zones around you</h3>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-xl">
              <Link to="/map">View map <ChevronRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </div>
          <ul className="mt-4 divide-y divide-border/60">
            {MOCK_HOTSPOTS.map((h) => (
              <li key={h.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
                <span className={`grid h-9 w-9 place-items-center rounded-xl bg-aq-${severityFromAqi(h.aqi)}/15 text-aq-${severityFromAqi(h.aqi)}`}>
                  <Wind className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{h.name}</p>
                  <p className="text-xs text-muted-foreground">{h.distance} away · {h.trend === "up" ? "rising" : "falling"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge aqi={h.aqi} />
                  {h.trend === "up" ? <TrendingUp className="h-4 w-4 text-aq-unhealthy" /> : <TrendingDown className="h-4 w-4 text-aq-good" />}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Rewards */}
        <div className="rounded-3xl glass p-6">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-aq-moderate/15 text-aq-moderate">
              <Trophy className="h-4 w-4" />
            </span>
            <p className="text-sm font-medium">Rewards</p>
          </div>
          <p className="mt-4 font-display text-3xl font-semibold">{MOCK_REWARDS.points.toLocaleString()} pts</p>
          <p className="text-xs text-muted-foreground">Level {MOCK_REWARDS.level} · {MOCK_REWARDS.nextLevelAt - MOCK_REWARDS.points} to next</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(MOCK_REWARDS.points / MOCK_REWARDS.nextLevelAt) * 100}%` }}
              transition={{ duration: 1 }}
              className="h-full rounded-full bg-gradient-to-r from-brand to-[oklch(0.7_0.15_210)]"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {MOCK_REWARDS.badges.map((b) => (
              <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full bg-background/50 px-2.5 py-1 text-xs ring-1 ring-border">
                <span>{b.icon}</span> {b.name}
              </span>
            ))}
          </div>
        </div>

        {/* Recent reports */}
        <div className="rounded-3xl glass p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Recent reports</p>
              <h3 className="mt-1 font-display text-lg font-semibold">From your community</h3>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-xl">
              <Link to="/map">All reports <ChevronRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </div>
          <ul className="mt-4 space-y-2.5">
            {recentReports.map((r) => (
              <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-background/40 p-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-lg">
                  {CATEGORIES.find((c) => c.id === r.category)?.emoji}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{catLabel(r.category)} · {r.location}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" /> {r.time} · by {r.reporter}
                  </p>
                </div>
                <SeverityBadge aqi={r.aqi} />
              </li>
            ))}
          </ul>
        </div>

        {/* Quick actions */}
        <div className="rounded-3xl glass p-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Quick actions</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <QuickAction to="/report" icon={Camera} label="Report pollution" />
            <QuickAction to="/map" icon={MapIcon} label="Live map" />
            <QuickAction to="/analysis" icon={Sparkles} label="AI analysis" />
            <QuickAction to="/dashboard" icon={Activity} label="My activity" />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

const tooltipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 12,
  fontSize: 12,
  color: "var(--color-foreground)",
};

function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  trend,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
}) {
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
      className="rounded-2xl glass p-4"
    >
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-foreground/80">
          <Icon className="h-4 w-4" />
        </span>
        {trend && (
          <span className={`text-xs ${trend === "up" ? "text-aq-good" : "text-aq-unhealthy"}`}>
            {trend === "up" ? "▲" : "▼"}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-2xl font-semibold">{value}</p>
      {delta && <p className="mt-0.5 text-[11px] text-muted-foreground">{delta}</p>}
    </motion.div>
  );
}

function QuickAction({
  to,
  icon: Icon,
  label,
}: {
  to: "/report" | "/map" | "/analysis" | "/dashboard";
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="group flex flex-col items-start gap-2 rounded-2xl bg-background/40 p-3 ring-1 ring-border transition-all hover:-translate-y-0.5 hover:bg-background/60 hover:ring-brand/40"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand/20 to-[oklch(0.7_0.15_210)]/20 text-brand">
        <Icon className="h-4 w-4" />
      </span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}