import type { Role } from "../domain/workflow";

export type ClimateRiskType = "Kekeringan" | "Kelebihan air";
export type SimulationRiskLevel = "high" | "medium" | "low";

export interface DistrictRiskBase {
  id: string;
  regency: string;
  district: string;
  latitude: number;
  longitude: number;
  exposedAreaHa: number;
  climateRisk: ClimateRiskType;
  dominantFactor: string;
  supportingFactor: string;
  optVulnerability: "Rendah" | "Menengah" | "Tinggi";
  optNote: string;
  confidencePct: number;
  monthlyScores: [number, number, number];
}

export interface DistrictOutlook extends DistrictRiskBase {
  period: string;
  month: number;
  horizon: number;
  riskScore: number;
  riskLevel: SimulationRiskLevel;
  recommendation: string;
}

export const SIMULATION_CUTOFF = "8 Agustus 2026";
export const OUTLOOK_PERIODS = [
  { month: 8, label: "Agustus 2026", horizon: 1 },
  { month: 9, label: "September 2026", horizon: 2 },
  { month: 10, label: "Oktober 2026", horizon: 3 },
] as const;

const tubanDistricts: DistrictRiskBase[] = [
  { id: "tuban-merakurak", regency: "Tuban", district: "Merakurak", latitude: -6.872, longitude: 111.986, exposedAreaHa: 1240, climateRisk: "Kekeringan", dominantFactor: "Defisit curah hujan", supportingFactor: "Hari tanpa hujan memanjang dan ketersediaan air irigasi menurun", optVulnerability: "Menengah", optNote: "Waspadai wereng batang cokelat berdasarkan kondisi mikroklimat; perlu konfirmasi lapangan.", confidencePct: 89, monthlyScores: [88, 79, 66] },
  { id: "tuban-kerek", regency: "Tuban", district: "Kerek", latitude: -6.866, longitude: 111.887, exposedAreaHa: 980, climateRisk: "Kekeringan", dominantFactor: "Ketersediaan air tanah menurun", supportingFactor: "Rasio hujan berada di bawah kebutuhan fase vegetatif", optVulnerability: "Menengah", optNote: "Belum ada kejadian terkonfirmasi; observasi gejala penggerek batang saat verifikasi.", confidencePct: 84, monthlyScores: [78, 71, 59] },
  { id: "tuban-jenu", regency: "Tuban", district: "Jenu", latitude: -6.817, longitude: 111.948, exposedAreaHa: 875, climateRisk: "Kekeringan", dominantFactor: "Hari tanpa hujan", supportingFactor: "Debit saluran tersier diperkirakan menurun", optVulnerability: "Rendah", optNote: "Tidak ada sinyal OPT dominan pada data simulasi.", confidencePct: 82, monthlyScores: [74, 69, 55] },
  { id: "tuban-tambakboyo", regency: "Tuban", district: "Tambakboyo", latitude: -6.794, longitude: 111.729, exposedAreaHa: 910, climateRisk: "Kekeringan", dominantFactor: "Curah hujan di bawah normal", supportingFactor: "Paparan sawah tadah hujan relatif tinggi", optVulnerability: "Menengah", optNote: "Periksa indikasi tikus dan penggerek batang pada petak prioritas.", confidencePct: 81, monthlyScores: [72, 66, 54] },
  { id: "tuban-bancar", regency: "Tuban", district: "Bancar", latitude: -6.783, longitude: 111.657, exposedAreaHa: 760, climateRisk: "Kekeringan", dominantFactor: "Defisit hujan kumulatif", supportingFactor: "Akses sumber air alternatif terbatas", optVulnerability: "Rendah", optNote: "Belum ada dugaan OPT dominan; pemantauan rutin tetap diperlukan.", confidencePct: 79, monthlyScores: [69, 62, 51] },
  { id: "tuban-palang", regency: "Tuban", district: "Palang", latitude: -6.904, longitude: 112.166, exposedAreaHa: 1120, climateRisk: "Kelebihan air", dominantFactor: "Potensi genangan lokal", supportingFactor: "Kapasitas drainase lahan pesisir tidak merata", optVulnerability: "Tinggi", optNote: "Kelembapan tinggi dapat meningkatkan kerawanan penyakit; bukan diagnosis otomatis.", confidencePct: 80, monthlyScores: [65, 58, 49] },
  { id: "tuban-widang", regency: "Tuban", district: "Widang", latitude: -7.024, longitude: 112.174, exposedAreaHa: 1055, climateRisk: "Kelebihan air", dominantFactor: "Kenaikan muka air lokal", supportingFactor: "Sawah terpapar berada dekat jaringan sungai dan saluran utama", optVulnerability: "Menengah", optNote: "Periksa blas daun pada petak dengan kelembapan tinggi.", confidencePct: 83, monthlyScores: [63, 57, 48] },
  { id: "tuban-plumpang", regency: "Tuban", district: "Plumpang", latitude: -6.997, longitude: 112.091, exposedAreaHa: 1185, climateRisk: "Kelebihan air", dominantFactor: "Drainase tersier lambat", supportingFactor: "Potensi hujan intensitas tinggi pada awal musim", optVulnerability: "Menengah", optNote: "Verifikasi gejala penyakit akibat kelembapan berlebih.", confidencePct: 81, monthlyScores: [61, 54, 46] },
  { id: "tuban-rengel", regency: "Tuban", district: "Rengel", latitude: -7.066, longitude: 112.053, exposedAreaHa: 940, climateRisk: "Kekeringan", dominantFactor: "Rasio kebutuhan dan pasokan air", supportingFactor: "Fase tanaman diperkirakan sensitif terhadap kekurangan air", optVulnerability: "Rendah", optNote: "Tidak ada sinyal OPT dominan pada data simulasi.", confidencePct: 78, monthlyScores: [58, 52, 45] },
  { id: "tuban-soko", regency: "Tuban", district: "Soko", latitude: -7.087, longitude: 111.979, exposedAreaHa: 1010, climateRisk: "Kekeringan", dominantFactor: "Pasokan irigasi menurun", supportingFactor: "Distribusi air antarpetak tidak merata", optVulnerability: "Menengah", optNote: "Periksa dugaan hama tikus melalui jejak dan kerusakan aktual di lapangan.", confidencePct: 77, monthlyScores: [56, 50, 43] },
  { id: "tuban-grabagan", regency: "Tuban", district: "Grabagan", latitude: -6.969, longitude: 111.932, exposedAreaHa: 645, climateRisk: "Kekeringan", dominantFactor: "Kelembapan tanah menurun", supportingFactor: "Hari tanpa hujan diperkirakan meningkat", optVulnerability: "Rendah", optNote: "Pemantauan OPT rutin melalui pengamatan lapangan.", confidencePct: 76, monthlyScores: [54, 48, 41] },
  { id: "tuban-montong", regency: "Tuban", district: "Montong", latitude: -6.928, longitude: 111.846, exposedAreaHa: 735, climateRisk: "Kekeringan", dominantFactor: "Curah hujan rendah", supportingFactor: "Sebagian hamparan bergantung pada sumber air lokal", optVulnerability: "Menengah", optNote: "Verifikasi populasi penggerek batang bila ditemukan gejala awal.", confidencePct: 76, monthlyScores: [52, 47, 40] },
  { id: "tuban-semanding", regency: "Tuban", district: "Semanding", latitude: -6.931, longitude: 112.004, exposedAreaHa: 825, climateRisk: "Kekeringan", dominantFactor: "Defisit hujan ringan", supportingFactor: "Ketersediaan air masih cukup tetapi perlu pemantauan", optVulnerability: "Rendah", optNote: "Tidak ada kerawanan OPT menonjol pada data simulasi.", confidencePct: 75, monthlyScores: [49, 44, 38] },
  { id: "tuban-kota", regency: "Tuban", district: "Tuban", latitude: -6.894, longitude: 112.052, exposedAreaHa: 510, climateRisk: "Kelebihan air", dominantFactor: "Genangan lokal", supportingFactor: "Saluran pembuangan pada sebagian hamparan perlu pemeriksaan", optVulnerability: "Menengah", optNote: "Periksa gejala penyakit daun pada area yang lembap.", confidencePct: 74, monthlyScores: [46, 41, 35] },
  { id: "tuban-parengan", regency: "Tuban", district: "Parengan", latitude: -7.045, longitude: 111.842, exposedAreaHa: 690, climateRisk: "Kekeringan", dominantFactor: "Hari tanpa hujan", supportingFactor: "Skor paparan masih menengah", optVulnerability: "Rendah", optNote: "Pemantauan rutin; belum ada dugaan OPT dominan.", confidencePct: 73, monthlyScores: [44, 39, 34] },
  { id: "tuban-bangilan", regency: "Tuban", district: "Bangilan", latitude: -6.971, longitude: 111.718, exposedAreaHa: 720, climateRisk: "Kekeringan", dominantFactor: "Curah hujan menurun", supportingFactor: "Cadangan air masih memadai untuk skenario simulasi", optVulnerability: "Rendah", optNote: "Pemantauan rutin melalui PPL.", confidencePct: 72, monthlyScores: [42, 37, 32] },
  { id: "tuban-jatirogo", regency: "Tuban", district: "Jatirogo", latitude: -6.884, longitude: 111.659, exposedAreaHa: 780, climateRisk: "Kekeringan", dominantFactor: "Defisit hujan ringan", supportingFactor: "Kerentanan wilayah relatif rendah", optVulnerability: "Menengah", optNote: "Periksa gejala penggerek batang hanya bila ditemukan di lapangan.", confidencePct: 71, monthlyScores: [39, 35, 31] },
  { id: "tuban-kenduruan", regency: "Tuban", district: "Kenduruan", latitude: -6.906, longitude: 111.572, exposedAreaHa: 605, climateRisk: "Kekeringan", dominantFactor: "Rasio hujan", supportingFactor: "Paparan sawah prioritas terbatas", optVulnerability: "Rendah", optNote: "Tidak ada sinyal OPT dominan pada data simulasi.", confidencePct: 70, monthlyScores: [37, 34, 30] },
  { id: "tuban-senori", regency: "Tuban", district: "Senori", latitude: -7.029, longitude: 111.722, exposedAreaHa: 650, climateRisk: "Kekeringan", dominantFactor: "Kelembapan tanah", supportingFactor: "Kondisi masih dalam ambang pemantauan rutin", optVulnerability: "Rendah", optNote: "Pemantauan rutin; laporan lapangan menjadi sumber konfirmasi.", confidencePct: 69, monthlyScores: [35, 32, 28] },
  { id: "tuban-singgahan", regency: "Tuban", district: "Singgahan", latitude: -7.012, longitude: 111.805, exposedAreaHa: 590, climateRisk: "Kekeringan", dominantFactor: "Hari tanpa hujan", supportingFactor: "Kerentanan dan paparan relatif rendah", optVulnerability: "Rendah", optNote: "Tidak ada sinyal OPT dominan pada data simulasi.", confidencePct: 68, monthlyScores: [33, 30, 27] },
];

