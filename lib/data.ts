// Static mock data for AirWatch Neighbourhood.
// A single source of truth imported by every page.

export type AqiBand = "good" | "moderate" | "usg" | "unhealthy"
export type Severity = "Low" | "Medium" | "High" | "Critical"
export type EvidenceSource = "photo" | "sensor" | "satellite"
export type HotspotStatus = "Pending" | "Verified" | "Actioned" | "Resolved" | "False Positive"

export interface ForecastPoint {
  hour: string // e.g. "14:00"
  p50: number // median predicted PM2.5 (µg/m³)
  p10: number // lower band
  p90: number // upper band
}

export interface Neighbourhood {
  id: string
  name: string
  ward: string
  population: number
  currentAqi: number
  band: AqiBand
  center: [number, number] // [lat, lng]
  polygon: [number, number][] // ring of [lat, lng]
  forecast: ForecastPoint[]
}

export interface SensorReading {
  time: string
  pm25: number
}

export interface Hotspot {
  id: string
  neighbourhoodId: string
  neighbourhoodName: string
  ward: string
  category: "Smoke" | "Dust" | "Burning debris" | "Industrial" | "Other"
  severity: Severity
  confidence: number // 0-1 fused confidence
  detectedAt: string // ISO
  status: HotspotStatus
  position: [number, number] // [lat, lng]
  sources: EvidenceSource[]
  evidence: {
    photo: string
    satellite: string
    photoConfidence: number
    sensorConfidence: number
    satelliteConfidence: number
  }
  sensorSeries: SensorReading[]
  suggestedAction: string
  note?: string
}

export interface Sensor {
  id: string
  label: string
  neighbourhoodId: string
  position: [number, number]
  status: "online" | "degraded" | "offline"
  pm25: number
  battery: number
  lastSeenMins: number
}

export interface VerificationItem {
  id: string
  neighbourhoodName: string
  category: Hotspot["category"]
  confidence: number
  photo: string
  satellite: string
  detectedAt: string
  sensorSeries: SensorReading[]
  note: string
}

// ---- City geometry (mock city "Rivermont") ----
export const CITY_CENTER: [number, number] = [40.02, -74.02]
export const CITY_BOUNDS: [[number, number], [number, number]] = [
  [39.97, -74.09],
  [40.07, -73.95],
]

export const AQI_META: Record<
  AqiBand,
  { label: string; token: string; healthTag: string }
> = {
  good: {
    label: "Good",
    token: "var(--color-aqi-good)",
    healthTag: "Air quality is satisfactory — enjoy the outdoors.",
  },
  moderate: {
    label: "Moderate",
    token: "var(--color-aqi-moderate)",
    healthTag: "Acceptable, but unusually sensitive people should take care.",
  },
  usg: {
    label: "Unhealthy for Sensitive Groups",
    token: "var(--color-aqi-usg)",
    healthTag: "Limit prolonged outdoor exercise if you are sensitive.",
  },
  unhealthy: {
    label: "Unhealthy",
    token: "var(--color-aqi-unhealthy)",
    healthTag: "Everyone may feel effects — keep windows closed, avoid exercise.",
  },
}

// Concrete color values for Leaflet SVG paths (CSS vars don't resolve in SVG attrs).
export const AQI_HEX: Record<AqiBand, string> = {
  good: "#2fa96b",
  moderate: "#e0b024",
  usg: "#e07a1f",
  unhealthy: "#d23b2e",
}

export const SEVERITY_HEX: Record<Severity, string> = {
  Low: "#2fa96b",
  Medium: "#e0b024",
  High: "#e07a1f",
  Critical: "#d23b2e",
}

export const SEVERITY_TOKEN: Record<Severity, string> = {
  Low: "var(--color-aqi-good)",
  Medium: "var(--color-aqi-moderate)",
  High: "var(--color-aqi-usg)",
  Critical: "var(--color-aqi-unhealthy)",
}

// Generate a 24h forecast series around a base value with an uncertainty band.
function buildForecast(base: number, volatility: number): ForecastPoint[] {
  const pts: ForecastPoint[] = []
  const now = new Date()
  for (let i = 0; i < 24; i++) {
    const h = (now.getHours() + i) % 24
    // diurnal pattern: peaks morning + evening rush
    const diurnal =
      Math.sin(((h - 6) / 24) * Math.PI * 2) * 0.35 +
      Math.sin(((h - 18) / 12) * Math.PI * 2) * 0.25
    const p50 = Math.max(4, Math.round(base * (1 + diurnal) + (i % 3) * volatility * 0.4))
    const spread = volatility + i * 0.35 // widening uncertainty into the future
    pts.push({
      hour: `${String(h).padStart(2, "0")}:00`,
      p50,
      p10: Math.max(2, Math.round(p50 - spread)),
      p90: Math.round(p50 + spread),
    })
  }
  return pts
}

