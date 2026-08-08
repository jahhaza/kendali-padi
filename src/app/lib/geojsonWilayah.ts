// Mapping nama wilayah (format CSV, huruf besar semua) ke nama file GeoJSON
// di public/data/geojson/. Pola penamaan file: nama tanpa spasi, kota diberi
// prefix "Kota" (mis. KotaPasuruan.geojson), kabupaten tanpa prefix
// (mis. AcehUtara.geojson / Tulungagung.geojson).

// Wilayah di Jawa Timur yang hanya berstatus kota (tidak ada kabupaten
// dengan nama sama) -> file diawali "Kota".
const kotaOnly = new Set(["SURABAYA", "BATU"]);

// Wilayah yang datanya merepresentasikan kabupaten meski nama kota dengan
// nama sama juga ada (mis. "MOJOKERTO" pada dataset ini = Kabupaten
// Mojokerto, bukan Kota Mojokerto) -> tanpa prefix.
// Tidak perlu daftar eksplisit, itu perilaku default di bawah.

function toFileBase(wilayah: string): string {
  const clean = wilayah.trim().toUpperCase();
  const title = clean
    .split(/\s+/)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join("");
  return kotaOnly.has(clean) ? `Kota${title}` : title;
}

export function geojsonUrlFor(wilayah: string): string {
  return `/data/geojson/${toFileBase(wilayah)}.geojson`;
}
