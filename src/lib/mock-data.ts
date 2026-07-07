import type { CategoryId } from "./aqi";

export type Report = {
  id: string;
  category: CategoryId;
  aqi: number;
  location: string;
  lat: number;
  lng: number;
  time: string;
  reporter: string;
  status: "pending" | "verified" | "resolved";
  image?: string;
};

export type Sensor = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  type: "ground" | "satellite";
};

// Anchored around Bengaluru, India — replace freely.
const CENTER = { lat: 12.9716, lng: 77.5946 };

function jitter(v: number, d: number) {
  return v + (Math.random() - 0.5) * d;
}

const seededCats: CategoryId[] = ["smoke", "dust", "garbage_fire", "construction_dust", "industrial"];

export const MOCK_REPORTS: Report[] = Array.from({ length: 24 }).map((_, i) => ({
  id: `r-${i + 1}`,
  category: seededCats[i % seededCats.length],
  aqi: [42, 88, 132, 178, 210, 254, 96, 118, 165, 220, 60, 74][i % 12],
  location: [
    "MG Road", "Indiranagar", "HSR Layout", "Whitefield", "Koramangala",
    "Jayanagar", "Yelahanka", "Bellandur", "BTM Layout", "Malleswaram",
  ][i % 10],
  lat: jitter(CENTER.lat, 0.14),
  lng: jitter(CENTER.lng, 0.16),
  time: `${((i * 17) % 59) + 1}m ago`,
  reporter: ["Priya", "Arjun", "Meera", "Rohit", "Anaya", "Kabir"][i % 6],
  status: (["pending", "verified", "resolved"] as const)[i % 3],
}));

export const MOCK_SENSORS: Sensor[] = Array.from({ length: 14 }).map((_, i) => ({
  id: `s-${i + 1}`,
  name: `Sensor ${i + 1}`,
  lat: jitter(CENTER.lat, 0.18),
  lng: jitter(CENTER.lng, 0.2),
  aqi: [55, 78, 96, 122, 148, 172, 198][i % 7],
  type: i % 4 === 0 ? "satellite" : "ground",
}));

export const MOCK_HOTSPOTS = MOCK_REPORTS
  .slice()
  .sort((a, b) => b.aqi - a.aqi)
  .slice(0, 4)
  .map((r) => ({ id: r.id, name: r.location, aqi: r.aqi, distance: `${(Math.random() * 4 + 0.3).toFixed(1)} km`, trend: Math.random() > 0.5 ? "up" : "down" as "up" | "down" }));

export const MOCK_FORECAST_24H = Array.from({ length: 24 }).map((_, h) => {
  const base = 90 + Math.sin(h / 3) * 40 + Math.cos(h / 5) * 30;
  return {
    hour: `${String(h).padStart(2, "0")}:00`,
    aqi: Math.max(20, Math.round(base + (h > 16 ? 30 : 0))),
    confidence: Math.round(88 - Math.abs(h - 12) * 1.4),
  };
});

export const MOCK_REWARDS = {
  points: 1240,
  level: 4,
  nextLevelAt: 1500,
  badges: [
    { id: "first-report", name: "First Report", icon: "🎯" },
    { id: "streak-7", name: "7-Day Streak", icon: "🔥" },
    { id: "verified-10", name: "10 Verified", icon: "✅" },
    { id: "hotspot-hunter", name: "Hotspot Hunter", icon: "🔍" },
  ],
  history: [
    { id: "h1", action: "Report verified", points: 50, when: "2h ago" },
    { id: "h2", action: "Daily check-in", points: 10, when: "Today" },
    { id: "h3", action: "Hotspot bonus", points: 100, when: "Yesterday" },
    { id: "h4", action: "Report submitted", points: 25, when: "Yesterday" },
  ],
};

export const MAP_CENTER = CENTER;

export const MOCK_DETECTIONS = [
  { label: "Industrial smoke plume", confidence: 0.94, box: { x: 12, y: 18, w: 55, h: 40 } },
  { label: "Particulate haze", confidence: 0.81, box: { x: 55, y: 42, w: 35, h: 30 } },
  { label: "Vehicle exhaust cloud", confidence: 0.68, box: { x: 5, y: 62, w: 25, h: 22 } },
];

export const MOCK_RECOMMENDATIONS = [
  "Wear an N95 mask if walking through this area in the next 3 hours.",
  "Consider an alternative route via Cubbon Park (–42% exposure).",
  "Sensitive groups: postpone outdoor exercise until after 8pm.",
  "Municipal team has been alerted — expect a response within 45 minutes.",
];