export const neighbourhoods: Neighbourhood[] = [
  {
    id: "nb-riverside",
    name: "Riverside",
    ward: "Ward 1",
    population: 24800,
    currentAqi: 41,
    band: "good",
    center: [40.045, -74.06],
    polygon: [
      [40.06, -74.08],
      [40.06, -74.04],
      [40.03, -74.04],
      [40.03, -74.08],
    ],
    forecast: buildForecast(14, 4),
  },
  {
    id: "nb-mill-district",
    name: "Mill District",
    ward: "Ward 2",
    population: 31200,
    currentAqi: 88,
    band: "moderate",
    center: [40.045, -74.0],
    polygon: [
      [40.06, -74.04],
      [40.06, -73.98],
      [40.03, -73.98],
      [40.03, -74.04],
    ],
    forecast: buildForecast(34, 7),
  },
  {
    id: "nb-junction",
    name: "Central Junction",
    ward: "Ward 3",
    population: 42600,
    currentAqi: 128,
    band: "usg",
    center: [40.015, -74.03],
    polygon: [
      [40.03, -74.06],
      [40.03, -74.0],
      [40.0, -74.0],
      [40.0, -74.06],
    ],
    forecast: buildForecast(58, 11),
  },
  {
    id: "nb-eastgate",
    name: "Eastgate",
    ward: "Ward 4",
    population: 27400,
    currentAqi: 172,
    band: "unhealthy",
    center: [40.015, -73.97],
    polygon: [
      [40.03, -74.0],
      [40.03, -73.94],
      [40.0, -73.94],
      [40.0, -74.0],
    ],
    forecast: buildForecast(92, 16),
  },
  {
    id: "nb-southbank",
    name: "Southbank",
    ward: "Ward 5",
    population: 19300,
    currentAqi: 66,
    band: "moderate",
    center: [39.99, -74.02],
    polygon: [
      [40.0, -74.05],
      [40.0, -73.99],
      [39.975, -73.99],
      [39.975, -74.05],
    ],
    forecast: buildForecast(26, 6),
  },
]

const PHOTOS = {
  smoke: "/evidence/smoke-street.png",
  dust: "/evidence/dust-site.png",
  burning: "/evidence/burning-debris.png",
  industrial: "/evidence/industrial.png",
}
const SATS = ["/evidence/satellite-1.png", "/evidence/satellite-2.png"]

function buildSensorSeries(base: number, peak: number): SensorReading[] {
  const out: SensorReading[] = []
  for (let i = 0; i < 12; i++) {
    const t = new Date(Date.now() - (11 - i) * 15 * 60 * 1000)
    const rise = i > 7 ? (i - 7) / 4 : 0
    out.push({
      time: `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`,
      pm25: Math.round(base + rise * (peak - base) + (i % 2) * 3),
    })
  }
  return out
}

function mins(n: number) {
  return new Date(Date.now() - n * 60 * 1000).toISOString()
}

type HotspotSeed = Omit<Hotspot, "evidence" | "sensorSeries" | "neighbourhoodName" | "ward"> & {
  photo: keyof typeof PHOTOS
  sat: number
  base: number
  peak: number
}

