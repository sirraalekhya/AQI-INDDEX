"use client"

import { useState } from "react"
import Image from "next/image"
import {
  Camera,
  MapPin,
  ShieldCheck,
  Check,
  WifiOff,
  RefreshCw,
  ChevronLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { StatusBadge } from "@/components/status-badges"
import { cn } from "@/lib/utils"
import { nearbyReports } from "@/lib/data"

type Step = "capture" | "consent" | "details" | "done"

const CATEGORIES = ["Smoke", "Dust", "Burning debris", "Industrial", "Other"] as const

const SAMPLE_PHOTOS = [
  "/evidence/smoke-street.png",
  "/evidence/dust-site.png",
  "/evidence/burning-debris.png",
  "/evidence/industrial.png",
]

export function ReportFlow({ onClose }: { onClose?: () => void }) {
  const [step, setStep] = useState<Step>("capture")
  const [seenConsent, setSeenConsent] = useState(false)
  const [photo, setPhoto] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [note, setNote] = useState("")
  const [preciseLocation, setPreciseLocation] = useState(true)
  const [offline, setOffline] = useState(false)

  function capture() {
    // Simulate camera capture with a random sample photo.
    const pick = SAMPLE_PHOTOS[Math.floor(Math.random() * SAMPLE_PHOTOS.length)]
    setPhoto(pick)
    if (!seenConsent) {
      setStep("consent")
    } else {
      setStep("details")
    }
  }

  function resetAndClose() {
    setStep("capture")
    setPhoto(null)
    setCategory(null)
    setNote("")
    onClose?.()
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col">
      {/* progress dots */}
      <div className="mb-4 flex items-center justify-center gap-1.5">
        {(["capture", "consent", "details", "done"] as Step[]).map((s) => (
          <span
            key={s}
            className={cn(
              "h-1.5 rounded-full transition-all",
              s === step ? "w-6 bg-primary" : "w-1.5 bg-border",
            )}
          />
        ))}
      </div>

      {/* offline simulation toggle */}
      <div className="mb-4 flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-2 text-sm">
          <WifiOff className="h-4 w-4 text-muted-foreground" aria-hidden />
          <span className="text-muted-foreground">Simulate offline</span>
        </div>
        <Switch checked={offline} onCheckedChange={setOffline} aria-label="Simulate offline mode" />
      </div>

      {step === "capture" && (
        <div className="flex flex-col items-center gap-6 py-8 text-center">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Report pollution</h2>
            <p className="mt-1 text-sm text-muted-foreground text-pretty">
              Spotted smoke or dust? Snap a photo and help your neighbourhood breathe easier.
            </p>
          </div>
          <button
            onClick={capture}
            className="group flex h-44 w-44 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 text-primary transition-colors hover:bg-primary/10"
          >
            <Camera className="h-12 w-12" aria-hidden />
            <span className="text-sm font-medium">Take / upload photo</span>
          </button>
          <p className="text-xs text-muted-foreground">Reporting takes under a minute.</p>
        </div>
      )}

      {step === "consent" && (
        <div className="flex flex-col gap-5 py-2">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" aria-hidden />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">Before you submit</h2>
            <p className="text-sm text-muted-foreground text-pretty">
              We&apos;ll use your photo and location to spot pollution hotspots. Your exact
              location is only visible to verified reviewers — the public map shows a general
              area only.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => {
                setPreciseLocation(true)
                setSeenConsent(true)
                setStep("details")
              }}
              className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 px-4 py-3 text-left transition-colors hover:bg-primary/10"
            >
              <MapPin className="h-5 w-5 text-primary" aria-hidden />
              <span>
                <span className="block text-sm font-medium">Allow precise location</span>
                <span className="block text-xs text-muted-foreground">
                  Best accuracy for detection (reviewers only).
                </span>
              </span>
            </button>
            <button
              onClick={() => {
                setPreciseLocation(false)
                setSeenConsent(true)
                setStep("details")
              }}
              className="flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-left transition-colors hover:bg-accent"
            >
              <MapPin className="h-5 w-5 text-muted-foreground" aria-hidden />
              <span>
                <span className="block text-sm font-medium">Use general area only</span>
                <span className="block text-xs text-muted-foreground">
                  Neighbourhood-level location, lower precision.
                </span>
              </span>
            </button>
          </div>
        </div>
      )}

      {step === "details" && (
        <div className="flex flex-col gap-4 py-2">
          <button
            onClick={() => setStep("capture")}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden /> Retake
          </button>

          {photo && (
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border">
              <Image src={photo || "/placeholder.svg"} alt="Photo of reported pollution" fill className="object-cover" />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-xs">
                <MapPin className="h-3 w-3" aria-hidden />
                {preciseLocation ? "Precise location" : "General area"}
              </span>
            </div>
          )}

          <div>
            <Label className="mb-2 block text-sm">What are you seeing? (optional)</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(category === c ? null : c)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    category === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:bg-accent",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="note" className="mb-2 block text-sm">
              Add a note (optional)
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Thick smoke coming from behind the market since ~30 min."
              rows={3}
            />
          </div>

          <Button size="lg" className="mt-1 w-full" onClick={() => setStep("done")}>
            {offline ? "Queue report (offline)" : "Submit report"}
          </Button>
        </div>
      )}

      {step === "done" && (
        <div className="flex flex-col gap-5 py-2">
          <div className="flex flex-col items-center gap-3 text-center">
            <span
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-full",
                offline ? "bg-[var(--color-aqi-moderate)]/15" : "bg-[var(--color-aqi-good)]/15",
              )}
            >
              {offline ? (
                <RefreshCw className="h-7 w-7 text-[var(--color-aqi-moderate)]" aria-hidden />
              ) : (
                <Check className="h-7 w-7 text-[var(--color-aqi-good)]" aria-hidden />
              )}
            </span>
            <h2 className="text-lg font-semibold tracking-tight">
              {offline ? "Queued — will sync" : "Report received"}
            </h2>
            <p className="text-sm text-muted-foreground text-pretty">
              {offline
                ? "You're offline. Your report is saved and will upload automatically when you reconnect."
                : "Thanks — reviewers will assess your report. Here's what's already been flagged nearby."}
            </p>
          </div>

          <div className="rounded-lg border border-border">
            <div className="border-b border-border px-3 py-2 text-xs font-medium text-muted-foreground">
              Nearby reports (within ~200m)
            </div>
            <ul className="divide-y divide-border">
              {nearbyReports.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm">{r.label}</p>
                    <p className="text-xs text-muted-foreground">{r.minsAgo}m ago</p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          </div>

          <Button variant="outline" className="w-full" onClick={resetAndClose}>
            Done
          </Button>
        </div>
      )}
    </div>
  )
}
