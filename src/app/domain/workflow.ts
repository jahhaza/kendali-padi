export type Role = "provinsi" | "kabkota" | "bpp" | "ppl";

export type WorkflowStatus =
  | "PRIORITAS"
  | "DIMINTA_PROVINSI"
  | "VERIFIKASI_DIMINTA"
  | "PPL_DITUGASKAN"
  | "LAPORAN_DIKIRIM"
  | "PERLU_PERBAIKAN"
  | "INTERVENSI_DITETAPKAN"
  | "MENUNGGU_EVALUASI"
  | "EVALUASI_HAMBATAN"
  | "ESKALASI_PROVINSI"
  | "RENCANA_DIPERBARUI"
  | "SELESAI"
  | "DITUTUP_TANPA_INTERVENSI";

export type WorkflowAction =
  | "KIRIM_PERMINTAAN"
  | "MINTA_VERIFIKASI"
  | "TUGASKAN_PPL"
  | "KIRIM_LAPORAN"
  | "MINTA_PERBAIKAN"
  | "TUTUP_TANPA_INTERVENSI"
  | "TETAPKAN_INTERVENSI"
  | "KIRIM_PROGRES"
  | "SETUJUI_SELESAI"
  | "EVALUASI_HAMBATAN"
  | "LANJUTKAN_LOKAL"
  | "ESKALASIKAN"
  | "PERBARUI_RENCANA";

export interface Evidence {
  name: string;
  dataUrl?: string;
  createdAt: string;
}

export interface FieldVerification {
  location: string;
  latitude?: number;
  longitude?: number;
  affectedAreaHa: number;
  waterCondition: string;
  growthPhase: string;
  suspectedOpt: string;
  optObservation: string;
  note: string;
  evidence?: Evidence;
}

export interface InterventionPlan {
  pic: string;
  target: string;
  deadline: string;
  plan: string;
}

export interface ProgressReport {
  percent: number;
  note: string;
  evidence?: Evidence;
  submittedAt: string;
}

export interface WorkflowHistory {
  id: string;
  action: WorkflowAction | "KASUS_DIBUAT";
  status: WorkflowStatus;
  actorRole: Role | "system";
  actorName: string;
  note: string;
  createdAt: string;
}

export interface WorkflowCase {
  id: string;
  regency: string;
  district?: string;
  period: string;
  year: number;
  month: number;
  riskLabel: string;
  riskSafePct: number;
  riskAlertPct: number;
  riskCriticalPct: number;
  confidencePct: number;
  exposedAreaHa: number;
  riskType: string;
  optVulnerability: string;
  dominantFactor: string;
  diagnosis: string;
  actionCategory: string;
  urgency: string;
  deadlineLabel: string;
  recommendation: string;
  actionPlanDetail: string;
  actionSteps: string;
  suggestedActors: string;
  expectedOutput: string;
  triggerIndicator: string;
  priorityScore: number;
  status: WorkflowStatus;
  isOperationalSample?: boolean;
  requestNote?: string;
  assignedPpl?: string;
  verification?: FieldVerification;
  intervention?: InterventionPlan;
  progress?: ProgressReport;
  obstacleNote?: string;
  resolutionNote?: string;
  updatedAt: string;
  history: WorkflowHistory[];
}

export interface TransitionPayload {
  note?: string;
  assignedPpl?: string;
  verification?: FieldVerification;
  intervention?: InterventionPlan;
  progress?: Omit<ProgressReport, "submittedAt">;
  obstacleNote?: string;
  resolutionNote?: string;
}

export const roleLabel: Record<Role, string> = {
  provinsi: "Dinas Pertanian Provinsi",
  kabkota: "Dinas Pertanian Kabupaten Tuban",
  bpp: "Koordinator BPP Kabupaten Tuban",
  ppl: "PPL / PIC Kabupaten Tuban",
};

export const roleProfile: Record<Role, { name: string; initials: string; username: string }> = {
  provinsi: { name: "Rina Kusumawardani, S.P.", initials: "RK", username: "rina.provinsi" },
  kabkota: { name: "Arif Hidayat, S.P.", initials: "AH", username: "arif.tuban" },
  bpp: { name: "Budi Santoso, S.P.", initials: "BS", username: "budi.bpp" },
  ppl: { name: "Siti Rahmawati, S.P.", initials: "SR", username: "siti.ppl" },
};

export const defaultRegency = "TUBAN";

export function isCaseVisibleToRole(item: WorkflowCase, role: Role): boolean {
  if (role === "provinsi") return true;
  return item.regency.toUpperCase() === defaultRegency && Boolean(item.district);
}