const hotspotSeeds: HotspotSeed[] = [
  {
    id: "hs-01", neighbourhoodId: "nb-eastgate", category: "Industrial", severity: "Critical",
    confidence: 0.94, detectedAt: mins(8), status: "Verified", position: [40.018, -73.972],
    sources: ["photo", "sensor", "satellite"], suggestedAction: "Notify pollution control board; dispatch inspection unit.",
    photo: "industrial", sat: 1, base: 120, peak: 210,
  },
  {
    id: "hs-02", neighbourhoodId: "nb-eastgate", category: "Burning debris", severity: "High",
    confidence: 0.88, detectedAt: mins(22), status: "Verified", position: [40.008, -73.985],
    sources: ["photo", "sensor"], suggestedAction: "Dispatch cleanup crew + water-mist unit.",
    photo: "burning", sat: 0, base: 90, peak: 160,
  },
  {
    id: "hs-03", neighbourhoodId: "nb-junction", category: "Smoke", severity: "High",
    confidence: 0.82, detectedAt: mins(35), status: "Pending", position: [40.016, -74.03],
    sources: ["photo", "sensor", "satellite"], suggestedAction: "Verify source; prepare crew dispatch.",
    photo: "smoke", sat: 0, base: 70, peak: 140,
  },
  {
    id: "hs-04", neighbourhoodId: "nb-junction", category: "Dust", severity: "Medium",
    confidence: 0.71, detectedAt: mins(51), status: "Pending", position: [40.006, -74.045],
    sources: ["photo", "sensor"], suggestedAction: "Notify construction site; enforce dust control.",
    photo: "dust", sat: 1, base: 55, peak: 95,
  },
  {
    id: "hs-05", neighbourhoodId: "nb-mill-district", category: "Industrial", severity: "High",
    confidence: 0.79, detectedAt: mins(64), status: "Verified", position: [40.05, -74.01],
    sources: ["sensor", "satellite"], suggestedAction: "Correlate with kiln activity; schedule inspection.",
    photo: "industrial", sat: 1, base: 60, peak: 120,
  },
  {
    id: "hs-06", neighbourhoodId: "nb-mill-district", category: "Smoke", severity: "Medium",
    confidence: 0.68, detectedAt: mins(78), status: "Actioned", position: [40.04, -73.99],
    sources: ["photo", "sensor"], suggestedAction: "Crew dispatched — monitor for re-ignition.",
    photo: "smoke", sat: 0, base: 45, peak: 80, note: "Crew dispatched 10:14, small fire extinguished.",
  },
  {
    id: "hs-07", neighbourhoodId: "nb-junction", category: "Burning debris", severity: "Medium",
    confidence: 0.64, detectedAt: mins(96), status: "Pending", position: [40.022, -74.05],
    sources: ["photo"], suggestedAction: "Send reviewer confirmation before dispatch.",
    photo: "burning", sat: 0, base: 40, peak: 75,
  },
  {
    id: "hs-08", neighbourhoodId: "nb-southbank", category: "Dust", severity: "Low",
    confidence: 0.52, detectedAt: mins(110), status: "Pending", position: [39.99, -74.03],
    sources: ["sensor"], suggestedAction: "Monitor — below dispatch threshold.",
    photo: "dust", sat: 1, base: 30, peak: 50,
  },
  {
    id: "hs-09", neighbourhoodId: "nb-eastgate", category: "Smoke", severity: "Critical",
    confidence: 0.91, detectedAt: mins(14), status: "Verified", position: [40.025, -73.965],
    sources: ["photo", "sensor", "satellite"], suggestedAction: "Escalate — dispatch crew immediately.",
    photo: "smoke", sat: 0, base: 110, peak: 190,
  },
  {
    id: "hs-10", neighbourhoodId: "nb-mill-district", category: "Dust", severity: "Low",
    confidence: 0.48, detectedAt: mins(140), status: "Resolved", position: [40.055, -73.995],
    sources: ["sensor"], suggestedAction: "Resolved — dust settled after work stopped.",
    photo: "dust", sat: 1, base: 25, peak: 40, note: "Auto-resolved after 3h below threshold.",
  },
  {
    id: "hs-11", neighbourhoodId: "nb-junction", category: "Industrial", severity: "High",
    confidence: 0.85, detectedAt: mins(28), status: "Verified", position: [40.028, -74.015],
    sources: ["photo", "satellite"], suggestedAction: "Notify pollution control board.",
    photo: "industrial", sat: 1, base: 80, peak: 150,
  },
  {
    id: "hs-12", neighbourhoodId: "nb-southbank", category: "Smoke", severity: "Medium",
    confidence: 0.66, detectedAt: mins(120), status: "Pending", position: [39.985, -74.04],
    sources: ["photo", "sensor"], suggestedAction: "Reviewer confirmation recommended.",
    photo: "smoke", sat: 0, base: 42, peak: 78,
  },
  {
    id: "hs-13", neighbourhoodId: "nb-eastgate", category: "Dust", severity: "Medium",
    confidence: 0.73, detectedAt: mins(46), status: "Pending", position: [40.012, -73.955],
    sources: ["photo", "sensor"], suggestedAction: "Enforce dust control at nearby site.",
    photo: "dust", sat: 1, base: 58, peak: 100,
  },
  {
    id: "hs-14", neighbourhoodId: "nb-mill-district", category: "Burning debris", severity: "High",
    confidence: 0.81, detectedAt: mins(58), status: "Verified", position: [40.035, -74.02],
    sources: ["photo", "sensor"], suggestedAction: "Dispatch cleanup + water-mist unit.",
    photo: "burning", sat: 0, base: 68, peak: 130,
  },
  {
    id: "hs-15", neighbourhoodId: "nb-riverside", category: "Other", severity: "Low",
    confidence: 0.44, detectedAt: mins(160), status: "False Positive", position: [40.045, -74.06],
    sources: ["photo"], suggestedAction: "Rejected — identified as morning fog.",
    photo: "smoke", sat: 0, base: 18, peak: 28, note: "Rejected by reviewer — fog, not smoke.",
  },
  {
    id: "hs-16", neighbourhoodId: "nb-junction", category: "Smoke", severity: "Medium",
    confidence: 0.69, detectedAt: mins(88), status: "Pending", position: [40.01, -74.02],
    sources: ["sensor", "satellite"], suggestedAction: "Awaiting corroborating photo.",
    photo: "smoke", sat: 1, base: 48, peak: 88,
  },
  {
    id: "hs-17", neighbourhoodId: "nb-eastgate", category: "Industrial", severity: "High",
    confidence: 0.83, detectedAt: mins(40), status: "Actioned", position: [40.02, -73.945],
    sources: ["photo", "sensor", "satellite"], suggestedAction: "Inspection scheduled — monitoring.",
    photo: "industrial", sat: 1, base: 75, peak: 145, note: "Inspection team en route.",
  },
  {
    id: "hs-18", neighbourhoodId: "nb-southbank", category: "Dust", severity: "Low",
    confidence: 0.5, detectedAt: mins(175), status: "Pending", position: [39.98, -74.025],
    sources: ["sensor"], suggestedAction: "Monitor — near threshold.",
    photo: "dust", sat: 1, base: 28, peak: 48,
  },
]

