import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { PageHeader, SectionCard, StatCard, EmptyState } from "./ui-kit";
import { useCsv } from "../lib/useCsv";
import { Target, Layers } from "lucide-react";

interface Row {
  horizon: number;
  bulan_prediksi: string;
  train_n: number;
  test_n: number;
  accuracy: number;
  macro_f1: number;
  recall_high: number;
  f1_high: number;
  support_high_test: number;
}

export function EvaluasiModel() {
  const { data, status, lastUpdated } = useCsv<Row>("evaluasi_model.csv");
  const rows = [...data].filter((r) => r.horizon).sort((a, b) => a.horizon - b.horizon);
  const avgAcc = rows.length ? rows.reduce((s, r) => s + (r.accuracy || 0), 0) / rows.length : 0;
  const avgF1 = rows.length ? rows.reduce((s, r) => s + (r.macro_f1 || 0), 0) / rows.length : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <PageHeader
        title="Evaluasi Model"
        description="Kinerja model prediksi risiko pada tiap horizon bulan ke depan"
        status={status}
        lastUpdated={lastUpdated}
      />
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          <StatCard icon={<Target size={16} />} label="Rata-rata Akurasi" value={`${(avgAcc * 100).toFixed(1)}%`} accent="#086828" />
          <StatCard icon={<Layers size={16} />} label="Rata-rata Macro F1" value={avgF1.toFixed(3)} accent="#28A028" />
          <StatCard icon={<Target size={16} />} label="Jumlah Horizon Diuji" value={rows.length} accent="#F0A800" />
        </div>

        <SectionCard title="Akurasi & Macro F1 per Horizon">
          <div style={{ height: 300 }}>
            {rows.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rows}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="bulan_prediksi" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 1]} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12, border: "1px solid var(--border)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="accuracy" name="Akurasi" stroke="#086828" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="macro_f1" name="Macro F1" stroke="#28A028" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="recall_high" name="Recall (High)" stroke="#B3261E" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState text="Memuat data…" />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Rincian per Horizon">
          <div style={{ width: "100%", overflowX: "auto" }}>
          <table style={{ width: "100%", minWidth: 640, borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th style={{ textAlign: "left", padding: "8px 6px", color: "var(--muted-foreground)" }}>Bulan Prediksi</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: "var(--muted-foreground)" }}>Akurasi</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: "var(--muted-foreground)" }}>Macro F1</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: "var(--muted-foreground)" }}>Recall High</th>
                <th style={{ textAlign: "right", padding: "8px 6px", color: "var(--muted-foreground)" }}>Data Uji (n)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.horizon} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 6px", fontWeight: 600 }}>{r.bulan_prediksi}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{(r.accuracy * 100).toFixed(1)}%</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{r.macro_f1?.toFixed(3)}</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{(r.recall_high * 100).toFixed(1)}%</td>
                  <td style={{ padding: "8px 6px", textAlign: "right" }}>{r.test_n}</td>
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

export default EvaluasiModel;
