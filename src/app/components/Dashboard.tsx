import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { AlertTriangle, BadgeCheck, MapPinned, Sprout } from "lucide-react";
import { PageHeader, StatCard, SectionCard, RiskPill } from "./ui-kit";
import RiskMap, { type MapDistrict } from "./RiskMap";
import { currentDistrictOutlooks, districtOutlooks, riskDistribution, SIMULATION_CUTOFF, simulationDisclosure } from "../data/riskSimulation";
import { riskColor, riskLabel } from "../lib/risk";

export function Dashboard() {
  const districts: MapDistrict[] = useMemo(() => currentDistrictOutlooks.map((item) => ({
    id: item.id,
    name: `${item.district}, ${item.regency}`,
    lat: item.latitude,
    lng: item.longitude,
    risk: item.riskLevel,
    score: `Skor ${item.riskScore}/100 · keyakinan ${item.confidencePct}%`,
    detail: `${item.climateRisk} · paparan ${item.exposedAreaHa.toLocaleString("id-ID")} ha`,
  })), []);

  const ranking = [...currentDistrictOutlooks].sort((a, b) => b.riskScore - a.riskScore).slice(0, 7);
  const distribution = riskDistribution(districtOutlooks);
  const highCount = currentDistrictOutlooks.filter((item) => item.riskLevel === "high").length;
  const exposedPriority = currentDistrictOutlooks
    .filter((item) => item.riskLevel !== "low")
    .reduce((sum, item) => sum + item.exposedAreaHa, 0);
  const averageConfidence = currentDistrictOutlooks.reduce((sum, item) => sum + item.confidencePct, 0) / currentDistrictOutlooks.length;
  const regencyCount = new Set(currentDistrictOutlooks.map((item) => item.regency)).size;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Ringkasan Prioritas Risiko"
        description={`Outlook risiko produksi padi tingkat kecamatan · cutoff data simulasi ${SIMULATION_CUTOFF}`}
        action={<span className="simulation-badge">DATA SIMULASI MVP</span>}
      />

      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="simulation-disclosure"><AlertTriangle size={16} /><span>{simulationDisclosure}</span></div>

        <div className="responsive-stat-grid">
          <StatCard icon={<MapPinned size={16} />} label="Kecamatan Dianalisis" value={currentDistrictOutlooks.length} accent="#14532D" hint={`${regencyCount} kabupaten/kota sampel`} />
          <StatCard icon={<AlertTriangle size={16} />} label="Prioritas Tinggi" value={highCount} accent="#B3261E" hint="outlook Agustus 2026" />
          <StatCard icon={<Sprout size={16} />} label="Paparan Prioritas" value={`${(exposedPriority / 1000).toFixed(1)} rb ha`} accent="#F0A800" hint="risiko menengah dan tinggi" />
          <StatCard icon={<BadgeCheck size={16} />} label="Rata-rata Keyakinan" value={`${averageConfidence.toFixed(0)}%`} accent="#2474B5" hint="confidence analisis simulasi" />
        </div>

        <div className="dashboard-primary-grid">
          <SectionCard title="Peta Prioritas Kecamatan" description="Klik titik untuk melihat skor, paparan, dan jenis risiko" style={{ padding: 0, overflow: "hidden", minHeight: 410 }}>
            <div style={{ height: 410 }}><RiskMap districts={districts} /></div>
          </SectionCard>

          <SectionCard title="Peringkat Prioritas" description="Urutan kecamatan berdasarkan skor risiko Agustus 2026">
            <div className="priority-ranking-list">
              {ranking.map((item, index) => <div key={item.id} className="priority-ranking-row">
                <span className="priority-rank">{index + 1}</span>
                <div><strong>{item.district}</strong><small>{item.regency} · {item.climateRisk}</small></div>
                <div className="priority-ranking-meta"><RiskPill label={riskLabel[item.riskLevel]} color={riskColor[item.riskLevel]} /><small>{item.riskScore}/100</small></div>
              </div>)}
            </div>
          </SectionCard>
        </div>

        <div className="dashboard-secondary-grid">
          <SectionCard title="Outlook 1–3 Bulan" description="Jumlah kecamatan sampel menurut kategori risiko">
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Bar dataKey="low" name="Rendah" fill={riskColor.low} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="medium" name="Menengah" fill={riskColor.medium} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="high" name="Tinggi" fill={riskColor.high} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          <SectionCard title="Detail Prioritas Tertinggi" description="Faktor yang perlu dikonfirmasi melalui verifikasi lapangan">
            <div className="priority-detail-card">
              <div><span>Kecamatan</span><strong>{ranking[0].district}, {ranking[0].regency}</strong></div>
              <div><span>Risiko utama</span><strong>{ranking[0].climateRisk}</strong></div>
              <div><span>Faktor dominan</span><strong>{ranking[0].dominantFactor}</strong></div>
              <div><span>Luas paparan</span><strong>{ranking[0].exposedAreaHa.toLocaleString("id-ID")} ha</strong></div>
              <div><span>Keyakinan analisis</span><strong>{ranking[0].confidencePct}%</strong></div>
              <div><span>Kerawanan OPT</span><strong>{ranking[0].optVulnerability} · perlu konfirmasi PPL</strong></div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
