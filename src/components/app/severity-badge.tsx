import { aqiLabel, severityFromAqi } from "@/lib/aqi";

export function SeverityBadge({ aqi }: { aqi: number }) {
  const sev = severityFromAqi(aqi);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-aq-${sev}/15 px-2.5 py-0.5 text-xs font-medium text-aq-${sev} ring-1 ring-aq-${sev}/30`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-aq-${sev}`} />
      AQI {aqi} · {aqiLabel(aqi)}
    </span>
  );
}