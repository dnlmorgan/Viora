"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapMarker } from "@/lib/trip-types";

type LatLng = [number, number];

function markerIcon(kind: MapMarker["kind"], label: string) {
  const background = kind === "hotel" ? "#7c3aed" : "#2563eb";
  return L.divIcon({
    className: "viora-map-marker",
    html: `<div style="background:${background};color:white;border-radius:999px;min-width:28px;height:28px;padding:0 8px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;border:2px solid white;box-shadow:0 4px 10px rgba(0,0,0,.2)">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function FitBounds({ markers }: { markers: MapMarker[] }) {
  const map = useMap();

  useEffect(() => {
    const syncSize = () => map.invalidateSize();
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (markers.length === 0) return;
    map.invalidateSize();
    const bounds = L.latLngBounds(
      markers.map((marker) => [marker.latitude, marker.longitude] as LatLng),
    );
    map.fitBounds(bounds, { padding: [32, 32], maxZoom: 14 });
  }, [map, markers]);

  return null;
}

async function fetchRoute(markers: MapMarker[]): Promise<LatLng[]> {
  if (markers.length < 2) return [];

  const coords = markers
    .map((marker) => `${marker.longitude},${marker.latitude}`)
    .join(";");

  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`,
    );
    if (!response.ok) throw new Error("OSRM request failed");
    const data = await response.json();
    const geometry = data?.routes?.[0]?.geometry?.coordinates as
      | [number, number][]
      | undefined;
    if (!geometry?.length) throw new Error("No route geometry");
    return geometry.map(([lng, lat]) => [lat, lng]);
  } catch {
    return markers.map((marker) => [marker.latitude, marker.longitude]);
  }
}

export default function TripMapInner({ markers }: { markers: MapMarker[] }) {
  const [route, setRoute] = useState<LatLng[]>([]);
  const center = useMemo<LatLng>(() => {
    if (markers[0]) return [markers[0].latitude, markers[0].longitude];
    return [20, 0];
  }, [markers]);

  useEffect(() => {
    let cancelled = false;
    void fetchRoute(markers).then((points) => {
      if (!cancelled) setRoute(points);
    });
    return () => {
      cancelled = true;
    };
  }, [markers]);

  return (
    <MapContainer
      center={center}
      zoom={markers.length ? 12 : 2}
      scrollWheelZoom
      className="h-full w-full rounded-2xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds markers={markers} />
      {route.length > 1 && (
        <Polyline positions={route} pathOptions={{ color: "#2563eb", weight: 4 }} />
      )}
      {markers.map((marker, index) => (
        <Marker
          key={marker.id}
          position={[marker.latitude, marker.longitude]}
          icon={markerIcon(
            marker.kind,
            marker.kind === "hotel" ? "H" : String(marker.day ?? index + 1),
          )}
        >
          <Popup>
            <strong>{marker.name}</strong>
            <div>{marker.kind === "hotel" ? "Hotel" : `Day ${marker.day}`}</div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
