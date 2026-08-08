import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  Loader2,
  LocateFixed,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { PageHeader, RiskPill, SectionCard } from "./ui-kit";
import { normalizeRisk, riskColor, riskLabel } from "../lib/risk";
import { workflowRepository } from "../lib/workflowRepository";
import {
  actionLabel,
  availableActions,
  isCaseVisibleToRole,
  roleLabel,
  statusMeta,
  type Evidence,
  type Role,
  type TransitionPayload,
  type WorkflowAction,
  type WorkflowCase,
  type WorkflowStatus,
} from "../domain/workflow";

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 10px",
  borderRadius: 8,
  border: "1px solid var(--border)",
  background: "var(--input-background)",
  color: "var(--foreground)",
  fontFamily: "inherit",
  fontSize: 13,
  outline: "none",
};

const urgencyOrder: Record<string, number> = { "sangat tinggi": 0, tinggi: 1, sedang: 2, rendah: 3 };

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: 12, color: "var(--foreground)" }}>
      <span style={{ fontWeight: 700 }}>{label}</span>
      {children}
      {hint && <span style={{ color: "var(--muted-foreground)", fontWeight: 400, fontSize: 11 }}>{hint}</span>}
    </label>
  );
}

function StatusPill({ status }: { status: WorkflowStatus }) {
  const meta = statusMeta[status];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, padding: "4px 9px", fontSize: "var(--font-size-xs)", fontWeight: 800, color: meta.color, background: `${meta.color}13`, border: `1px solid ${meta.color}35` }}>
      <span style={{ width: 6, height: 6, borderRadius: 99, background: meta.color }} />
      {meta.label}
    </span>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

async function fileToEvidence(file?: File): Promise<Evidence | undefined> {
  if (!file) return undefined;
  if (file.size > 750_000) throw new Error("Ukuran lampiran maksimal 750 KB.");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Bukti gagal dibaca."));
    reader.readAsDataURL(file);
  });
  return { name: file.name, dataUrl, createdAt: new Date().toISOString() };
}

function simulationEvidence(name: string): Evidence {
  return { name, createdAt: new Date().toISOString() };
}

function defaultNote(action: WorkflowAction, item: WorkflowCase) {
  const location = `Kecamatan ${item.district}, Kabupaten ${item.regency}`;
  const notes: Partial<Record<WorkflowAction, string>> = {
    KIRIM_PERMINTAAN: `Verifikasi kondisi aktual ${location} maksimal dua hari. Prioritaskan kondisi air, fase tanaman, luas terdampak, bukti foto, dan dugaan OPT bila ditemukan.`,
    MINTA_VERIFIKASI: `Lakukan verifikasi pada hamparan prioritas ${location}. Catat kondisi air, fase pertumbuhan, estimasi luas terdampak, dan bukti lapangan.`,
    MINTA_PERBAIKAN: "Lengkapi foto batas hamparan dan rincian kondisi air pada titik verifikasi kedua.",
    TUTUP_TANPA_INTERVENSI: "Kondisi lapangan tidak mengonfirmasi risiko signifikan dan bukti verifikasi telah diperiksa.",
    SETUJUI_SELESAI: "Target intervensi tercapai berdasarkan bukti progres dan hasil pemantauan lapangan.",
    EVALUASI_HAMBATAN: "Target belum tercapai karena sarana pendukung lokal belum mencukupi.",
    LANJUTKAN_LOKAL: "Lanjutkan intervensi lokal dengan penyesuaian jadwal dan penguatan pemantauan.",
    ESKALASIKAN: "Dibutuhkan dukungan sarana dan koordinasi lintas wilayah dari Dinas Provinsi.",
  };
  return notes[action] ?? "";
}

