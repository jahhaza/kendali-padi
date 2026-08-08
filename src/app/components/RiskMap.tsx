import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip, Popup, useMap } from "react-leaflet";
import { riskColor, riskLabel, type RiskCategory } from "../lib/risk";
import { geojsonUrlFor } from "../lib/geojsonWilayah";

export interface MapDistrict {
  id: string;
  name: string;
  lat: number;
  lng: number;
  risk: RiskCategory;
  score?: number | string;
  detail?: string;
}

// Cache antar-render & antar-halaman supaya boundary tidak di-fetch ulang
// setiap kali komponen remount (mis. saat pindah tab lalu balik lagi).
const geoCache = new Map<string, any | null>();

function FlyToSelected({ selectedId, districts }: { selectedId?: string; districts: MapDistrict[] }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId) return;
    const d = districts.find((x) => x.id === selectedId);
    if (d) map.flyTo([d.lat, d.lng], 10, { duration: 0.8 });
  }, [selectedId, districts, map]);
  return null;
}

function popupHtml(d: MapDistrict) {
  const color = riskColor[d.risk];
  return `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; min-width: 180px;">
      <div style="font-weight: 700; font-size: 13px; margin-bottom: 4px; color: #086828;">${d.name}</div>
      <span style="
        display: inline-block;
        background: ${color}1a;
        color: ${color};
        border: 1px solid ${color}55;
        border-radius: 5px;
        padding: 2px 8px;
        font-size: 11px;
        font-weight: 700;
        margin-bottom: 6px;
      ">Risiko ${riskLabel[d.risk]}</span>
      ${d.score !== undefined ? `<div style="font-size:12px;color:#374151;"><strong>Skor/Prob:</strong> ${d.score}</div>` : ""}
      ${d.detail ? `<div style="font-size:12px;color:#374151;margin-top:2px;">${d.detail}</div>` : ""}
    </div>
  `;
}

export default function RiskMap({
  districts,
  onSelectDistrict,
  selectedId,
  center = [-7.75, 112.6],
  zoom = 8,
}: {
  districts: MapDistrict[];
  onSelectDistrict?: (d: MapDistrict) => void;
  selectedId?: string;
  center?: [number, number];
  zoom?: number;
}) {
  // geoVersion dipakai hanya untuk memicu re-render setelah fetch selesai
  const [, setGeoVersion] = useState(0);
  const loadedIds = useRef(new Set<string>());

  useEffect(() => {
    let cancelled = false;

    districts.forEach((d) => {
      if (loadedIds.current.has(d.id)) return;
      loadedIds.current.add(d.id);

      const url = geojsonUrlFor(d.name);
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error("not found");
          return res.json();
        })
        .then((json) => {
          geoCache.set(d.id, json);
        })
        .catch(() => {
          geoCache.set(d.id, null); // tandai gagal -> fallback marker
        })
        .finally(() => {
          if (!cancelled) setGeoVersion((v) => v + 1);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [districts]);

  const withBoundary = districts.filter((d) => geoCache.get(d.id));
  const withoutBoundary = districts.filter((d) => !geoCache.get(d.id));

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }} zoomControl scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FlyToSelected selectedId={selectedId} districts={districts} />

      {/* Wilayah yang boundary GeoJSON-nya berhasil dimuat */}
      {withBoundary.map((d) => {
        const geoData = geoCache.get(d.id);
        const isSelected = d.id === selectedId;
        const color = riskColor[d.risk];
        return (
          <GeoJSON
            key={d.id}
            data={geoData}
            style={() => ({
              fillColor: color,
              fillOpacity: isSelected ? 0.85 : 0.65,
              color: "#ffffff",
              weight: isSelected ? 3 : 1.5,
            })}
            eventHandlers={{
              click: () => onSelectDistrict?.(d),
              add: (e) => {
                e.target.bindPopup(popupHtml(d));
                e.target.bindTooltip(d.name, { sticky: true });
              },
            }}
          />
        );
      })}

      {/* Fallback: marker titik untuk wilayah yang belum punya file GeoJSON */}
      {withoutBoundary.map((d) => {
        const isSelected = d.id === selectedId;
        const color = riskColor[d.risk];
        return (
          <CircleMarker
            key={d.id}
            center={[d.lat, d.lng]}
            radius={isSelected ? 14 : 10}
            pathOptions={{ color: "#ffffff", weight: 2, fillColor: color, fillOpacity: 0.9 }}
            eventHandlers={{ click: () => onSelectDistrict?.(d) }}
          >
            <Tooltip direction="top" offset={[0, -8]} opacity={1}>
              {d.name}
            </Tooltip>
            <Popup>
              <div dangerouslySetInnerHTML={{ __html: popupHtml(d) }} />
            </Popup>
          </CircleMarker>
        );
      })}

      <div
        style={{
          position: "absolute",
          bottom: 20,
          right: 16,
          background: "#ffffff",
          padding: "12px 16px",
          borderRadius: 10,
          border: "1px solid #E2E8E3",
          zIndex: 1000,
          fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
          fontSize: 12.5,
          fontWeight: 600,
          color: "#1f2937",
          minWidth: 140,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: "#111827" }}>Legenda Risiko</div>
        {(["low", "medium", "high"] as RiskCategory[]).map((r) => (
          <div key={r} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                background: riskColor[r],
                border: "1px solid #fff",
                boxShadow: "0 0 0 1px " + riskColor[r],
              }}
            />
            <span>{riskLabel[r]}</span>
          </div>
        ))}
      </div>
    </MapContainer>
  );
}
