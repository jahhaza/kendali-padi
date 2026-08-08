import { currentDistrictOutlooks, type DistrictOutlook } from "./riskSimulation";
import type {
  FieldVerification,
  InterventionPlan,
  ProgressReport,
  Role,
  WorkflowAction,
  WorkflowCase,
  WorkflowHistory,
  WorkflowStatus,
} from "../domain/workflow";

interface FixtureStep {
  action: WorkflowAction;
  status: WorkflowStatus;
  role: Role;
  actor: string;
  note: string;
  createdAt: string;
}

const actorNames: Record<Role, string> = {
  provinsi: "Rina Kusumawardani, S.P.",
  kabkota: "Arif Hidayat, S.P.",
  bpp: "Budi Santoso, S.P.",
  ppl: "Siti Rahmawati, S.P.",
};

function probabilityByRisk(level: DistrictOutlook["riskLevel"]) {
  if (level === "high") return { safe: 8, alert: 25, critical: 67 };
  if (level === "medium") return { safe: 31, alert: 56, critical: 13 };
  return { safe: 68, alert: 27, critical: 5 };
}

function caseId(item: DistrictOutlook) {
  return `demo-${item.id}-2026-08`;
}

function baseHistory(item: DistrictOutlook): WorkflowHistory {
  return {
    id: `${caseId(item)}-created`,
    action: "KASUS_DIBUAT",
    status: "PRIORITAS",
    actorRole: "system",
    actorName: "Sistem KENDALI PADI",
    note: `Kecamatan ${item.district} masuk daftar prioritas outlook ${item.period}.`,
    createdAt: "2026-08-06T08:15:00+07:00",
  };
}

function mapOutlookToCase(item: DistrictOutlook): WorkflowCase {
  const probability = probabilityByRisk(item.riskLevel);
  const highPriority = item.riskLevel === "high";
  return {
    id: caseId(item),
    regency: item.regency,
    district: item.district,
    period: item.period,
    year: 2026,
    month: 8,
    riskLabel: item.riskLevel,
    riskSafePct: probability.safe,
    riskAlertPct: probability.alert,
    riskCriticalPct: probability.critical,
    confidencePct: item.confidencePct,
    exposedAreaHa: item.exposedAreaHa,
    riskType: item.climateRisk,
    optVulnerability: item.optVulnerability,
    dominantFactor: item.dominantFactor,
    diagnosis: `Outlook simulasi menunjukkan risiko ${item.climateRisk.toLowerCase()} dengan faktor dominan ${item.dominantFactor.toLowerCase()}. Kondisi aktual tetap harus diverifikasi oleh PPL.`,
    actionCategory: item.climateRisk === "Kekeringan" ? "Verifikasi ketersediaan air" : "Verifikasi genangan dan drainase",
    urgency: highPriority ? "Sangat Tinggi" : item.riskLevel === "medium" ? "Tinggi" : "Sedang",
    deadlineLabel: highPriority ? "2 hari" : "3 hari",
    recommendation: item.recommendation,
    actionPlanDetail: item.recommendation,
    actionSteps: "Periksa lokasi prioritas; catat kondisi air dan fase tanaman; ukur luas terdampak; unggah bukti; laporkan dugaan OPT bila ditemukan.",
    suggestedActors: "Dinas Kabupaten/Kota; Koordinator BPP; PPL wilayah; kelompok tani",
    expectedOutput: "Kondisi aktual terverifikasi dan tindak lanjut dapat ditetapkan berdasarkan bukti lapangan.",
    triggerIndicator: `${item.dominantFactor}; ${item.supportingFactor}. Kerawanan OPT: ${item.optVulnerability.toLowerCase()}.`,
    priorityScore: item.riskScore,
    status: "PRIORITAS",
    isOperationalSample: true,
    updatedAt: "2026-08-06T08:15:00+07:00",
    history: [baseHistory(item)],
  };
}

