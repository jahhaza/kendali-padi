import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { PageHeader, SectionCard, EmptyState } from "./ui-kit";
import { useCsv } from "../lib/useCsv";
import { riskColor } from "../lib/risk";

interface Row {
  bulan_prediksi: string;
  low: number;
  medium: number;
  high: number;
}

export function DistribusiPrediksi() {
  const { data, status, lastUpdated } = useCsv<Row>("distribusi_prediksi.csv");
  const rows = data.filter((r) => r.bulan_prediksi);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Distribusi Prediksi Risiko"
        description="Jumlah wilayah pada tiap kategori risiko untuk setiap bulan prediksi"
        status={status}
        lastUpdated={lastUpdated}
      />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <SectionCard title="Grafik Distribusi">
          <div style={{ height: 320 }}>
            {rows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rows} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="bulan_prediksi" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="low" name="Rendah" fill={riskColor.low} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="medium" name="Menengah" fill={riskColor.medium} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="high" name="Tinggi" fill={riskColor.high} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState text="Memuat data…" />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Rincian per Bulan">
          <div style={{ width: "100%", overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: 560, borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th style={{ textAlign: "left", padding: "8px 6px", color: "var(--muted-foreground)" }}>Bulan Prediksi</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: riskColor.low }}>Rendah</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: riskColor.medium }}>Menengah</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: riskColor.high }}>Tinggi</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: "var(--muted-foreground)" }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.bulan_prediksi} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 6px", fontWeight: 600 }}>{r.bulan_prediksi}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{r.low}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{r.medium}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{r.high}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right", fontWeight: 700 }}>
                    {(r.low || 0) + (r.medium || 0) + (r.high || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {rows.length === 0 && <EmptyState text="Memuat data…" />}
        </SectionCard>
      </div>
    </div>
  );
}

export default DistribusiPrediksi;