function ActionDialog({
  action,
  item,
  busy,
  onClose,
  onSubmit,
}: {
  action: WorkflowAction;
  item: WorkflowCase;
  busy: boolean;
  onClose: () => void;
  onSubmit: (payload: TransitionPayload) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>({
    note: defaultNote(action, item),
    assignedPpl: item.assignedPpl || "Siti Rahmawati, S.P.",
    location: item.verification?.location || (item.district ? `Kecamatan ${item.district}, Kabupaten ${item.regency}` : item.regency),
    latitude: item.verification?.latitude?.toString() || (item.district === "Merakurak" ? "-6.872000" : "-6.997000"),
    longitude: item.verification?.longitude?.toString() || (item.district === "Merakurak" ? "111.986000" : "112.091000"),
    affectedAreaHa: item.verification?.affectedAreaHa?.toString() || "124.6",
    waterCondition: item.verification?.waterCondition || (item.riskType === "Kekeringan" ? "Saluran tersier tidak mengalir; tanah mulai retak ringan pada sebagian petak." : "Genangan 8–12 cm bertahan lebih dari 24 jam pada petak rendah."),
    growthPhase: item.verification?.growthPhase || "Vegetatif akhir (40–45 HST)",
    suspectedOpt: item.verification?.suspectedOpt || "Tidak ada dugaan OPT dominan",
    optObservation: item.verification?.optObservation || "Pengamatan visual awal belum menemukan gejala dominan. Pemantauan tetap dilanjutkan.",
    fieldNote: item.verification?.note || "Verifikasi dilakukan bersama ketua kelompok tani pada tiga titik sampel.",
    pic: item.intervention?.pic || item.assignedPpl || "",
    target: item.intervention?.target || item.expectedOutput || "",
    deadline: item.intervention?.deadline || "2026-08-15",
    plan: item.intervention?.plan || item.recommendation || "",
    percent: item.progress?.percent?.toString() || "65",
    progressNote: item.progress?.note || "Intervensi tahap pertama telah dilaksanakan. Kondisi air membaik dan pemantauan dilanjutkan pada petak prioritas.",
  });
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function getLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation tidak tersedia pada browser ini.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        set("latitude", coords.latitude.toFixed(6));
        set("longitude", coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setError("Lokasi tidak dapat diakses. Periksa izin lokasi browser.");
        setLocating(false);
      },
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const evidence = await fileToEvidence(file);
      let payload: TransitionPayload = { note: values.note.trim() };
      if (action === "TUGASKAN_PPL") payload.assignedPpl = values.assignedPpl.trim();
      if (action === "KIRIM_LAPORAN") {
        if (!values.location || !values.affectedAreaHa || !values.waterCondition || !values.growthPhase || !values.suspectedOpt) {
          throw new Error("Lokasi, kondisi air, fase tanaman, luas terdampak, dan status dugaan OPT wajib diisi.");
        }
        payload = {
          note: values.fieldNote,
          verification: {
            location: values.location,
            latitude: values.latitude ? Number(values.latitude) : undefined,
            longitude: values.longitude ? Number(values.longitude) : undefined,
            affectedAreaHa: Number(values.affectedAreaHa),
            waterCondition: values.waterCondition,
            growthPhase: values.growthPhase,
            suspectedOpt: values.suspectedOpt,
            optObservation: values.optObservation,
            note: values.fieldNote,
            evidence: evidence ?? item.verification?.evidence ?? simulationEvidence(`foto-verifikasi-${item.district?.toLowerCase()}-simulasi.jpg`),
          },
        };
      }
      if (action === "TETAPKAN_INTERVENSI" || action === "PERBARUI_RENCANA" || action === "LANJUTKAN_LOKAL") {
        if (!values.pic || !values.target || !values.deadline || !values.plan) throw new Error("PIC, target, tenggat, dan rencana wajib diisi.");
        payload = {
          note: values.note || values.plan,
          intervention: { pic: values.pic, target: values.target, deadline: values.deadline, plan: values.plan },
        };
      }
      if (action === "KIRIM_PROGRES") {
        if (!values.percent || !values.progressNote) throw new Error("Persentase dan catatan progres wajib diisi.");
        payload = {
          note: values.progressNote,
          progress: { percent: Number(values.percent), note: values.progressNote, evidence: evidence ?? simulationEvidence(`bukti-progres-${item.district?.toLowerCase()}-simulasi.jpg`) },
        };
      }
      if (action === "EVALUASI_HAMBATAN" || action === "ESKALASIKAN") payload.obstacleNote = values.note;
      if (action === "SETUJUI_SELESAI" || action === "TUTUP_TANPA_INTERVENSI") payload.resolutionNote = values.note;
      if (["KIRIM_PERMINTAAN", "MINTA_VERIFIKASI", "MINTA_PERBAIKAN", "TUTUP_TANPA_INTERVENSI", "SETUJUI_SELESAI", "EVALUASI_HAMBATAN", "LANJUTKAN_LOKAL", "ESKALASIKAN"].includes(action) && !values.note.trim()) {
        throw new Error("Catatan keputusan wajib diisi.");
      }
      await onSubmit(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Data belum lengkap.");
    }
  }

  const noteLabels: Partial<Record<WorkflowAction, string>> = {
    KIRIM_PERMINTAAN: "Tujuan dan instruksi permintaan",
    MINTA_VERIFIKASI: "Instruksi verifikasi lapangan",
    MINTA_PERBAIKAN: "Bagian laporan yang perlu dilengkapi",
    TUTUP_TANPA_INTERVENSI: "Alasan dan bukti penutupan",
    SETUJUI_SELESAI: "Catatan persetujuan penyelesaian",
    EVALUASI_HAMBATAN: "Hambatan dan kemampuan penanganan lokal",
    LANJUTKAN_LOKAL: "Penyesuaian rencana lokal",
    ESKALASIKAN: "Dukungan/koordinasi yang dibutuhkan",
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1500, background: "rgba(16,20,18,.5)", display: "grid", placeItems: "center", padding: 24 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={handleSubmit} style={{ width: "min(560px, 100%)", maxHeight: "88vh", overflowY: "auto", background: "var(--card)", borderRadius: 16, boxShadow: "0 24px 70px rgba(0,0,0,.25)" }}>
        <div style={{ position: "sticky", top: 0, zIndex: 2, display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start", padding: "18px 20px", borderBottom: "1px solid var(--border)", background: "var(--card)" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{actionLabel[action]}</div>
            <div style={{ color: "var(--muted-foreground)", fontSize: 12, marginTop: 2 }}>{item.district ? `Kecamatan ${item.district}, Kabupaten ${item.regency}` : item.regency} · {item.period}</div>
          </div>
          <button type="button" onClick={onClose} style={{ border: 0, background: "transparent", cursor: "pointer", color: "var(--muted-foreground)" }}><X size={18} /></button>
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {noteLabels[action] && <Field label={noteLabels[action]!}><textarea required rows={4} value={values.note} onChange={(e) => set("note", e.target.value)} style={{ ...inputStyle, resize: "vertical" }} /></Field>}

          {action === "TUGASKAN_PPL" && <Field label="Nama PPL yang ditugaskan"><input required value={values.assignedPpl} onChange={(e) => set("assignedPpl", e.target.value)} placeholder="Contoh: Siti Rahmawati, SP" style={inputStyle} /></Field>}

          {action === "KIRIM_LAPORAN" && <>
            <Field label="Lokasi verifikasi"><input required value={values.location} onChange={(e) => set("location", e.target.value)} style={inputStyle} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, alignItems: "end" }}>
              <Field label="Latitude"><input value={values.latitude} onChange={(e) => set("latitude", e.target.value)} inputMode="decimal" style={inputStyle} /></Field>
              <Field label="Longitude"><input value={values.longitude} onChange={(e) => set("longitude", e.target.value)} inputMode="decimal" style={inputStyle} /></Field>
              <button type="button" onClick={getLocation} style={{ ...inputStyle, width: 42, height: 38, cursor: "pointer", color: "var(--primary)" }} title="Ambil lokasi perangkat">{locating ? <Loader2 size={16} className="spin" /> : <LocateFixed size={16} />}</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Luas terdampak (ha)"><input required min="0.01" step="0.01" type="number" value={values.affectedAreaHa} onChange={(e) => set("affectedAreaHa", e.target.value)} style={inputStyle} /></Field>
              <Field label="Fase pertumbuhan"><select required value={values.growthPhase} onChange={(e) => set("growthPhase", e.target.value)} style={inputStyle}><option>Persemaian</option><option>Vegetatif awal (0–30 HST)</option><option>Vegetatif akhir (40–45 HST)</option><option>Generatif</option><option>Pematangan</option></select></Field>
            </div>
            <Field label="Kondisi air"><textarea required rows={3} value={values.waterCondition} onChange={(e) => set("waterCondition", e.target.value)} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Field label="Dugaan OPT"><select required value={values.suspectedOpt} onChange={(e) => set("suspectedOpt", e.target.value)} style={inputStyle}><option>Tidak ada dugaan OPT dominan</option><option>Wereng batang cokelat</option><option>Penggerek batang</option><option>Tikus</option><option>Blas</option><option>Lainnya</option></select></Field>
              <Field label="Hasil pengamatan OPT"><input value={values.optObservation} onChange={(e) => set("optObservation", e.target.value)} style={inputStyle} /></Field>
            </div>
            <Field label="Catatan verifikasi"><textarea rows={3} value={values.fieldNote} onChange={(e) => set("fieldNote", e.target.value)} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <Field label="Foto bukti" hint="Opsional saat demo; bukti simulasi otomatis disertakan bila tidak ada file baru."><input type="file" accept="image/*" capture="environment" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0])} style={inputStyle} /></Field>
          </>}

          {(action === "TETAPKAN_INTERVENSI" || action === "PERBARUI_RENCANA" || action === "LANJUTKAN_LOKAL") && <>
            <Field label="PIC intervensi"><input required value={values.pic} onChange={(e) => set("pic", e.target.value)} style={inputStyle} /></Field>
            <Field label="Target tindakan"><input required value={values.target} onChange={(e) => set("target", e.target.value)} style={inputStyle} /></Field>
            <Field label="Tenggat"><input required type="date" value={values.deadline} onChange={(e) => set("deadline", e.target.value)} style={inputStyle} /></Field>
            <Field label="Rencana intervensi"><textarea required rows={4} value={values.plan} onChange={(e) => set("plan", e.target.value)} style={{ ...inputStyle, resize: "vertical" }} /></Field>
          </>}

          {action === "KIRIM_PROGRES" && <>
            <Field label="Progres (%)"><input required min="0" max="100" type="number" value={values.percent} onChange={(e) => set("percent", e.target.value)} style={inputStyle} /></Field>
            <Field label="Hasil pelaksanaan"><textarea required rows={4} value={values.progressNote} onChange={(e) => set("progressNote", e.target.value)} style={{ ...inputStyle, resize: "vertical" }} /></Field>
            <Field label="Bukti progres terbaru" hint="Opsional saat demo; bukti simulasi otomatis disertakan bila tidak ada file baru."><input type="file" accept="image/*" capture="environment" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0])} style={inputStyle} /></Field>
          </>}

          {error && <div style={{ display: "flex", gap: 8, color: "#B3261E", background: "#FBEAE9", padding: "9px 11px", borderRadius: 8, fontSize: 12 }}><AlertCircle size={16} />{error}</div>}
        </div>
        <div style={{ position: "sticky", bottom: 0, display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 20px", borderTop: "1px solid var(--border)", background: "var(--card)" }}>
          <button type="button" disabled={busy} onClick={onClose} style={{ ...inputStyle, width: "auto", cursor: "pointer", background: "var(--card)" }}>Batal</button>
          <button type="submit" disabled={busy} style={{ border: 0, borderRadius: 8, padding: "9px 14px", background: "var(--primary)", color: "#fff", fontWeight: 700, cursor: busy ? "wait" : "pointer", display: "flex", alignItems: "center", gap: 7 }}>
            {busy ? <Loader2 size={15} className="spin" /> : <ArrowRight size={15} />}{actionLabel[action]}
          </button>
        </div>
      </form>
    </div>
  );
}