const provincialSamples: DistrictRiskBase[] = [
  { id: "bojonegoro-kanor", regency: "Bojonegoro", district: "Kanor", latitude: -7.151, longitude: 112.119, exposedAreaHa: 1460, climateRisk: "Kelebihan air", dominantFactor: "Paparan dekat aliran sungai", supportingFactor: "Kapasitas drainase dan potensi limpasan perlu diverifikasi", optVulnerability: "Menengah", optNote: "Kelembapan tinggi dapat memicu penyakit; perlu observasi lapangan.", confidencePct: 88, monthlyScores: [84, 73, 62] },
  { id: "lamongan-babat", regency: "Lamongan", district: "Babat", latitude: -7.112, longitude: 112.164, exposedAreaHa: 1380, climateRisk: "Kelebihan air", dominantFactor: "Potensi genangan", supportingFactor: "Topografi rendah dan jaringan pembuangan air", optVulnerability: "Tinggi", optNote: "Kerawanan penyakit meningkat pada kelembapan tinggi; bukan diagnosis.", confidencePct: 86, monthlyScores: [81, 75, 66] },
  { id: "ngawi-geneng", regency: "Ngawi", district: "Geneng", latitude: -7.502, longitude: 111.447, exposedAreaHa: 1290, climateRisk: "Kekeringan", dominantFactor: "Defisit curah hujan", supportingFactor: "Kebutuhan air fase generatif diperkirakan meningkat", optVulnerability: "Menengah", optNote: "Pantau wereng melalui pengamatan populasi aktual.", confidencePct: 85, monthlyScores: [79, 72, 61] },
  { id: "nganjuk-lengkong", regency: "Nganjuk", district: "Lengkong", latitude: -7.471, longitude: 112.112, exposedAreaHa: 1175, climateRisk: "Kekeringan", dominantFactor: "Hari tanpa hujan memanjang", supportingFactor: "Ketergantungan pada distribusi irigasi", optVulnerability: "Rendah", optNote: "Belum ada sinyal OPT dominan pada data simulasi.", confidencePct: 83, monthlyScores: [76, 69, 58] },
  { id: "sidoarjo-tarik", regency: "Sidoarjo", district: "Tarik", latitude: -7.466, longitude: 112.516, exposedAreaHa: 1035, climateRisk: "Kelebihan air", dominantFactor: "Kapasitas drainase", supportingFactor: "Hujan lokal berintensitas tinggi dapat memicu genangan", optVulnerability: "Menengah", optNote: "Periksa penyakit daun apabila genangan terkonfirmasi.", confidencePct: 82, monthlyScores: [74, 70, 63] },
  { id: "jember-ambulu", regency: "Jember", district: "Ambulu", latitude: -8.345, longitude: 113.608, exposedAreaHa: 1210, climateRisk: "Kekeringan", dominantFactor: "Defisit hujan", supportingFactor: "Paparan sawah luas pada fase sensitif", optVulnerability: "Menengah", optNote: "Pantau dugaan tikus dan penggerek batang melalui PPL.", confidencePct: 81, monthlyScores: [71, 64, 55] },
  { id: "probolinggo-kraksaan", regency: "Probolinggo", district: "Kraksaan", latitude: -7.758, longitude: 113.418, exposedAreaHa: 995, climateRisk: "Kekeringan", dominantFactor: "Curah hujan di bawah normal", supportingFactor: "Ketersediaan air alternatif terbatas", optVulnerability: "Tinggi", optNote: "Kerawanan OPT perlu diverifikasi melalui gejala dan populasi aktual.", confidencePct: 80, monthlyScores: [69, 62, 53] },
  { id: "situbondo-besuki", regency: "Situbondo", district: "Besuki", latitude: -7.733, longitude: 113.696, exposedAreaHa: 930, climateRisk: "Kekeringan", dominantFactor: "Hari tanpa hujan", supportingFactor: "Kelembapan tanah diperkirakan menurun", optVulnerability: "Menengah", optNote: "Observasi lapangan diperlukan untuk menilai dugaan OPT.", confidencePct: 79, monthlyScores: [67, 60, 51] },
  { id: "sampang-jrengik", regency: "Sampang", district: "Jrengik", latitude: -7.185, longitude: 113.166, exposedAreaHa: 825, climateRisk: "Kekeringan", dominantFactor: "Defisit curah hujan", supportingFactor: "Sawah tadah hujan memiliki paparan lebih tinggi", optVulnerability: "Rendah", optNote: "Belum ada sinyal OPT dominan pada data simulasi.", confidencePct: 78, monthlyScores: [64, 58, 49] },
  { id: "banyuwangi-tegaldlimo", regency: "Banyuwangi", district: "Tegaldlimo", latitude: -8.534, longitude: 114.293, exposedAreaHa: 1100, climateRisk: "Kelebihan air", dominantFactor: "Potensi hujan lokal", supportingFactor: "Drainase sawah perlu dipastikan berfungsi", optVulnerability: "Menengah", optNote: "Periksa penyakit akibat kelembapan bila kondisi lapangan mendukung.", confidencePct: 79, monthlyScores: [62, 59, 54] },
  { id: "madiun-balerejo", regency: "Madiun", district: "Balerejo", latitude: -7.559, longitude: 111.65, exposedAreaHa: 1015, climateRisk: "Kekeringan", dominantFactor: "Pasokan air irigasi", supportingFactor: "Distribusi air antarhamparan tidak merata", optVulnerability: "Menengah", optNote: "Pantau tikus dan wereng melalui pengamatan lapangan.", confidencePct: 77, monthlyScores: [59, 53, 45] },
  { id: "gresik-duduksampeyan", regency: "Gresik", district: "Duduksampeyan", latitude: -7.151, longitude: 112.512, exposedAreaHa: 890, climateRisk: "Kelebihan air", dominantFactor: "Drainase lahan", supportingFactor: "Genangan lokal mungkin bertahan lebih lama", optVulnerability: "Menengah", optNote: "Kerawanan penyakit perlu dikonfirmasi, bukan didiagnosis otomatis.", confidencePct: 76, monthlyScores: [57, 55, 50] },
];