export const statusMeta: Record<WorkflowStatus, { label: string; color: string; owner: string }> = {
  PRIORITAS: { label: "Wilayah prioritas", color: "#F0A800", owner: "Provinsi" },
  DIMINTA_PROVINSI: { label: "Permintaan Provinsi", color: "#D98A00", owner: "Kab/Kota" },
  VERIFIKASI_DIMINTA: { label: "Verifikasi diminta", color: "#166534", owner: "Koordinator BPP" },
  PPL_DITUGASKAN: { label: "PPL ditugaskan", color: "#2474B5", owner: "PPL" },
  LAPORAN_DIKIRIM: { label: "Laporan perlu ditinjau", color: "#14532D", owner: "Kab/Kota" },
  PERLU_PERBAIKAN: { label: "Laporan perlu dilengkapi", color: "#B3261E", owner: "PPL" },
  INTERVENSI_DITETAPKAN: { label: "Intervensi ditetapkan", color: "#2474B5", owner: "PPL / PIC" },
  MENUNGGU_EVALUASI: { label: "Progres perlu ditinjau", color: "#14532D", owner: "Kab/Kota" },
  EVALUASI_HAMBATAN: { label: "Evaluasi hambatan", color: "#D98A00", owner: "Kab/Kota" },
  ESKALASI_PROVINSI: { label: "Eskalasi ke Provinsi", color: "#B3261E", owner: "Provinsi" },
  RENCANA_DIPERBARUI: { label: "Rencana diperbarui", color: "#2474B5", owner: "PPL / PIC" },
  SELESAI: { label: "Selesai", color: "#14532D", owner: "-" },
  DITUTUP_TANPA_INTERVENSI: { label: "Ditutup tanpa intervensi", color: "#5B6B5D", owner: "-" },
};

export const actionLabel: Record<WorkflowAction, string> = {
  KIRIM_PERMINTAAN: "Kirim permintaan tindak lanjut",
  MINTA_VERIFIKASI: "Buat permintaan verifikasi lapangan",
  TUGASKAN_PPL: "Tugaskan PPL",
  KIRIM_LAPORAN: "Kirim laporan dan bukti",
  MINTA_PERBAIKAN: "Kembalikan untuk dilengkapi",
  TUTUP_TANPA_INTERVENSI: "Tutup tanpa intervensi",
  TETAPKAN_INTERVENSI: "Konfirmasi risiko & tetapkan intervensi",
  KIRIM_PROGRES: "Perbarui progres dan bukti",
  SETUJUI_SELESAI: "Target tercapai — setujui selesai",
  EVALUASI_HAMBATAN: "Target belum tercapai",
  LANJUTKAN_LOKAL: "Lanjutkan dengan rencana lokal",
  ESKALASIKAN: "Eskalasi ke Dinas Provinsi",
  PERBARUI_RENCANA: "Perbarui rencana kasus",
};

const actionsByRoleAndStatus: Partial<Record<Role, Partial<Record<WorkflowStatus, WorkflowAction[]>>>> = {
  provinsi: {
    PRIORITAS: ["KIRIM_PERMINTAAN"],
    ESKALASI_PROVINSI: ["PERBARUI_RENCANA"],
  },
  kabkota: {
    DIMINTA_PROVINSI: ["MINTA_VERIFIKASI"],
    LAPORAN_DIKIRIM: ["MINTA_PERBAIKAN", "TUTUP_TANPA_INTERVENSI", "TETAPKAN_INTERVENSI"],
    MENUNGGU_EVALUASI: ["SETUJUI_SELESAI", "EVALUASI_HAMBATAN"],
    EVALUASI_HAMBATAN: ["LANJUTKAN_LOKAL", "ESKALASIKAN"],
  },
  bpp: {
    VERIFIKASI_DIMINTA: ["TUGASKAN_PPL"],
  },
  ppl: {
    PPL_DITUGASKAN: ["KIRIM_LAPORAN"],
    PERLU_PERBAIKAN: ["KIRIM_LAPORAN"],
    INTERVENSI_DITETAPKAN: ["KIRIM_PROGRES"],
    RENCANA_DIPERBARUI: ["KIRIM_PROGRES"],
  },
};

export function availableActions(role: Role, status: WorkflowStatus): WorkflowAction[] {
  return actionsByRoleAndStatus[role]?.[status] ?? [];
}

export function nextStatus(action: WorkflowAction): WorkflowStatus {
  const transitions: Record<WorkflowAction, WorkflowStatus> = {
    KIRIM_PERMINTAAN: "DIMINTA_PROVINSI",
    MINTA_VERIFIKASI: "VERIFIKASI_DIMINTA",
    TUGASKAN_PPL: "PPL_DITUGASKAN",
    KIRIM_LAPORAN: "LAPORAN_DIKIRIM",
    MINTA_PERBAIKAN: "PERLU_PERBAIKAN",
    TUTUP_TANPA_INTERVENSI: "DITUTUP_TANPA_INTERVENSI",
    TETAPKAN_INTERVENSI: "INTERVENSI_DITETAPKAN",
    KIRIM_PROGRES: "MENUNGGU_EVALUASI",
    SETUJUI_SELESAI: "SELESAI",
    EVALUASI_HAMBATAN: "EVALUASI_HAMBATAN",
    LANJUTKAN_LOKAL: "RENCANA_DIPERBARUI",
    ESKALASIKAN: "ESKALASI_PROVINSI",
    PERBARUI_RENCANA: "RENCANA_DIPERBARUI",
  };
  return transitions[action];
}