function InfoBlock({ label, children }: { label: string; children: ReactNode }) {
  return <div><div style={{ fontSize: "var(--font-size-xs)", textTransform: "uppercase", letterSpacing: ".06em", fontWeight: 800, color: "var(--muted-foreground)", marginBottom: 4 }}>{label}</div><div style={{ fontSize: "var(--font-size-md)", lineHeight: 1.55 }}>{children}</div></div>;
}

function CaseDetail({ item, role, onAction }: { item: WorkflowCase; role: Role; onAction: (action: WorkflowAction) => void }) {
  const actions = availableActions(role, item.status);
  const risk = normalizeRisk(item.riskLabel);
  const locationName = item.district || item.regency;
  const locationContext = item.district ? `Kecamatan ${item.district} · Kabupaten ${item.regency}` : `Kabupaten ${item.regency}`;
  return (
    <div style={{ height: "100%", overflowY: "auto", padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 18 }}>{locationName}</div>
          <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>{locationContext} · {item.period} · skor prioritas {item.priorityScore.toFixed(2)}</div>
        </div>
        <RiskPill label={riskLabel[risk]} color={riskColor[risk]} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
        <StatusPill status={item.status} />
        {item.isOperationalSample && <span style={{ padding: "3px 7px", border: "1px solid #D7B35A", borderRadius: 4, color: "#7A5700", background: "#FFF8E5", fontSize: "var(--font-size-xs)", fontWeight: 700 }}>DATA SIMULASI</span>}
      </div>

      {actions.length > 0 ? <div style={{ padding: 12, borderRadius: 10, background: "var(--accent)", border: "1px solid #B9D8C1" }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "var(--primary)", marginBottom: 8 }}>AKSI UNTUK {roleLabel[role].toUpperCase()}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {actions.map((action) => <button key={action} onClick={() => onAction(action)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, border: 0, borderRadius: 8, padding: "9px 11px", background: action === "MINTA_PERBAIKAN" || action === "ESKALASIKAN" ? "#B3261E" : "var(--primary)", color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700, textAlign: "left" }}>{actionLabel[action]}<ArrowRight size={14} /></button>)}
        </div>
      </div> : <div style={{ padding: 10, borderRadius: 9, background: "var(--muted)", color: "var(--muted-foreground)", fontSize: 12 }}>Tidak ada aksi untuk role ini. Penanggung jawab berikutnya: <strong>{statusMeta[item.status].owner}</strong>.</div>}

      <SectionCard title="Ringkasan risiko" style={{ padding: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {[{ label: "Aman", value: item.riskSafePct, color: "#086828" }, { label: "Waspada", value: item.riskAlertPct, color: "#F0A800" }, { label: "Kritis", value: item.riskCriticalPct, color: "#B3261E" }].map((metric) => <div key={metric.label} style={{ borderRadius: 8, background: `${metric.color}10`, padding: 9 }}><div style={{ fontSize: "var(--font-size-xs)", color: "var(--muted-foreground)" }}>{metric.label}</div><div style={{ fontWeight: 800, color: metric.color }}>{metric.value.toFixed(1)}%</div></div>)}
        </div>
        <InfoBlock label="Jenis risiko & faktor dominan">{item.riskType} · {item.dominantFactor}</InfoBlock>
        <InfoBlock label="Paparan & keyakinan analisis">{item.exposedAreaHa.toLocaleString("id-ID")} ha · {item.confidencePct}%</InfoBlock>
        <InfoBlock label="Kerawanan OPT">{item.optVulnerability} · memerlukan konfirmasi lapangan</InfoBlock>
        <InfoBlock label="Diagnosis">{item.diagnosis}</InfoBlock>
        <InfoBlock label="Rekomendasi">{item.recommendation}</InfoBlock>
        <InfoBlock label="Indikator pemicu">{item.triggerIndicator}</InfoBlock>
      </SectionCard>

      {item.verification && <SectionCard title="Verifikasi lapangan" style={{ padding: 14 }}>
        <InfoBlock label="PPL">{item.assignedPpl || "-"}</InfoBlock>
        <InfoBlock label="Lokasi">{item.verification.location}{item.verification.latitude && ` (${item.verification.latitude}, ${item.verification.longitude})`}</InfoBlock>
        <InfoBlock label="Kondisi air">{item.verification.waterCondition}</InfoBlock>
        <InfoBlock label="Fase & luas terdampak">{item.verification.growthPhase} · {item.verification.affectedAreaHa} ha</InfoBlock>
        <InfoBlock label="Dugaan OPT">{item.verification.suspectedOpt} · {item.verification.optObservation}</InfoBlock>
        <InfoBlock label="Catatan">{item.verification.note || "-"}</InfoBlock>
        {item.verification.evidence && !item.verification.evidence.dataUrl && <InfoBlock label="Bukti simulasi">{item.verification.evidence.name}</InfoBlock>}
        {item.verification.evidence?.dataUrl && <img src={item.verification.evidence.dataUrl} alt="Bukti verifikasi" style={{ width: "100%", maxHeight: 190, objectFit: "cover", borderRadius: 9 }} />}
      </SectionCard>}

      {item.intervention && <SectionCard title="Rencana intervensi" style={{ padding: 14 }}>
        <InfoBlock label="PIC">{item.intervention.pic}</InfoBlock>
        <InfoBlock label="Target">{item.intervention.target}</InfoBlock>
        <InfoBlock label="Tenggat">{item.intervention.deadline}</InfoBlock>
        <InfoBlock label="Rencana">{item.intervention.plan}</InfoBlock>
      </SectionCard>}

      {item.progress && <SectionCard title={`Progres intervensi · ${item.progress.percent}%`} style={{ padding: 14 }}>
        <div style={{ height: 8, borderRadius: 99, background: "var(--muted)", overflow: "hidden" }}><div style={{ width: `${Math.min(item.progress.percent, 100)}%`, height: "100%", background: "var(--primary)" }} /></div>
        <InfoBlock label="Hasil">{item.progress.note}</InfoBlock>
        {item.progress.evidence && !item.progress.evidence.dataUrl && <InfoBlock label="Bukti simulasi">{item.progress.evidence.name}</InfoBlock>}
        {item.progress.evidence?.dataUrl && <img src={item.progress.evidence.dataUrl} alt="Bukti progres" style={{ width: "100%", maxHeight: 190, objectFit: "cover", borderRadius: 9 }} />}
      </SectionCard>}

      <SectionCard title="Riwayat kasus" style={{ padding: 14 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {item.history.map((entry, index) => <div key={entry.id} style={{ display: "grid", gridTemplateColumns: "18px 1fr", gap: 8 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: 9, height: 9, borderRadius: 99, background: statusMeta[entry.status].color, marginTop: 3 }} />{index < item.history.length - 1 && <span style={{ width: 1, flex: 1, minHeight: 30, background: "var(--border)", marginTop: 3 }} />}</div>
            <div style={{ paddingBottom: 4 }}><div style={{ fontSize: 12, fontWeight: 700 }}>{entry.action === "KASUS_DIBUAT" ? "Kasus prioritas dibuat" : actionLabel[entry.action]}</div><div style={{ fontSize: 11, color: "var(--muted-foreground)" }}>{entry.actorName} · {formatDate(entry.createdAt)}</div>{entry.note && <div style={{ fontSize: 11.5, marginTop: 3 }}>{entry.note}</div>}</div>
          </div>)}
        </div>
      </SectionCard>
    </div>
  );
}

export function PantauAksi({ role }: { role: Role }) {
  const [cases, setCases] = useState<WorkflowCase[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Tugas saya" | WorkflowStatus>("Tugas saya");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [activeAction, setActiveAction] = useState<WorkflowAction>();

  useEffect(() => {
    let active = true;
    workflowRepository.listCases().then((items) => {
      if (!active) return;
      setCases(items);
      const visibleItems = items.filter((item) => isCaseVisibleToRole(item, role));
      setSelectedId((current) => current || visibleItems.find((item) => availableActions(role, item.status).length)?.id || visibleItems[0]?.id);
    }).catch((caught) => setError(caught instanceof Error ? caught.message : "Workflow gagal dimuat.")).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const visibleItems = cases.filter((item) => isCaseVisibleToRole(item, role));
    const actionable = visibleItems.find((item) => availableActions(role, item.status).length > 0);
    if (!selectedId || !visibleItems.some((item) => item.id === selectedId)) setSelectedId(actionable?.id || visibleItems[0]?.id);
  }, [role, cases, selectedId]);

  const scopedCases = useMemo(() => cases.filter((item) => isCaseVisibleToRole(item, role)), [cases, role]);

  const filtered = useMemo(() => scopedCases
    .filter((item) => `${item.district || ""} ${item.regency} ${item.period} ${item.diagnosis}`.toLowerCase().includes(query.toLowerCase()))
    .filter((item) => statusFilter === "Semua" || statusFilter === "Tugas saya" && availableActions(role, item.status).length > 0 || item.status === statusFilter)
    .sort((a, b) => {
      const actionDiff = Number(availableActions(role, b.status).length > 0) - Number(availableActions(role, a.status).length > 0);
      return actionDiff || (urgencyOrder[a.urgency.toLowerCase()] ?? 9) - (urgencyOrder[b.urgency.toLowerCase()] ?? 9) || b.priorityScore - a.priorityScore;
    }), [scopedCases, query, role, statusFilter]);

  const selected = scopedCases.find((item) => item.id === selectedId);
  const myTasks = scopedCases.filter((item) => availableActions(role, item.status).length > 0).length;
  const completed = scopedCases.filter((item) => item.status === "SELESAI" || item.status === "DITUTUP_TANPA_INTERVENSI").length;
  const escalated = scopedCases.filter((item) => item.status === "ESKALASI_PROVINSI").length;
  const sampleCount = scopedCases.filter((item) => item.isOperationalSample).length;

  async function submitAction(payload: TransitionPayload) {
    if (!selected || !activeAction) return;
    setBusy(true);
    setError("");
    try {
      const updated = await workflowRepository.transition(selected.id, activeAction, payload, role);
      setCases((current) => current.map((item) => item.id === updated.id ? updated : item));
      setActiveAction(undefined);
    } catch (caught) {
      throw caught;
    } finally {
      setBusy(false);
    }
  }

  async function reloadSourceData() {
    if (!window.confirm("Seluruh progres demo akan dikembalikan ke skenario awal. Lanjutkan?")) return;
    setLoading(true);
    try {
      const items = await workflowRepository.reloadFromSource();
      setCases(items);
      setSelectedId(items.find((item) => isCaseVisibleToRole(item, role))?.id);
      setStatusFilter("Tugas saya");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Reset gagal.");
    } finally {
      setLoading(false);
    }
  }

  const statuses = Array.from(new Set(cases.map((item) => item.status)));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 680, overflow: "visible" }}>
      <PageHeader title="Pantau & Aksi" description={`Closed-loop tindak lanjut untuk ${roleLabel[role]}`} action={<div style={{ display: "flex", alignItems: "center", gap: 8 }}>{sampleCount > 0 && <span className="simulation-badge">{sampleCount} KASUS SIMULASI</span>}<button onClick={reloadSourceData} style={{ display: "flex", alignItems: "center", gap: 6, border: "1px solid var(--border)", borderRadius: 8, padding: "7px 10px", background: "var(--card)", cursor: "pointer", fontSize: "var(--font-size-sm)" }}><RefreshCw size={14} />Reset data demo</button></div>} />
      <div style={{ padding: "12px 18px", display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 10, borderBottom: "1px solid var(--border)" }}>
        {[{ icon: <ClipboardCheck size={16} />, label: "Tugas saya", value: myTasks, color: "#086828" }, { icon: <Clock3 size={16} />, label: "Kasus aktif", value: scopedCases.length - completed, color: "#F0A800" }, { icon: <CheckCircle2 size={16} />, label: "Selesai/ditutup", value: completed, color: "#28A028" }, { icon: <AlertCircle size={16} />, label: "Eskalasi", value: escalated, color: "#B3261E" }].map((stat) => <div key={stat.label} style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--card)", border: "1px solid var(--border)", padding: "10px 12px", borderRadius: 10 }}><span style={{ display: "grid", placeItems: "center", width: 30, height: 30, borderRadius: 8, color: stat.color, background: `${stat.color}13` }}>{stat.icon}</span><div><div style={{ fontSize: "var(--font-size-xs)", color: "var(--muted-foreground)" }}>{stat.label}</div><div style={{ fontSize: "var(--font-size-lg)", fontWeight: 800 }}>{stat.value}</div></div></div>)}
      </div>
      {error && <div style={{ margin: "10px 18px 0", padding: 9, borderRadius: 8, color: "#B3261E", background: "#FBEAE9", fontSize: 12 }}>{error}</div>}
      <div style={{ flex: 1, minHeight: 0, minWidth: 720, display: "grid", gridTemplateColumns: "minmax(390px, 45%) 1fr", gap: 0 }}>
        <div style={{ borderRight: "1px solid var(--border)", minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: 12, display: "flex", gap: 8, borderBottom: "1px solid var(--border)" }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 7, border: "1px solid var(--border)", borderRadius: 8, background: "var(--card)", padding: "0 9px" }}><Search size={14} color="var(--muted-foreground)" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari wilayah atau diagnosis..." style={{ border: 0, outline: 0, background: "transparent", width: "100%", padding: "8px 0", fontSize: 12 }} /></div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} style={{ ...inputStyle, width: 155, background: "var(--card)" }}><option>Tugas saya</option><option>Semua</option>{statuses.map((status) => <option key={status} value={status}>{statusMeta[status].label}</option>)}</select>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 10, display: "flex", flexDirection: "column", gap: 7 }}>
            {loading && <div style={{ padding: 30, display: "flex", justifyContent: "center", color: "var(--muted-foreground)" }}><Loader2 className="spin" /></div>}
            {!loading && filtered.length === 0 && <div style={{ padding: 28, textAlign: "center", color: "var(--muted-foreground)", fontSize: 12 }}>Tidak ada kasus pada filter ini.</div>}
            {filtered.map((item) => {
              const risk = normalizeRisk(item.riskLabel);
              const actionable = availableActions(role, item.status).length > 0;
              return <button key={item.id} onClick={() => setSelectedId(item.id)} style={{ textAlign: "left", border: `1px solid ${selectedId === item.id ? "var(--primary)" : "var(--border)"}`, borderLeft: `4px solid ${statusMeta[item.status].color}`, borderRadius: 10, padding: "11px 12px", background: selectedId === item.id ? "var(--accent)" : "var(--card)", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><div><div style={{ fontWeight: 800, fontSize: 13 }}>{item.district || item.regency}</div>{item.district && <div style={{ marginTop: 1, color: "var(--muted-foreground)", fontSize: "var(--font-size-xs)" }}>Kecamatan {item.district} · Kabupaten {item.regency}</div>}</div><RiskPill label={riskLabel[risk]} color={riskColor[risk]} /></div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 5, alignItems: "center" }}><StatusPill status={item.status} />{actionable && <span style={{ color: "var(--primary)", fontSize: "var(--font-size-xs)", fontWeight: 800 }}>PERLU AKSI</span>}</div>
                <div style={{ color: "var(--muted-foreground)", fontSize: 11, marginTop: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.period} · {item.actionCategory} · batas {item.deadlineLabel}</div>
              </button>;
            })}
          </div>
        </div>
        <div style={{ minWidth: 0, background: "var(--background)" }}>
          {selected ? <CaseDetail item={selected} role={role} onAction={setActiveAction} /> : <div style={{ height: "100%", display: "grid", placeItems: "center", color: "var(--muted-foreground)" }}><div style={{ textAlign: "center" }}><FileCheck2 size={34} /><div style={{ marginTop: 8 }}>Pilih kasus untuk melihat detail</div></div></div>}
        </div>
      </div>
      {activeAction && selected && <ActionDialog action={activeAction} item={selected} busy={busy} onClose={() => setActiveAction(undefined)} onSubmit={submitAction} />}
    </div>
  );
}

export default PantauAksi;