function history(item: WorkflowCase, steps: FixtureStep[]) {
  return [
    ...steps.map((step, index) => ({
      id: `${item.id}-${step.action.toLowerCase()}-${index}`,
      action: step.action,
      status: step.status,
      actorRole: step.role,
      actorName: step.actor,
      note: step.note,
      createdAt: step.createdAt,
    } satisfies WorkflowHistory)).reverse(),
    ...item.history,
  ];
}

function verification(item: WorkflowCase): FieldVerification {
  const drought = item.riskType === "Kekeringan";
  return {
    location: `Hamparan sawah prioritas, Kecamatan ${item.district}, Kabupaten ${item.regency}`,
    latitude: item.district === "Merakurak" ? -6.872 : -6.997,
    longitude: item.district === "Merakurak" ? 111.986 : 112.091,
    affectedAreaHa: item.district === "Merakurak" ? 124.6 : 86.4,
    waterCondition: drought
      ? "Saluran tersier tidak mengalir; tanah mulai retak ringan pada sebagian petak."
      : "Genangan 8–12 cm bertahan lebih dari 24 jam pada petak rendah.",
    growthPhase: "Vegetatif akhir (40–45 HST)",
    suspectedOpt: "Tidak ada dugaan OPT dominan",
    optObservation: "Pengamatan visual awal belum menemukan gejala dominan. Kerawanan OPT tetap dipantau dan tidak diperlakukan sebagai diagnosis otomatis.",
    note: "Verifikasi dilakukan bersama ketua kelompok tani pada tiga titik sampel.",
    evidence: { name: `foto-verifikasi-${item.district?.toLowerCase()}-simulasi.jpg`, createdAt: "2026-08-07T10:20:00+07:00" },
  };
}

function intervention(item: WorkflowCase): InterventionPlan {
  const drought = item.riskType === "Kekeringan";
  return {
    pic: actorNames.ppl,
    target: drought
      ? "Aliran air tersedia pada petak prioritas dan tidak ada perluasan lahan terdampak selama tujuh hari."
      : "Genangan surut di bawah 5 cm dan drainase petak prioritas kembali berfungsi.",
    deadline: "2026-08-15",
    plan: drought
      ? "Koordinasi giliran irigasi, pompanisasi terarah pada petak prioritas, dan pemantauan kondisi air setiap dua hari."
      : "Pembersihan saluran tersier, pembukaan alur pembuangan, dan pemantauan tinggi genangan harian.",
  };
}

function progress(item: WorkflowCase, percent = 65): ProgressReport {
  return {
    percent,
    note: percent === 100
      ? "Target intervensi tercapai. Kondisi air stabil dan tidak ditemukan perluasan lahan terdampak."
      : "Intervensi tahap pertama telah dilaksanakan. Kondisi air membaik dan pemantauan dilanjutkan pada petak prioritas.",
    evidence: { name: `bukti-progres-${item.district?.toLowerCase()}-simulasi.jpg`, createdAt: "2026-08-08T07:10:00+07:00" },
    submittedAt: "2026-08-08T07:10:00+07:00",
  };
}

function step(action: WorkflowAction, status: WorkflowStatus, role: Role, note: string, createdAt: string): FixtureStep {
  return { action, status, role, actor: actorNames[role], note, createdAt };
}

function verificationFlowSteps(): FixtureStep[] {
  return [
    step("KIRIM_PERMINTAAN", "DIMINTA_PROVINSI", "provinsi", "Permintaan tindak lanjut diterbitkan dari daftar prioritas kecamatan.", "2026-08-06T09:00:00+07:00"),
    step("MINTA_VERIFIKASI", "VERIFIKASI_DIMINTA", "kabkota", "Verifikasi kondisi air, fase tanaman, luas terdampak, dan dugaan OPT diminta.", "2026-08-06T11:00:00+07:00"),
    step("TUGASKAN_PPL", "PPL_DITUGASKAN", "bpp", `${actorNames.ppl} ditugaskan melakukan verifikasi lapangan.`, "2026-08-06T13:00:00+07:00"),
  ];
}

