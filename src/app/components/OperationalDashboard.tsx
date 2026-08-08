import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardList, Clock3, FileCheck2, Loader2 } from "lucide-react";
import { PageHeader, SectionCard } from "./ui-kit";
import { workflowRepository } from "../lib/workflowRepository";
import { availableActions, isCaseVisibleToRole, roleLabel, statusMeta, type Role, type WorkflowCase, type WorkflowStatus } from "../domain/workflow";

interface DashboardConfiguration {
  title: string;
  description: string;
  steps: { title: string; description: string }[];
}

const dashboardConfiguration: Record<Exclude<Role, "provinsi">, DashboardConfiguration> = {
  kabkota: {
    title: "Pusat Kendali Kab/Kota",
    description: "Validasi laporan lapangan, tetapkan intervensi, dan pantau pencapaian target wilayah.",
    steps: [
      { title: "Tinjau permintaan Provinsi", description: "Pastikan tujuan, prioritas, dan tenggat tindak lanjut." },
      { title: "Validasi laporan lapangan", description: "Periksa kondisi air, fase tanaman, luas terdampak, dugaan OPT, serta bukti PPL." },
      { title: "Kendalikan intervensi", description: "Tetapkan PIC dan target, kemudian putuskan penyelesaian atau eskalasi." },
    ],
  },
  bpp: {
    title: "Ruang Kerja Koordinator BPP",
    description: "Kelola permintaan verifikasi dan distribusikan tugas kepada PPL sesuai wilayah kerja.",
    steps: [
      { title: "Terima permintaan verifikasi", description: "Periksa wilayah, urgensi, dan batas waktu penugasan." },
      { title: "Tentukan petugas lapangan", description: "Pilih PPL berdasarkan wilayah dan beban tugas aktif." },
      { title: "Pantau pengiriman laporan", description: "Pastikan laporan dan bukti diterima sesuai tenggat." },
    ],
  },
  ppl: {
    title: "Ruang Kerja PPL / PIC",
    description: "Selesaikan verifikasi lapangan dan laporkan progres intervensi beserta bukti.",
    steps: [
      { title: "Periksa tugas lapangan", description: "Baca lokasi, instruksi, indikator risiko, dan batas waktu." },
      { title: "Kirim hasil verifikasi", description: "Lengkapi kondisi air, fase tanaman, luas terdampak, dugaan OPT, catatan, dan foto." },
      { title: "Perbarui progres intervensi", description: "Laporkan hasil pelaksanaan dan bukti terbaru sampai target tercapai." },
    ],
  },
};

function Metric({ icon, label, value, tone }: { icon: ReactNode; label: string; value: number; tone: "green" | "gold" | "red" | "blue" }) {
  return <div className={`operations-metric operations-metric-${tone}`}><span>{icon}</span><div><small>{label}</small><strong>{value}</strong></div></div>;
}

function StatusLabel({ status }: { status: WorkflowStatus }) {
  const meta = statusMeta[status];
  return <span className="operations-status" style={{ color: meta.color, borderColor: `${meta.color}55`, background: `${meta.color}0d` }}><i style={{ background: meta.color }} />{meta.label}</span>;
}

