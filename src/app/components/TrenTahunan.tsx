import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { PageHeader, SectionCard, EmptyState } from "./ui-kit";
import { useCsv } from "../lib/useCsv";

interface Row {
  tahun: number;
  avg_climate_score: number;
  avg_final_score: number;
  avg_HTH: number;
  avg_rasio_hujan: number;
  avg_rasio_KAT: number;
}

export function TrenTahunan() {
  const { data, status, lastUpdated } = useCsv<Row>("eda_tren_tahunan.csv");
  const rows = [...data].filter((r) => r.tahun).sort((a, b) => a.tahun - b.tahun);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Tren Tahunan"
        description="Perkembangan skor risiko iklim dan indikator pendukung dari tahun ke tahun"
        status={status}
        lastUpdated={lastUpdated}
      />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <SectionCard title="Skor Iklim & Skor Final" description="Semakin tinggi skor, semakin besar tekanan risiko">
          <div style={{ height: 320 }}>
            {rows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="tahun" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="avg_climate_score" name="Skor Iklim" stroke="#F0A800" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="avg_final_score" name="Skor Final" stroke="#086828" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState text="Memuat data…" />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Indikator Curah Hujan & Ketersediaan Air" description="Rasio hujan, rasio KAT, dan rata-rata hari tanpa hujan (HTH)">
          <div style={{ height: 320 }}>
            {rows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="tahun" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="avg_rasio_hujan" name="Rasio Hujan" stroke="#28A028" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="avg_rasio_KAT" name="Rasio KAT" stroke="#086828" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="avg_HTH" name="Rata-rata HTH (hari)" stroke="#B3261E" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState text="Memuat data…" />
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

export default TrenTahunan;
