"use client"

import {
  Area,
  ComposedChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts"
import type { ForecastPoint } from "@/lib/data"

export function ForecastChart({ data }: { data: ForecastPoint[] }) {
  // Build stacked areas: band base (p10) transparent + range (p90-p10) shaded.
  const chartData = data.map((d) => ({
    hour: d.hour,
    p50: d.p50,
    base: d.p10,
    range: d.p90 - d.p10,
    p10: d.p10,
    p90: d.p90,
  }))

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="hour"
            tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
            interval={3}
            tickLine={false}
            axisLine={{ stroke: "var(--color-border)" }}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            width={40}
            label={{
              value: "µg/m³",
              angle: -90,
              position: "insideLeft",
              offset: 14,
              style: { fontSize: 10, fill: "var(--color-muted-foreground)" },
            }}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-popover)",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--color-foreground)", fontWeight: 600 }}
            formatter={(value: number, name) => {
              const label =
                name === "p50" ? "Median" : name === "range" ? "Upper (90th)" : name
              return [`${value} µg/m³`, label as string]
            }}
          />
          {/* transparent base to offset the stacked band */}
          <Area
            type="monotone"
            dataKey="base"
            stackId="band"
            stroke="none"
            fill="transparent"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="range"
            stackId="band"
            stroke="none"
            fill="var(--color-chart-1)"
            fillOpacity={0.15}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="p50"
            stroke="var(--color-chart-1)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function SensorSparkline({
  data,
  height = 120,
}: {
  data: { time: string; pm25: number }[]
  height?: number
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }}
            interval={2}
            tickLine={false}
            axisLine={{ stroke: "var(--color-border)" }}
          />
          <YAxis
            tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            width={34}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-popover)",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            formatter={(value: number) => [`${value} µg/m³`, "PM2.5"]}
          />
          <Line
            type="monotone"
            dataKey="pm25"
            stroke="var(--color-chart-4)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
