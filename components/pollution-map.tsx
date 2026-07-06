"use client"

import { useEffect } from "react"
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  Tooltip as LTooltip,
  useMap,
} from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { CITY_CENTER, type Neighbourhood } from "@/lib/data"

export interface MapPoint {
  id: string
  position: [number, number]
  color: string
  label: string
  radius?: number
  selected?: boolean
}

export interface MapZone extends Pick<Neighbourhood, "id" | "name" | "polygon" | "center"> {
  color: string
  aqi: number
  bandLabel: string
  selected?: boolean
}

function Recenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom, { animate: true })
  }, [center, zoom, map])
  return null
}

export default function PollutionMap({
  zones = [],
  points = [],
  center = CITY_CENTER,
  zoom = 13,
  onZoneClick,
  onPointClick,
}: {
  zones?: MapZone[]
  points?: MapPoint[]
  center?: [number, number]
  zoom?: number
  onZoneClick?: (id: string) => void
  onPointClick?: (id: string) => void
}) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom
      className="h-full w-full"
      style={{ background: "var(--color-muted)" }}
    >
      <Recenter center={center} zoom={zoom} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />

      {zones.map((z) => (
        <Polygon
          key={z.id}
          positions={z.polygon}
          eventHandlers={{ click: () => onZoneClick?.(z.id) }}
          pathOptions={{
            color: z.color,
            weight: z.selected ? 3 : 1.5,
            fillColor: z.color,
            fillOpacity: z.selected ? 0.5 : 0.32,
          }}
        >
          <LTooltip direction="center" opacity={1} permanent className="zone-label">
            <span style={{ fontWeight: 600 }}>{z.name}</span>
            <br />
            AQI {z.aqi} · {z.bandLabel}
          </LTooltip>
        </Polygon>
      ))}

      {points.map((p) => (
        <CircleMarker
          key={p.id}
          center={p.position}
          radius={p.radius ?? (p.selected ? 11 : 7)}
          eventHandlers={{ click: () => onPointClick?.(p.id) }}
          pathOptions={{
            color: "#ffffff",
            weight: p.selected ? 3 : 1.5,
            fillColor: p.color,
            fillOpacity: 0.95,
          }}
        >
          <LTooltip direction="top">{p.label}</LTooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