export function OperationalDashboard({ role, onOpenWorkflow }: { role: Exclude<Role, "provinsi">; onOpenWorkflow: () => void }) {
  const [cases, setCases] = useState<WorkflowCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const configuration = dashboardConfiguration[role];

  useEffect(() => {
    let mounted = true;
    workflowRepository.listCases()
      .then((items) => mounted && setCases(items))
      .catch((caught) => mounted && setError(caught instanceof Error ? caught.message : "Data tugas tidak dapat dimuat."))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const scopedCases = useMemo(() => cases.filter((item) => isCaseVisibleToRole(item, role)), [cases, role]);

  const tasks = useMemo(() => scopedCases
    .filter((item) => availableActions(role, item.status).length > 0)
    .sort((a, b) => b.priorityScore - a.priorityScore), [scopedCases, role]);

  const reportCount = scopedCases.filter((item) => item.status === "LAPORAN_DIKIRIM" || item.status === "PERLU_PERBAIKAN").length;
  const interventionCount = scopedCases.filter((item) => ["INTERVENSI_DITETAPKAN", "MENUNGGU_EVALUASI", "EVALUASI_HAMBATAN", "RENCANA_DIPERBARUI"].includes(item.status)).length;
  const escalationCount = scopedCases.filter((item) => item.status === "ESKALASI_PROVINSI").length;
  const recentActivity = scopedCases
    .flatMap((item) => item.history.filter((entry) => entry.action !== "KASUS_DIBUAT").map((entry) => ({ item, entry })))
    .sort((a, b) => Date.parse(b.entry.createdAt) - Date.parse(a.entry.createdAt))
    .slice(0, 5);

  return (
    <div className="operations-page">
      <PageHeader title={configuration.title} description={configuration.description} action={<span className="simulation-badge">DATA SIMULASI MVP</span>} />
      <div className="operations-content">
        <div className="operations-metrics">
          <Metric icon={<ClipboardList size={17} />} label="Perlu ditindaklanjuti" value={tasks.length} tone="green" />
          <Metric icon={<FileCheck2 size={17} />} label="Laporan lapangan" value={reportCount} tone="blue" />
          <Metric icon={<Clock3 size={17} />} label="Intervensi aktif" value={interventionCount} tone="gold" />
          <Metric icon={<AlertTriangle size={17} />} label="Dalam eskalasi" value={escalationCount} tone="red" />
        </div>

        <div className="operations-layout">
          <SectionCard title="Tugas prioritas" description={`Daftar pekerjaan yang menunggu tindakan ${roleLabel[role]}`} action={<button className="operations-link-button" onClick={onOpenWorkflow}>Lihat semua <ArrowRight size={14} /></button>}>
            {loading && <div className="operations-empty"><Loader2 className="spin" size={20} />Memuat daftar tugas</div>}
            {error && <div className="operations-error">{error}</div>}
            {!loading && !error && tasks.length === 0 && <div className="operations-empty"><CheckCircle2 size={22} /><strong>Tidak ada tugas yang menunggu</strong><span>Tugas baru akan muncul setelah tahap sebelumnya diselesaikan.</span></div>}
            {tasks.slice(0, 7).map((item) => <button key={item.id} className="operations-task-row" onClick={onOpenWorkflow}>
              <span className="operations-task-priority" data-urgency={item.urgency.toLowerCase().replace(" ", "-")} />
              <div><strong>{item.district || item.regency}</strong><small>Kecamatan {item.district} · {item.period} · {item.actionCategory}</small></div>
              <StatusLabel status={item.status} />
              <ArrowRight size={15} />
            </button>)}
          </SectionCard>

          <SectionCard title="Tahapan kerja" description="Alur tanggung jawab sesuai prosedur Kendali Padi">
            <div className="operations-steps">
              {configuration.steps.map((step, index) => <div key={step.title} className="operations-step"><span>{index + 1}</span><div><strong>{step.title}</strong><p>{step.description}</p></div></div>)}
            </div>
          </SectionCard>
        </div>

        <SectionCard title="Aktivitas terbaru" description="Perubahan status lintas aktor pada kasus yang sedang berjalan">
          {recentActivity.length === 0 ? <div className="operations-empty compact">Belum ada aktivitas workflow.</div> : <div className="operations-activity-list">
            {recentActivity.map(({ item, entry }) => <div key={entry.id}><span style={{ background: statusMeta[entry.status].color }} /><div><strong>{item.district || item.regency}</strong><small>{entry.note}</small></div><time>{new Date(entry.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</time></div>)}
          </div>}
        </SectionCard>
      </div>
    </div>
  );
}
