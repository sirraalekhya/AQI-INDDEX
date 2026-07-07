export type Severity = "good" | "moderate" | "unhealthy" | "hazardous";

export const CATEGORIES = [
  { id: "smoke", label: "Smoke", emoji: "💨" },
  { id: "dust", label: "Dust", emoji: "🌫️" },
  { id: "garbage_fire", label: "Garbage Fire", emoji: "🔥" },
  { id: "construction_dust", label: "Construction Dust", emoji: "🏗️" },
  { id: "industrial", label: "Industrial Pollution", emoji: "🏭" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function severityFromAqi(aqi: number): Severity {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 200) return "unhealthy";
  return "hazardous";
}

export function aqiLabel(aqi: number): string {
  const s = severityFromAqi(aqi);
  return { good: "Good", moderate: "Moderate", unhealthy: "Unhealthy", hazardous: "Hazardous" }[s];
}

export function aqiColorVar(aqi: number): string {
  return `var(--color-aq-${severityFromAqi(aqi)})`;
}

export function aqiHex(aqi: number): string {
  // For leaflet layers that need concrete hex; oklch fallbacks.
  const s = severityFromAqi(aqi);
  return { good: "#16a34a", moderate: "#eab308", unhealthy: "#f97316", hazardous: "#dc2626" }[s];
}

export function severityTextClass(aqi: number): string {
  return `text-aq-${severityFromAqi(aqi)}`;
}

export function severityBgClass(aqi: number, alpha = "15"): string {
  return `bg-aq-${severityFromAqi(aqi)}/${alpha}`;
}

export function healthAdvice(aqi: number) {
  const s = severityFromAqi(aqi);
  const map = {
    good: { headline: "Air quality is great", detail: "Enjoy outdoor activities freely." },
    moderate: { headline: "Acceptable for most", detail: "Sensitive groups should limit prolonged exertion." },
    unhealthy: { headline: "Unhealthy for sensitive groups", detail: "Consider a mask outdoors. Reduce heavy exercise." },
    hazardous: { headline: "Health emergency", detail: "Stay indoors. N95 mask outside. Avoid all outdoor exertion." },
  } as const;
  return { severity: s, ...map[s] };
}