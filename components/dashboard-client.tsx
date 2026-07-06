"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import {
  Activity,
  Radio,
  Clock,
  ArrowUpDown,
  MapPin,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Satellite,
  Camera,
} from "lucide-react"
import { toast } from "sonner"
import { MapView } from "@/components/map-view"
import type { MapPoint } from "@/components/pollution-map"
import { SensorSparkline } from "@/components/forecast-chart"
import { EvidenceIcons, SeverityBadge, StatusBadge } from "@/components/status-badges"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  SEVERITY_HEX,
  activeHotspots,
  avgResponseMins,
  hotspots,
  neighbourhoods,
  sensors,
  sensorsOnline,
  severityRank,
  timeSince,
  type HotspotStatus,
} from "@/lib/data"

type SortKey = "severity" | "confidence" | "time"

function SummaryStrip() {
  const stats = [
    {
      label: "Active hotspots",
      value: activeHotspots.length,
      icon: Activity,
      hint: `${activeHotspots.filter((h) => h.severity === "Critical").length} critical`,
    },
    {
      label: "Sensors online",
      value: `${sensorsOnline}/${sensors.length}`,
      icon: Radio,
      hint: `${sensors.filter((s) => s.status === "degraded").length} degraded`,
    },
    {
      label: "Avg. response time",
      value: `${avgResponseMins} min`,
      icon: Clock,
      hint: "target ≤ 15 min",
    },
  ]
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {stats.map((s) => (
        <div key={s.label} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <s.icon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-xl font-semibold tabular-nums leading-tight">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.hint}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardClient() {
  const [sortKey, setSortKey] = useState<SortKey>("severity")
  const [selectedId, setSelectedId] = useState<string | null>(activeHotspots[0]?.id ?? null)
  const [statuses, setStatuses] = useState<Record<string, HotspotStatus>>({})
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [pendingAction, setPendingAction] = useState<HotspotStatus | null>(null)
  const [noteDraft, setNoteDraft] = useState("")

  const list = useMemo(() => {
    const arr = [...activeHotspots]
    arr.sort((a, b) => {
      if (sortKey === "severity") return severityRank(b.severity) - severityRank(a.severity)
      if (sortKey === "confidence") return b.confidence - a.confidence
      return new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime()
    })
    return arr
  }, [sortKey])

  const selected = hotspots.find((h) => h.id === selectedId) ?? null
  const currentStatus = (id: string, fallback: HotspotStatus) => statuses[id] ?? fallback

  const points: MapPoint[] = useMemo(
    () =>
      list.map((h) => ({
        id: h.id,
        position: h.position,
        color: SEVERITY_HEX[h.severity],
        label: `${h.neighbourhoodName} · ${h.category}`,
        selected: h.id === selectedId,
      })),
    [list, selectedId],
  )

  function applyAction() {
    if (!selected || !pendingAction) return
    if (!noteDraft.trim()) {
      toast.error("A note is required before changing status.")
      return
    }
    setStatuses((s) => ({ ...s, [selected.id]: pendingAction }))
    setNotes((n) => ({ ...n, [selected.id]: noteDraft.trim() }))
    toast.success(`Hotspot marked "${pendingAction}"`, {
      description: `${selected.neighbourhoodName} · ${selected.category}`,
    })
    setPendingAction(null)
    setNoteDraft("")
  }

  // cross-neighbourhood ranking: severity weight * population exposure
  const crossRanking = useMemo(() => {
    return neighbourhoods
      .map((n) => {
        const hs = activeHotspots.filter((h) => h.neighbourhoodId === n.id)
        const severityScore = hs.reduce((acc, h) => acc + severityRank(h.severity), 0)
        const exposure = Math.round((severityScore * n.population) / 1000)
        return {
          ...n,
          hotspotCount: hs.length,
          topSeverity: hs.reduce<number>((m, h) => Math.max(m, severityRank(h.severity)), 0),
          exposure,
        }
      })
      .sort((a, b) => b.exposure - a.exposure)
  }, [])

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-4">
      <div className="mb-4">
        <h1 className="text-xl font-semibold tracking-tight">Municipal Operations</h1>
        <p className="text-sm text-muted-foreground">
          Ranked hotspot queue, live map, and cross-ward dispatch planning.
        </p>
      </div>

      <div className="mb-4">
        <SummaryStrip />
      </div>

      <Tabs defaultValue="operations">
        <TabsList>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="cross">Cross-Neighbourhood Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="mt-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
            {/* Queue */}
            <div className="flex flex-col rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between gap-2 border-b border-border p-3">
                <h2 className="text-sm font-semibold">Hotspot queue ({list.length})</h2>
                <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
                  <SelectTrigger className="h-8 w-[140px] text-xs">
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[1300]">
                    <SelectItem value="severity">Severity</SelectItem>
                    <SelectItem value="confidence">Confidence</SelectItem>
                    <SelectItem value="time">Most recent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="max-h-[560px] overflow-y-auto p-2">
                <ul className="flex flex-col gap-2">
                  {list.map((h) => {
                    const st = currentStatus(h.id, h.status)
                    return (
                      <li key={h.id}>
                        <button
                          onClick={() => setSelectedId(h.id)}
                          className={cn(
                            "w-full rounded-lg border p-3 text-left transition-colors",
                            selectedId === h.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:bg-accent",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-medium">
                              {h.neighbourhoodName}
                            </span>
                            <SeverityBadge severity={h.severity} />
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {h.category} · {h.ward}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <EvidenceIcons sources={h.sources} />
                            <span className="text-xs font-medium tabular-nums text-muted-foreground">
                              {Math.round(h.confidence * 100)}%
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-xs text-muted-foreground">
                              {timeSince(h.detectedAt)}
                            </span>
                            <StatusBadge status={st} />
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>

            {/* Map + detail */}
            <div className="flex flex-col gap-4">
              <div className="h-[360px] overflow-hidden rounded-lg border border-border">
                <MapView
                  points={points}
                  center={selected ? selected.position : [40.02, -74.02]}
                  zoom={selected ? 14 : 12}
                  onPointClick={(id) => setSelectedId(id)}
                />
              </div>

              {selected && (
                <div className="rounded-lg border border-border bg-card">
                  <div className="flex items-start justify-between gap-2 border-b border-border p-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold">{selected.neighbourhoodName}</h2>
                        <SeverityBadge severity={selected.severity} />
                        <StatusBadge status={currentStatus(selected.id, selected.status)} />
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {selected.category} · {selected.ward} · detected {timeSince(selected.detectedAt)}
                      </p>
                    </div>
                    <span className="flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-sm font-semibold text-primary">
                      {Math.round(selected.confidence * 100)}%
                      <span className="text-xs font-normal">fused</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
                    {/* photo */}
                    <div>
                      <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Camera className="h-3.5 w-3.5" /> Citizen photo
                      </p>
                      <div className="relative aspect-video overflow-hidden rounded-md border border-border">
                        <Image
                          src={selected.evidence.photo || "/placeholder.svg"}
                          alt={`${selected.category} reported in ${selected.neighbourhoodName}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <ConfBar
                        label="Photo confidence"
                        value={selected.evidence.photoConfidence}
                      />
                    </div>
                    {/* sensor */}
                    <div>
                      <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Radio className="h-3.5 w-3.5" /> Sensor (PM2.5)
                      </p>
                      <div className="rounded-md border border-border p-1">
                        <SensorSparkline data={selected.sensorSeries} height={112} />
                      </div>
                      <ConfBar
                        label="Sensor confidence"
                        value={selected.evidence.sensorConfidence}
                      />
                    </div>
                    {/* satellite */}
                    <div>
                      <p className="mb-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Satellite className="h-3.5 w-3.5" /> Satellite
                      </p>
                      <div className="relative aspect-video overflow-hidden rounded-md border border-border">
                        <Image
                          src={selected.evidence.satellite || "/placeholder.svg"}
                          alt="Satellite view of the area"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <ConfBar
                        label="Satellite confidence"
                        value={selected.evidence.satelliteConfidence}
                      />
                    </div>
                  </div>

                  <div className="mx-4 mb-4 rounded-lg border-l-4 border-primary bg-muted/40 p-3 text-sm">
                    <p className="text-xs font-medium text-muted-foreground">Suggested action</p>
                    <p>{selected.suggestedAction}</p>
                  </div>

                  {notes[selected.id] && (
                    <div className="mx-4 mb-4 rounded-md bg-accent/60 p-3 text-sm">
                      <p className="text-xs font-medium text-muted-foreground">Logged note</p>
                      <p>{notes[selected.id]}</p>
                    </div>
                  )}

                  {/* actions */}
                  <div className="border-t border-border p-4">
                    {pendingAction ? (
                      <div className="flex flex-col gap-3">
                        <p className="text-sm">
                          Add a note to mark this hotspot{" "}
                          <span className="font-semibold">{pendingAction}</span>:
                        </p>
                        <Textarea
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Required: describe the action taken or reason…"
                          rows={2}
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={applyAction}>
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setPendingAction(null)
                              setNoteDraft("")
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => setPendingAction("Actioned")}
                          className="bg-[var(--color-aqi-usg)] text-white hover:opacity-90"
                        >
                          <ShieldCheck className="mr-1 h-4 w-4" /> Mark Actioned
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setPendingAction("Resolved")}
                          className="bg-[var(--color-aqi-good)] text-white hover:opacity-90"
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" /> Mark Resolved
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPendingAction("False Positive")}
                        >
                          <XCircle className="mr-1 h-4 w-4" /> False Positive
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="cross" className="mt-4">
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border p-4">
              <h2 className="text-sm font-semibold">Cross-neighbourhood dispatch ranking</h2>
              <p className="text-xs text-muted-foreground">
                Ranked by severity × estimated population exposure to prioritize limited crews.
              </p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">#</TableHead>
                  <TableHead>Neighbourhood</TableHead>
                  <TableHead>Ward</TableHead>
                  <TableHead className="text-right">Population</TableHead>
                  <TableHead className="text-center">Active hotspots</TableHead>
                  <TableHead className="text-right">Exposure index</TableHead>
                  <TableHead className="text-right">Priority</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {crossRanking.map((n, i) => (
                  <TableRow key={n.id}>
                    <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                    <TableCell className="font-medium">{n.name}</TableCell>
                    <TableCell className="text-muted-foreground">{n.ward}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {n.population.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-center tabular-nums">{n.hotspotCount}</TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">
                      {n.exposure.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                          i === 0
                            ? "bg-[var(--color-aqi-unhealthy)] text-white"
                            : i < 2
                              ? "bg-[var(--color-aqi-usg)] text-white"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        <MapPin className="h-3 w-3" />
                        {i === 0 ? "Dispatch first" : i < 2 ? "High" : "Monitor"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ConfBar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100)
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="tabular-nums font-medium">{value > 0 ? `${pct}%` : "n/a"}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${pct}%`, opacity: value > 0 ? 1 : 0.2 }}
        />
      </div>
    </div>
  )
}
