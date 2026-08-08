// Titik koordinat pusat kabupaten/kota di Jawa Timur (perkiraan pusat kota/kabupaten)
// Dipakai untuk menempatkan marker pada peta risiko berbasis geolokasi.
export const regencyCoords: Record<string, [number, number]> = {
  BANGKALAN: [-7.0339, 112.7477],
  BANYUWANGI: [-8.2192, 114.3691],
  BATU: [-7.8706, 112.5239],
  BLITAR: [-8.0954, 112.1609],
  BOJONEGORO: [-7.15, 111.8817],
  BONDOWOSO: [-7.9143, 113.8215],
  GRESIK: [-7.156, 112.654],
  JEMBER: [-8.1725, 113.7002],
  JOMBANG: [-7.546, 112.2338],
  KEDIRI: [-7.848, 112.0178],
  LAMONGAN: [-7.1187, 112.4169],
  LUMAJANG: [-8.1354, 113.2242],
  MADIUN: [-7.6298, 111.5239],
  MAGETAN: [-7.6541, 111.3305],
  MALANG: [-8.1, 112.63],
  MOJOKERTO: [-7.4664, 112.4339],
  NGANJUK: [-7.6053, 111.9042],
  NGAWI: [-7.4056, 111.4464],
  PACITAN: [-8.1932, 111.1],
  PAMEKASAN: [-7.1564, 113.4762],
  PASURUAN: [-7.6453, 112.9075],
  PONOROGO: [-7.8681, 111.4638],
  PROBOLINGGO: [-7.7543, 113.2159],
  SAMPANG: [-7.1897, 113.2503],
  SIDOARJO: [-7.4478, 112.7183],
  SITUBONDO: [-7.7069, 114.0083],
  SUMENEP: [-7.0167, 113.8703],
  SURABAYA: [-7.2575, 112.7521],
  TRENGGALEK: [-8.0503, 111.7099],
  TUBAN: [-6.8973, 112.0464],
  TULUNGAGUNG: [-8.0654, 111.9019],
};

export function getCoord(wilayah: string): [number, number] {
  const key = (wilayah || "").trim().toUpperCase();
  return regencyCoords[key] ?? [-7.5, 112.5];
}
