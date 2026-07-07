import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import {
  MapContainer,
  TileLayer,
  LayersControl,
  useMap,
  Marker,
  Popup,
  CircleMarker,
  Circle,
} from "react-leaflet";
import { aqiHex, aqiLabel, severityFromAqi, type CategoryId } from "@/lib/aqi";
import { MAP_CENTER, MOCK_REPORTS, MOCK_SENSORS, type Report } from "@/lib/mock-data";

// Fix default marker icon in bundlers
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

type Filters = {
  severity: Record<"good" | "moderate" | "unhealthy" | "hazardous", boolean>;
  categories: Record<CategoryId, boolean>;
  hour: number; // 0-23 time slider
  showHeatmap: boolean;
  showSensors: boolean;
  showWind: boolean;
};

function ReportsCluster({ reports }: { reports: Report[] }) {
  const map = useMap();
  const groupRef = useRef<L.MarkerClusterGroup | null>(null);

  useEffect(() => {
    const group = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) => {
        const count = cluster.getChildCount();
        return L.divIcon({
          html: `<div style="display:grid;place-items:center;width:44px;height:44px;border-radius:9999px;background:oklch(0.72 0.18 155 / .25);border:2px solid oklch(0.72 0.18 155);color:white;font-weight:600;font-size:12px;backdrop-filter:blur(6px)">${count}</div>`,
          className: "airguard-cluster",
          iconSize: [44, 44],
        });
      },
    });
    groupRef.current = group;
    map.addLayer(group);
    return () => {
      map.removeLayer(group);
      groupRef.current = null;
    };
  }, [map]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    group.clearLayers();
    reports.forEach((r) => {
      const color = aqiHex(r.aqi);
      const icon = L.divIcon({
        html: `<div style="width:22px;height:22px;border-radius:9999px;background:${color};border:2px solid white;box-shadow:0 0 0 4px ${color}33"></div>`,
        className: "airguard-marker",
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      const marker = L.marker([r.lat, r.lng], { icon });
      marker.bindPopup(
        `<div style="min-width:180px;font-family:inherit">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
            <span style="width:8px;height:8px;border-radius:9999px;background:${color}"></span>
            <strong>AQI ${r.aqi} · ${aqiLabel(r.aqi)}</strong>
          </div>
          <div style="font-size:12px;color:#666">${r.category.replaceAll("_", " ")} · ${r.location}</div>
          <div style="font-size:11px;color:#999;margin-top:2px">by ${r.reporter} · ${r.time}</div>
        </div>`,
        { className: "airguard-popup" }
      );
      group.addLayer(marker);
    });
  }, [reports]);

  return null;
}

function WindLayer() {
  // Decorative wind streaks — no dependency; drawn as animated svg overlay
  const map = useMap();
  useEffect(() => {
    const el = document.createElement("div");
    el.className = "pointer-events-none absolute inset-0";
    el.style.zIndex = "400";
    el.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 1200 800" preserveAspectRatio="none">
      ${Array.from({ length: 26 }).map((_, i) => {
        const y = 30 + i * 28;
        const dur = 6 + (i % 4);
        return `<path d="M-100 ${y} Q 300 ${y - 20}, 600 ${y} T 1300 ${y}" fill="none" stroke="oklch(0.85 0.06 210 / .28)" stroke-width="1.2" stroke-dasharray="6 12">
          <animate attributeName="stroke-dashoffset" from="0" to="-180" dur="${dur}s" repeatCount="indefinite"/>
        </path>`;
      }).join("")}
    </svg>`;
    map.getContainer().appendChild(el);
    return () => {
      el.remove();
    };
  }, [map]);
  return null;
}

export function PollutionMap({ filters }: { filters: Filters }) {
  const reports = useMemo(
    () =>
      MOCK_REPORTS.filter(
        (r) => filters.categories[r.category] && filters.severity[severityFromAqi(r.aqi)],
      ),
    [filters.categories, filters.severity],
  );

  return (
    <MapContainer
      center={[MAP_CENTER.lat, MAP_CENTER.lng]}
      zoom={12}
      className="h-full w-full"
      style={{ background: "var(--color-background)" }}
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Streets">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Satellite">
          <TileLayer
            attribution="Tiles &copy; Esri"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        </LayersControl.BaseLayer>
      </LayersControl>

      {/* Heatmap approximation using layered translucent circles */}
      {filters.showHeatmap &&
        reports.map((r) => (
          <Circle
            key={`h-${r.id}`}
            center={[r.lat, r.lng]}
            radius={800 + r.aqi * 3}
            pathOptions={{ color: aqiHex(r.aqi), fillColor: aqiHex(r.aqi), fillOpacity: 0.18, weight: 0 }}
          />
        ))}

      <ReportsCluster reports={reports} />

      {filters.showSensors &&
        MOCK_SENSORS.map((s) => (
          <CircleMarker
            key={s.id}
            center={[s.lat, s.lng]}
            radius={6}
            pathOptions={{ color: "white", fillColor: aqiHex(s.aqi), fillOpacity: 1, weight: 2 }}
          >
            <Popup>
              <div style={{ minWidth: 160 }}>
                <strong>{s.name}</strong>
                <div style={{ fontSize: 12, color: "#666" }}>
                  {s.type} sensor · AQI {s.aqi}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}

      {filters.showWind && <WindLayer />}
    </MapContainer>
  );
}

// Marker/Popup are imported but only referenced above for tree-shake purposes.
export { Marker, Popup };