function seedStatus(item: WorkflowCase): WorkflowCase {
  if (item.district === "Merakurak") return item;

  if (item.district === "Palang") {
    const steps = [step("KIRIM_PERMINTAAN", "DIMINTA_PROVINSI", "provinsi", "Permintaan tindak lanjut dikirim untuk verifikasi genangan dan drainase.", "2026-08-06T09:00:00+07:00")];
    return { ...item, status: "DIMINTA_PROVINSI", requestNote: steps[0].note, updatedAt: steps[0].createdAt, history: history(item, steps) };
  }

  if (item.district === "Widang") {
    const steps = [
      step("KIRIM_PERMINTAAN", "DIMINTA_PROVINSI", "provinsi", "Permintaan tindak lanjut diterbitkan.", "2026-08-06T09:10:00+07:00"),
      step("MINTA_VERIFIKASI", "VERIFIKASI_DIMINTA", "kabkota", "BPP diminta memeriksa tinggi genangan, fase tanaman, dan luas terdampak.", "2026-08-06T11:00:00+07:00"),
    ];
    return { ...item, status: "VERIFIKASI_DIMINTA", requestNote: steps[1].note, updatedAt: steps[1].createdAt, history: history(item, steps) };
  }

  if (item.district === "Plumpang") {
    const steps = [
      step("KIRIM_PERMINTAAN", "DIMINTA_PROVINSI", "provinsi", "Permintaan tindak lanjut diterbitkan.", "2026-08-06T09:20:00+07:00"),
      step("MINTA_VERIFIKASI", "VERIFIKASI_DIMINTA", "kabkota", "Verifikasi kondisi aktual diminta.", "2026-08-06T11:20:00+07:00"),
      step("TUGASKAN_PPL", "PPL_DITUGASKAN", "bpp", `${actorNames.ppl} ditugaskan melakukan verifikasi lapangan.`, "2026-08-06T13:15:00+07:00"),
    ];
    return { ...item, status: "PPL_DITUGASKAN", assignedPpl: actorNames.ppl, updatedAt: steps[2].createdAt, history: history(item, steps) };
  }

  if (item.district === "Rengel") {
    const report = verification(item);
    const steps = [...verificationFlowSteps(), step("KIRIM_LAPORAN", "LAPORAN_DIKIRIM", "ppl", "Laporan kondisi air, fase tanaman, luas terdampak, dan bukti simulasi telah dikirim.", "2026-08-07T10:20:00+07:00")];
    return { ...item, status: "LAPORAN_DIKIRIM", assignedPpl: actorNames.ppl, verification: report, updatedAt: steps[3].createdAt, history: history(item, steps) };
  }

  if (item.district === "Soko") {
    const report = verification(item);
    const plan = intervention(item);
    const steps = [
      ...verificationFlowSteps(),
      step("KIRIM_LAPORAN", "LAPORAN_DIKIRIM", "ppl", "Hasil verifikasi lapangan dikirim.", "2026-08-07T09:05:00+07:00"),
      step("TETAPKAN_INTERVENSI", "INTERVENSI_DITETAPKAN", "kabkota", "Risiko dikonfirmasi dan intervensi lokal ditetapkan.", "2026-08-07T13:30:00+07:00"),
    ];
    return { ...item, status: "INTERVENSI_DITETAPKAN", assignedPpl: actorNames.ppl, verification: report, intervention: plan, updatedAt: steps[4].createdAt, history: history(item, steps) };
  }

  if (item.district === "Kerek") {
    const report = verification(item);
    const plan = intervention(item);
    const latestProgress = progress(item);
    const steps = [
      ...verificationFlowSteps(),
      step("KIRIM_LAPORAN", "LAPORAN_DIKIRIM", "ppl", "Hasil verifikasi beserta bukti lapangan dikirim.", "2026-08-07T07:45:00+07:00"),
      step("TETAPKAN_INTERVENSI", "INTERVENSI_DITETAPKAN", "kabkota", "Pompanisasi terarah dan giliran irigasi ditetapkan.", "2026-08-07T08:30:00+07:00"),
      step("KIRIM_PROGRES", "MENUNGGU_EVALUASI", "ppl", latestProgress.note, "2026-08-08T07:10:00+07:00"),
    ];
    return { ...item, status: "MENUNGGU_EVALUASI", assignedPpl: actorNames.ppl, verification: report, intervention: plan, progress: latestProgress, updatedAt: steps[5].createdAt, history: history(item, steps) };
  }

  if (item.district === "Jenu") {
    const report = verification(item);
    const plan = intervention(item);
    const finalProgress = progress(item, 100);
    const resolutionNote = "Penyelesaian disetujui berdasarkan bukti progres dan hasil pemantauan lapangan.";
    const steps = [
      ...verificationFlowSteps(),
      step("KIRIM_LAPORAN", "LAPORAN_DIKIRIM", "ppl", "Hasil verifikasi beserta bukti lapangan dikirim.", "2026-08-07T07:30:00+07:00"),
      step("TETAPKAN_INTERVENSI", "INTERVENSI_DITETAPKAN", "kabkota", "Intervensi dan target pelaksanaan ditetapkan.", "2026-08-07T09:00:00+07:00"),
      step("KIRIM_PROGRES", "MENUNGGU_EVALUASI", "ppl", finalProgress.note, "2026-08-07T15:00:00+07:00"),
      step("SETUJUI_SELESAI", "SELESAI", "kabkota", resolutionNote, "2026-08-08T07:30:00+07:00"),
    ];
    return { ...item, status: "SELESAI", assignedPpl: actorNames.ppl, verification: report, intervention: plan, progress: finalProgress, resolutionNote, updatedAt: steps[6].createdAt, history: history(item, steps) };
  }

  if (item.district === "Kanor") {
    const report = verification(item);
    const plan = intervention(item);
    const latestProgress = progress(item, 35);
    const obstacleNote = "Kapasitas pompa dan dukungan lintas wilayah belum mencukupi untuk menurunkan genangan.";
    const steps = [
      ...verificationFlowSteps(),
      step("KIRIM_LAPORAN", "LAPORAN_DIKIRIM", "ppl", "Hasil verifikasi genangan dan bukti lapangan dikirim.", "2026-08-07T08:00:00+07:00"),
      step("TETAPKAN_INTERVENSI", "INTERVENSI_DITETAPKAN", "kabkota", "Penanganan drainase dan pompa lokal ditetapkan.", "2026-08-07T10:00:00+07:00"),
      step("KIRIM_PROGRES", "MENUNGGU_EVALUASI", "ppl", latestProgress.note, "2026-08-07T16:10:00+07:00"),
      step("EVALUASI_HAMBATAN", "EVALUASI_HAMBATAN", "kabkota", obstacleNote, "2026-08-08T06:45:00+07:00"),
      step("ESKALASIKAN", "ESKALASI_PROVINSI", "kabkota", "Dibutuhkan dukungan pompa bergerak dan koordinasi lintas wilayah.", "2026-08-08T07:20:00+07:00"),
    ];
    return { ...item, status: "ESKALASI_PROVINSI", assignedPpl: actorNames.ppl, verification: report, intervention: plan, progress: latestProgress, obstacleNote, updatedAt: steps[7].createdAt, history: history(item, steps) };
  }

  return item;
}

const workflowDistrictIds = new Set([
  "tuban-merakurak",
  "tuban-palang",
  "tuban-widang",
  "tuban-plumpang",
  "tuban-rengel",
  "tuban-soko",
  "tuban-kerek",
  "tuban-jenu",
  "bojonegoro-kanor",
]);

export function createWorkflowSimulationCases(): WorkflowCase[] {
  return currentDistrictOutlooks
    .filter((item) => workflowDistrictIds.has(item.id))
    .map(mapOutlookToCase)
    .map(seedStatus)
    .sort((a, b) => b.priorityScore - a.priorityScore);
}
