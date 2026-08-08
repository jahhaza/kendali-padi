import { useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, Layers3, Search, Sprout } from "lucide-react";
import RiskMap, { type MapDistrict } from "./RiskMap";
import { PageHeader, SectionCard, RiskPill } from "./ui-kit";
import { outlooksForRole, SIMULATION_CUTOFF, simulationDisclosure, type DistrictOutlook } from "../data/riskSimulation";
import { riskColor, riskLabel } from "../lib/risk";
import type { Role } from "../domain/workflow";

function RiskDetail({ item }: { item: DistrictOutlook }) {
  return <div className="risk-detail-panel">
    <div className="risk-detail-heading">
      <div><span>Kecamatan</span><h3>{item.district}</h3><p>Kabupaten {item.regency} · {item.period}</p></div>
      <RiskPill label={riskLabel[item.riskLevel]} color={riskColor[item.riskLevel]} />
    </div>
    <div className="risk-detail-metrics">
      <div><small>Skor prioritas</small><strong>{item.riskScore}/100</strong></div>
      <div><small>Keyakinan</small><strong>{item.confidencePct}%</strong></div>
      <div><small>Luas paparan</small><strong>{item.exposedAreaHa.toLocaleString("id-ID")} ha</strong></div>
    </div>
    <div className="risk-detail-section"><span>Risiko iklim utama</span><strong>{item.climateRisk}</strong><p>{item.dominantFactor}. {item.supportingFactor}.</p></div>
    <div className="risk-detail-section"><span>Kerawanan OPT</span><strong>{item.optVulnerability}</strong><p>{item.optNote}</p></div>
    <div className="risk-detail-recommendation"><Sprout size={17} /><div><span>Rekomendasi awal</span><p>{item.recommendation}</p></div></div>
    <p className="risk-detail-footnote">Hasil ini merupakan prioritisasi awal. Keputusan intervensi ditetapkan setelah verifikasi PPL.</p>
  </div>;
}

export function RisikoWilayah({ role }: { role: Extract<Role, "provinsi" | "kabkota"> }) {
  const rows = useMemo(() => [...outlooksForRole(role, true)].sort((a, b) => b.riskScore - a.riskScore), [role]);
  const [selectedId, setSelectedId] = useState("tuban-merakurak");
  const [query, setQuery] = useState("");

  const districts: MapDistrict[] = rows.map((item) => ({
    id: item.id,
    name: `${item.district}, ${item.regency}`,
    lat: item.latitude,
    lng: item.longitude,
    risk: item.riskLevel,
    score: `Skor ${item.riskScore}/100 · keyakinan ${item.confidencePct}%`,
    detail: `${item.climateRisk} · paparan ${item.exposedAreaHa.toLocaleString("id-ID")} ha`,
  }));

  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];
  const filtered = rows.filter((item) => `${item.district} ${item.regency} ${item.climateRisk}`.toLowerCase().includes(query.toLowerCase()));
  const scopeLabel = role === "kabkota" ? "Kabupaten Tuban" : "Jawa Timur (sampel MVP)";
  const high = rows.filter((item) => item.riskLevel === "high").length;
  const medium = rows.filter((item) => item.riskLevel === "medium").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Outlook Risiko Kecamatan"
        description={`Prioritas risiko produksi padi ${scopeLabel} · cutoff simulasi ${SIMULATION_CUTOFF}`}
        action={<span className="simulation-badge">DATA SIMULASI MVP</span>}
      />
      <div className="risk-outlook-content">
        <div className="simulation-disclosure"><AlertTriangle size={16} /><span>{simulationDisclosure}</span></div>
        <div className="risk-outlook-metrics">
          <div><Layers3 size={17} /><span><small>Kecamatan dipantau</small><strong>{rows.length}</strong></span></div>
          <div><AlertTriangle size={17} /><span><small>Prioritas tinggi</small><strong>{high}</strong></span></div>
          <div><Sprout size={17} /><span><small>Prioritas menengah</small><strong>{medium}</strong></span></div>
          <div><BadgeCheck size={17} /><span><small>Outlook</small><strong>1–3 bulan</strong></span></div>
        </div>
        <div className="risk-outlook-layout">
          <SectionCard style={{ padding: 0, overflow: "hidden", minHeight: 540 }}>
            <div style={{ height: 540 }}>
              <RiskMap
                districts={districts}
                selectedId={selected?.id}
                onSelectDistrict={(district) => setSelectedId(district.id)}
                center={role === "kabkota" ? [-6.91, 111.94] : [-7.65, 112.5]}
                zoom={role === "kabkota" ? 10 : 8}
              />
            </div>
          </SectionCard>

          <div className="risk-outlook-side">
            <SectionCard title="Peringkat Kecamatan" description="Risiko tertinggi ditampilkan lebih dahulu" style={{ maxHeight: 300, overflow: "hidden" }}>
              <div className="risk-search"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kecamatan..." /></div>
              <div className="risk-list">
                {filtered.map((item, index) => <button key={item.id} className={selected?.id === item.id ? "is-selected" : ""} onClick={() => setSelectedId(item.id)}>
                  <span>{index + 1}</span><div><strong>{item.district}</strong><small>{item.regency} · skor {item.riskScore}</small></div><RiskPill label={riskLabel[item.riskLevel]} color={riskColor[item.riskLevel]} />
                </button>)}
              </div>
            </SectionCard>
            {selected && <SectionCard style={{ padding: 0, overflow: "hidden" }}><RiskDetail item={selected} /></SectionCard>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RisikoWilayah;
