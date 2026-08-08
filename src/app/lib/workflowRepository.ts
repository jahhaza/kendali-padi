import {
  availableActions,
  nextStatus,
  roleLabel,
  type Role,
  type TransitionPayload,
  type WorkflowAction,
  type WorkflowCase,
  type WorkflowHistory,
} from "../domain/workflow";
import { createWorkflowSimulationCases } from "../data/workflowFixtures";

export interface WorkflowRepository {
  listCases(): Promise<WorkflowCase[]>;
  transition(id: string, action: WorkflowAction, payload: TransitionPayload, role: Role): Promise<WorkflowCase>;
  reloadFromSource(): Promise<WorkflowCase[]>;
}

const STORAGE_KEY = "kendali-padi.workflow-cases.v4";

function now() {
  return new Date().toISOString();
}

async function loadSimulationCases(): Promise<WorkflowCase[]> {
  return createWorkflowSimulationCases();
}

function readCachedCases(): WorkflowCase[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) as WorkflowCase[] : null;
  } catch {
    return null;
  }
}

function cacheCases(cases: WorkflowCase[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    throw new Error("Ruang penyimpanan perangkat penuh. Perkecil ukuran lampiran atau reset data demo.");
  }
}

function requirePayload(action: WorkflowAction, payload: TransitionPayload) {
  if (action === "TUGASKAN_PPL" && !payload.assignedPpl?.trim()) throw new Error("Nama PPL wajib diisi.");
  if (action === "KIRIM_LAPORAN" && !payload.verification) throw new Error("Data verifikasi lapangan wajib diisi.");
  if (action === "TETAPKAN_INTERVENSI" && !payload.intervention) throw new Error("Rencana intervensi wajib diisi.");
  if (action === "KIRIM_PROGRES" && !payload.progress) throw new Error("Progres dan bukti wajib diisi.");
}

export const workflowRepository: WorkflowRepository = {
  async listCases() {
    const cachedCases = readCachedCases();
    if (cachedCases) return cachedCases;
    const sourceCases = await loadSimulationCases();
    cacheCases(sourceCases);
    return sourceCases;
  },

  async transition(id, action, payload, role) {
    const cases = await this.listCases();
    const index = cases.findIndex((item) => item.id === id);
    if (index < 0) throw new Error("Kasus tidak ditemukan.");
    const current = cases[index];
    if (!availableActions(role, current.status).includes(action)) {
      throw new Error(`Aksi tidak diizinkan untuk ${roleLabel[role]} pada status ini.`);
    }
    requirePayload(action, payload);
    const createdAt = now();
    const status = nextStatus(action);
    const history: WorkflowHistory = {
      id: `${id}-${Date.now()}`,
      action,
      status,
      actorRole: role,
      actorName: roleLabel[role],
      note: payload.note || payload.resolutionNote || payload.obstacleNote || "Status kasus diperbarui.",
      createdAt,
    };
    const updated: WorkflowCase = {
      ...current,
      status,
      updatedAt: createdAt,
      requestNote: action === "KIRIM_PERMINTAAN" || action === "MINTA_VERIFIKASI" ? payload.note : current.requestNote,
      assignedPpl: payload.assignedPpl ?? current.assignedPpl,
      verification: payload.verification ?? current.verification,
      intervention: payload.intervention ?? current.intervention,
      progress: payload.progress ? { ...payload.progress, submittedAt: createdAt } : current.progress,
      obstacleNote: payload.obstacleNote ?? current.obstacleNote,
      resolutionNote: payload.resolutionNote ?? current.resolutionNote,
      history: [history, ...current.history],
    };
    const next = [...cases];
    next[index] = updated;
    cacheCases(next);
    return updated;
  },

  async reloadFromSource() {
    localStorage.removeItem(STORAGE_KEY);
    const sourceCases = await loadSimulationCases();
    cacheCases(sourceCases);
    return sourceCases;
  },
};
