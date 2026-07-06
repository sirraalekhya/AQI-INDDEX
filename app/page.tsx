"use client"

import { useMemo, useState } from "react"
import { Camera, X, Wind } from "lucide-react"
import { MapView } from "@/components/map-view"
import type { MapPoint, MapZone } from "@/components/pollution-map"
import { ForecastChart } from "@/components/forecast-chart"
import { ReportFlow } from "@/components/report-flow"
import { AqiPill, SeverityBadge } from "@/components/status-badges"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AQI_HEX,
  AQI_META,
  SEVERITY_HEX,
  activeHotspots,
  neighbourhoods,
  timeSince,
} from "@/lib/data"

export default function PublicMapPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reportOpen, setReportOpen] = useState(false)

  const selected = neighbourhoods.find((n) => n.id === selectedId) ?? null

  const zones: MapZone[] = useMemo(
    () =>
      neighbourhoods.map((n) => ({
        id: n.id,
        name: n.name,
        polygon: n.polygon,
        center: n.center,
        color: AQI_HEX[n.band],
        aqi: n.currentAqi,
        bandLabel: AQI_META[n.band].label,
        selected: n.id === selectedId,
      })),
    [selectedId],
  )

  const points: MapPoint[] = useMemo(
    () =>
      activeHotspots.map((h) => ({
        id: h.id,
        position: h.position,
        color: SEVERITY_HEX[h.severity],
        label: `${h.category} · ${h.severity}`,
        radius: 5,
      })),
    [],
  )

  return (
    <div className="relative" style={{ height: "calc(100vh - 3.5rem)" }}>
      <MapView
        zones={zones}
        points={points}
        center={selected ? selected.center : [40.02, -74.02]}
        zoom={selected ? 14 : 12}
        onZoneClick={(id) => setSelectedId(id)}
      />

      {/* Legend */}
      <div className="pointer-events-none absolute left-3 top-3 z-[1000] rounded-lg border border-border bg-card/95 p-3 text-xs shadow-sm backdrop-blur">
        <p className="mb-2 flex items-center gap-1.5 font-semibold">
          <Wind className="h-3.5 w-3.5 text-primary" aria-hidden />
          Air Quality (AQI band)
        </p>
        <ul className="flex flex-col gap-1">
          {(["good", "moderate", "usg", "unhealthy"] as const).map((b) => (
            <li key={b} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: AQI_HEX[b] }} />
              {AQI_META[b].label}
            </li>
          ))}
          <li className="mt-1 flex items-center gap-2 border-t border-border pt-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full ring-2 ring-white"
              style={{ backgroundColor: "#d23b2e" }}
            />
            Verified hotspot
          </li>
        </ul>
      </div>

      {/* Side panel */}
      {selected && (
        <div className="absolute right-0 top-0 z-[1000] flex h-full w-full max-w-sm flex-col border-l border-border bg-card shadow-xl sm:w-96">
          <div className="flex items-start justify-between gap-2 border-b border-border p-4">
            <div>
              <p className="text-xs text-muted-foreground">{selected.ward}</p>
              <h2 className="text-lg font-semibold tracking-tight">{selected.name}</h2>
            </div>
            <button
              onClick={() => setSelectedId(null)}
              className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-xs text-muted-foreground">Current AQI</p>
                <p className="text-3xl font-semibold tabular-nums">{selected.currentAqi}</p>
              </div>
              <AqiPill band={selected.band} />
            </div>

            <div
              className="mt-3 rounded-lg border-l-4 bg-muted/40 p-3 text-sm"
              style={{ borderColor: AQI_HEX[selected.band] }}
            >
              <p className="font-medium">{AQI_META[selected.band].label}</p>
              <p className="mt-0.5 text-muted-foreground text-pretty">
                {AQI_META[selected.band].healthTag}
              </p>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-sm font-semibold">24-hour forecast</h3>
                <span className="text-xs text-muted-foreground">PM2.5, with uncertainty</span>
              </div>
              <ForecastChart data={selected.forecast} />
              <p className="mt-1 text-xs text-muted-foreground">
                Shaded band shows the 10th–90th percentile range; the line is the median estimate.
              </p>
            </div>

            <div className="mt-4">
              <h3 className="mb-2 text-sm font-semibold">Active hotspots here</h3>
              <ul className="flex flex-col gap-2">
                {activeHotspots
                  .filter((h) => h.neighbourhoodId === selected.id)
                  .map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{h.category}</p>
                        <p className="text-xs text-muted-foreground">{timeSince(h.detectedAt)}</p>
                      </div>
                      <SeverityBadge severity={h.severity} />
                    </li>
                  ))}
                {activeHotspots.filter((h) => h.neighbourhoodId === selected.id).length === 0 && (
                  <li className="rounded-md border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                    No active hotspots detected.
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-border p-3">
            <Button className="w-full" onClick={() => setReportOpen(true)}>
              <Camera className="mr-1.5 h-4 w-4" /> Report pollution here
            </Button>
          </div>
        </div>
      )}

      {/* Floating report button */}
      {!selected && (
        <Button
          size="lg"
          onClick={() => setReportOpen(true)}
          className="absolute bottom-5 right-5 z-[1000] h-12 rounded-full shadow-lg"
        >
          <Camera className="mr-1.5 h-5 w-5" /> Report Pollution Here
        </Button>
      )}

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="z-[1200] max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Report pollution</DialogTitle>
          </DialogHeader>
          <ReportFlow onClose={() => setReportOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
