export type RiskCategory = "high" | "medium" | "low" | "none";

export const riskLabel: Record<RiskCategory, string> = {
  high: "Tinggi",
  medium: "Menengah",
  low: "Rendah",
  none: "Tidak Terkena",
};

// Flat, solid colors only — no gradients.
// Brand palette: Deep Green #086828, Action Green #28A028, Harvest Gold #F0A800, Field Ink #101412, Rice White #F7F8F4
export const riskColor: Record<RiskCategory, string> = {
  high: "#B3261E",
  medium: "#F0A800",
  low: "#28A028",
  none: "#086828",
};

export const riskBg: Record<RiskCategory, string> = {
  high: "#FBEAE9",
  medium: "#FDF3D7",
  low: "#EAF4EB",
  none: "#E7F1E9",
};

export function normalizeRisk(label: string | null | undefined): RiskCategory {
  const v = (label || "").toString().trim().toLowerCase();
  if (v === "high" || v === "tinggi" || v === "kritis") return "high";
  if (v === "medium" || v === "menengah" || v === "waspada") return "medium";
  if (v === "low" || v === "rendah" || v === "aman") return "low";
  return "none";
}