export const districtRiskBases = [...tubanDistricts, ...provincialSamples];

function levelFromScore(score: number): SimulationRiskLevel {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

function recommendationFor(item: DistrictRiskBase, score: number) {
  if (score < 50) return "Lanjutkan pemantauan rutin dan perbarui informasi apabila kondisi lapangan berubah.";
  if (item.climateRisk === "Kelebihan air") return "Verifikasi tinggi serta durasi genangan, fungsi drainase, fase tanaman, dan luas sawah terdampak.";
  return "Verifikasi kondisi sumber air, distribusi irigasi, fase tanaman, dan luas sawah yang mulai mengalami defisit air.";
}

export const districtOutlooks: DistrictOutlook[] = districtRiskBases.flatMap((item) =>
  OUTLOOK_PERIODS.map((period, index) => ({
    ...item,
    period: period.label,
    month: period.month,
    horizon: period.horizon,
    riskScore: item.monthlyScores[index],
    riskLevel: levelFromScore(item.monthlyScores[index]),
    recommendation: recommendationFor(item, item.monthlyScores[index]),
  })),
);

export const currentDistrictOutlooks = districtOutlooks.filter((item) => item.horizon === 1);

export function outlooksForRole(role: Role, currentOnly = false) {
  const rows = currentOnly ? currentDistrictOutlooks : districtOutlooks;
  if (role === "kabkota") return rows.filter((item) => item.regency === "Tuban");
  return rows;
}

export function getDistrictOutlook(id: string, horizon = 1) {
  return districtOutlooks.find((item) => item.id === id && item.horizon === horizon);
}

export function riskDistribution(rows: DistrictOutlook[]) {
  return OUTLOOK_PERIODS.map((period) => {
    const scoped = rows.filter((item) => item.horizon === period.horizon);
    return {
      period: period.label,
      low: scoped.filter((item) => item.riskLevel === "low").length,
      medium: scoped.filter((item) => item.riskLevel === "medium").length,
      high: scoped.filter((item) => item.riskLevel === "high").length,
    };
  });
}

export const simulationDisclosure = "Seluruh angka pada halaman ini merupakan data simulasi untuk demonstrasi MVP, bukan kondisi faktual lapangan.";
