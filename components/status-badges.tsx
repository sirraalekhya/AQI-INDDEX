import { Camera, Radio, Satellite } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  AQI_META,
  SEVERITY_TOKEN,
  type AqiBand,
  type EvidenceSource,
  type HotspotStatus,
  type Severity,
} from "@/lib/data"

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold text-white",
        className,
      )}
      style={{ backgroundColor: SEVERITY_TOKEN[severity] }}
    >
      {severity}
    </span>
  )
}

export function AqiPill({ band, aqi, className }: { band: AqiBand; aqi?: number; className?: string }) {
  const meta = AQI_META[band]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold text-white",
        className,
      )}
      style={{ backgroundColor: meta.token }}
    >
      {aqi != null && <span className="tabular-nums">{aqi}</span>}
      {meta.label}
    </span>
  )
}

const STATUS_STYLE: Record<HotspotStatus, string> = {
  Pending: "border-[var(--color-aqi-moderate)] text-[color:var(--color-aqi-usg)]",
  Verified: "border-primary text-primary",
  Actioned: "border-[var(--color-aqi-good)] text-[color:var(--color-aqi-good)]",
  Resolved: "border-muted-foreground/40 text-muted-foreground",
  "False Positive": "border-muted-foreground/40 text-muted-foreground line-through",
}

export function StatusBadge({ status }: { status: HotspotStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border bg-background px-2 py-0.5 text-xs font-medium",
        STATUS_STYLE[status],
      )}
    >
      {status}
    </span>
  )
}

const SOURCE_META: Record<EvidenceSource, { icon: typeof Camera; label: string }> = {
  photo: { icon: Camera, label: "Citizen photo" },
  sensor: { icon: Radio, label: "Sensor" },
  satellite: { icon: Satellite, label: "Satellite" },
}

export function EvidenceIcons({ sources }: { sources: EvidenceSource[] }) {
  return (
    <div className="flex items-center gap-1">
      {(["photo", "sensor", "satellite"] as EvidenceSource[]).map((s) => {
        const { icon: Icon, label } = SOURCE_META[s]
        const active = sources.includes(s)
        return (
          <span
            key={s}
            title={label}
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-md border text-xs",
              active
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-muted/40 text-muted-foreground/40",
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">
              {label}: {active ? "present" : "absent"}
            </span>
          </span>
        )
      })}
    </div>
  )
}