export const hotspots: Hotspot[] = hotspotSeeds.map((s) => {
  const nb = neighbourhoods.find((n) => n.id === s.neighbourhoodId)!
  const hasPhoto = s.sources.includes("photo")
  const hasSensor = s.sources.includes("sensor")
  const hasSat = s.sources.includes("satellite")
  return {
    id: s.id,
    neighbourhoodId: s.neighbourhoodId,
    neighbourhoodName: nb.name,
    ward: nb.ward,
    category: s.category,
    severity: s.severity,
    confidence: s.confidence,
    detectedAt: s.detectedAt,
    status: s.status,
    position: s.position,
    sources: s.sources,
    suggestedAction: s.suggestedAction,
    note: s.note,
    evidence: {
      photo: PHOTOS[s.photo],
      satellite: SATS[s.sat],
      photoConfidence: hasPhoto ? Math.min(0.97, s.confidence + 0.05) : 0,
      sensorConfidence: hasSensor ? Math.max(0.3, s.confidence - 0.08) : 0,
      satelliteConfidence: hasSat ? Math.max(0.35, s.confidence - 0.12) : 0,
    },
    sensorSeries: buildSensorSeries(s.base, s.peak),
  }
})

export const sensors: Sensor[] = [
  { id: "S-101", label: "Riverside Park", neighbourhoodId: "nb-riverside", position: [40.048, -74.065], status: "online", pm25: 12, battery: 88, lastSeenMins: 2 },
  { id: "S-102", label: "Mill Rd Junction", neighbourhoodId: "nb-mill-district", position: [40.047, -74.005], status: "online", pm25: 34, battery: 72, lastSeenMins: 1 },
  { id: "S-103", label: "Central Market", neighbourhoodId: "nb-junction", position: [40.017, -74.032], status: "online", pm25: 61, battery: 64, lastSeenMins: 3 },
  { id: "S-104", label: "Eastgate Ind. Est.", neighbourhoodId: "nb-eastgate", position: [40.019, -73.97], status: "online", pm25: 118, battery: 55, lastSeenMins: 2 },
  { id: "S-105", label: "Southbank Quay", neighbourhoodId: "nb-southbank", position: [39.99, -74.028], status: "online", pm25: 28, battery: 91, lastSeenMins: 1 },
  { id: "S-106", label: "Riverside North", neighbourhoodId: "nb-riverside", position: [40.058, -74.05], status: "degraded", pm25: 15, battery: 22, lastSeenMins: 47 },
  { id: "S-107", label: "Mill District E", neighbourhoodId: "nb-mill-district", position: [40.038, -73.988], status: "online", pm25: 40, battery: 68, lastSeenMins: 4 },
  { id: "S-108", label: "Junction South", neighbourhoodId: "nb-junction", position: [40.004, -74.048], status: "offline", pm25: 0, battery: 0, lastSeenMins: 186 },
  { id: "S-109", label: "Eastgate Res.", neighbourhoodId: "nb-eastgate", position: [40.026, -73.96], status: "online", pm25: 96, battery: 77, lastSeenMins: 2 },
  { id: "S-110", label: "Southbank West", neighbourhoodId: "nb-southbank", position: [39.982, -74.045], status: "degraded", pm25: 31, battery: 34, lastSeenMins: 39 },
]

