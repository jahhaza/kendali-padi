import { useMemo, useState } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { PageHeader, SectionCard, RiskPill, EmptyState } from "./ui-kit";
import { outlooksForRole, OUTLOOK_PERIODS, SIMULATION_CUTOFF, simulationDisclosure } from "../data/riskSimulation";
import { riskColor, riskLabel } from "../lib/risk";
import type { Role } from "../domain/workflow";

export function PrediksiHorizon({ role }: { role: Extract<Role, "provinsi" | "kabkota"> }) {
  const rows = useMemo(() => outlooksForRole(role), [role]);
  const [query, setQuery] = useState("");

  const grouped = useMemo(() => {
    const map = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = map.get(row.id) ?? [];
      list.push(row);
      map.set(row.id, list);
    }
    return Array.from(map.values())
      .map((items) => ({ current: items.find((item) => item.horizon === 1)!, items: items.sort((a, b) => a.horizon - b.horizon) }))
      .filter(({ current }) => `${current.district} ${current.regency} ${current.climateRisk}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => b.current.riskScore - a.current.riskScore);
  }, [rows, query]);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Outlook Risiko 1–3 Bulan"
        description={`Perubahan tingkat prioritas kecamatan mulai Agustus 2026 · cutoff simulasi ${SIMULATION_CUTOFF}`}
        action={<span className="simulation-badge">DATA SIMULASI MVP</span>}
      />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
        <div className="simulation-disclosure"><AlertTriangle size={16} /><span>{simulationDisclosure}</span></div>
        <SectionCard
          title={role === "kabkota" ? "Kecamatan di Kabupaten Tuban" : "Kecamatan prioritas lintas kabupaten/kota"}
          description="Outlook iklim digunakan untuk prioritisasi; kerawanan OPT tetap memerlukan laporan dan verifikasi lapangan."
          action={<div className="risk-search compact"><Search size={14} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kecamatan..." /></div>}
        >
          {grouped.length === 0 && <EmptyState text="Kecamatan tidak ditemukan." />}
          {grouped.length > 0 && <div className="outlook-table-wrap"><table className="outlook-table">
            <thead><tr>
              <th>Peringkat & wilayah</th>
              {OUTLOOK_PERIODS.map((period) => <th key={period.month}>{period.label}<small>H+{period.horizon} bulan</small></th>)}
              <th>Faktor & paparan</th>
              <th>Keyakinan</th>
            </tr></thead>
            <tbody>{grouped.map(({ current, items }, index) => <tr key={current.id}>
              <td><span className="table-rank">{index + 1}</span><strong>{current.district}</strong><small>Kabupaten {current.regency}</small></td>
              {items.map((item) => <td key={item.horizon}><RiskPill label={riskLabel[item.riskLevel]} color={riskColor[item.riskLevel]} /><small>skor {item.riskScore}/100</small></td>)}
              <td><strong>{current.climateRisk}</strong><small>{current.dominantFactor} · {current.exposedAreaHa.toLocaleString("id-ID")} ha</small><em>OPT {current.optVulnerability.toLowerCase()} — perlu konfirmasi</em></td>
              <td><strong>{current.confidencePct}%</strong><small>analisis simulasi</small></td>
            </tr>)}</tbody>
          </table></div>}
        </SectionCard>
      </div>
    </div>
  );
}

export default PrediksiHorizon;