export const verificationQueue: VerificationItem[] = [
  { id: "vq-01", neighbourhoodName: "Central Junction", category: "Smoke", confidence: 0.58, photo: PHOTOS.smoke, satellite: SATS[0], detectedAt: mins(12), sensorSeries: buildSensorSeries(50, 90), note: "PM2.5 rising but photo could be vehicle exhaust." },
  { id: "vq-02", neighbourhoodName: "Mill District", category: "Dust", confidence: 0.62, photo: PHOTOS.dust, satellite: SATS[1], detectedAt: mins(24), sensorSeries: buildSensorSeries(45, 85), note: "Construction nearby — dust vs. haze ambiguous." },
  { id: "vq-03", neighbourhoodName: "Eastgate", category: "Burning debris", confidence: 0.66, photo: PHOTOS.burning, satellite: SATS[0], detectedAt: mins(31), sensorSeries: buildSensorSeries(60, 110), note: "Dark smoke but no co-located sensor confirmation." },
  { id: "vq-04", neighbourhoodName: "Southbank", category: "Smoke", confidence: 0.49, photo: PHOTOS.smoke, satellite: SATS[1], detectedAt: mins(44), sensorSeries: buildSensorSeries(35, 60), note: "Low confidence — possible steam from vent." },
  { id: "vq-05", neighbourhoodName: "Central Junction", category: "Industrial", confidence: 0.7, photo: PHOTOS.industrial, satellite: SATS[1], detectedAt: mins(52), sensorSeries: buildSensorSeries(70, 120), note: "Satellite plume signature present." },
  { id: "vq-06", neighbourhoodName: "Riverside", category: "Other", confidence: 0.42, photo: PHOTOS.smoke, satellite: SATS[0], detectedAt: mins(66), sensorSeries: buildSensorSeries(20, 34), note: "Likely morning fog, not smoke." },
  { id: "vq-07", neighbourhoodName: "Eastgate", category: "Dust", confidence: 0.55, photo: PHOTOS.dust, satellite: SATS[1], detectedAt: mins(74), sensorSeries: buildSensorSeries(48, 78), note: "Windy conditions — road dust suspected." },
  { id: "vq-08", neighbourhoodName: "Mill District", category: "Smoke", confidence: 0.61, photo: PHOTOS.smoke, satellite: SATS[0], detectedAt: mins(88), sensorSeries: buildSensorSeries(44, 82), note: "Photo clear but timestamp older than sensor spike." },
  { id: "vq-09", neighbourhoodName: "Central Junction", category: "Burning debris", confidence: 0.47, photo: PHOTOS.burning, satellite: SATS[0], detectedAt: mins(102), sensorSeries: buildSensorSeries(38, 66), note: "Small plume, uncertain scale." },
  { id: "vq-10", neighbourhoodName: "Southbank", category: "Dust", confidence: 0.53, photo: PHOTOS.dust, satellite: SATS[1], detectedAt: mins(118), sensorSeries: buildSensorSeries(33, 58), note: "Sensor mild rise, photo ambiguous." },
  { id: "vq-11", neighbourhoodName: "Eastgate", category: "Industrial", confidence: 0.68, photo: PHOTOS.industrial, satellite: SATS[1], detectedAt: mins(133), sensorSeries: buildSensorSeries(66, 108), note: "Recurring source — needs confirmation." },
  { id: "vq-12", neighbourhoodName: "Riverside", category: "Smoke", confidence: 0.5, photo: PHOTOS.smoke, satellite: SATS[0], detectedAt: mins(150), sensorSeries: buildSensorSeries(22, 40), note: "Borderline — reviewer judgement needed." },
]

// Nearby reports shown after a resident submits (mock).
export const nearbyReports = [
  { id: "nr-1", label: "Smoke near Central Market", minsAgo: 18, status: "Verified" as HotspotStatus },
  { id: "nr-2", label: "Dust cloud, Mill Rd", minsAgo: 42, status: "Pending" as HotspotStatus },
  { id: "nr-3", label: "Burning debris, 5th Ave", minsAgo: 65, status: "Actioned" as HotspotStatus },
]

// ---- Derived helpers ----
export function timeSince(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.round(diff / 60000)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m ago`
}

export const activeHotspots = hotspots.filter(
  (h) => !["Resolved", "False Positive"].includes(h.status),
)

export const sensorsOnline = sensors.filter((s) => s.status !== "offline").length

export const avgResponseMins = 11

export function severityRank(s: Severity): number {
  return { Critical: 4, High: 3, Medium: 2, Low: 1 }[s]
}
