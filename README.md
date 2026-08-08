# Kendali Padi

KENDALI PADI adalah sistem pendukung keputusan berbasis data yang membantu Dinas Pertanian memprioritaskan risiko produksi padi hingga tingkat kecamatan, kemudian mengoordinasikan verifikasi dan tindak lanjut lapangan melalui PPL secara terukur dan terpantau.

Versi MVP menggunakan data simulasi tingkat kecamatan untuk mendemonstrasikan alur lengkap tanpa mengklaim kondisi faktual lapangan.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

## Struktur data MVP

Outlook simulasi Agustus–Oktober 2026 berada di `src/app/data/riskSimulation.ts`.
Dataset tersebut menjadi satu sumber konsisten untuk ringkasan Provinsi, outlook Kabupaten
Tuban, peringkat kecamatan, confidence, luas paparan, faktor dominan, kerawanan OPT, dan
kasus tindak lanjut.

## Struktur folder

```
src/
  app/
    components/   # halaman & komponen UI (Dashboard, RisikoWilayah/RiskMap, dst.)
    lib/           # hook data (useCsv), util risiko, koordinat wilayah
    App.tsx        # routing antar layar + state peran pengguna
  styles/          # tema warna & tailwind
public/
    data/            # data simulasi outlook dan workflow MVP
  logo-kendali-padi.png
```

## Arsitektur workflow tindak lanjut

Halaman **Pantau & Aksi** menjalankan workflow lintas peran sesuai diagram sistem:

1. Provinsi mengirim permintaan tindak lanjut dari daftar prioritas.
2. Kab/Kota meminta verifikasi lapangan.
3. Koordinator BPP menugaskan PPL.
4. PPL mengirim lokasi, luas terdampak, OPT, catatan, dan foto bukti.
5. Kab/Kota mengembalikan laporan, menutup kasus, atau menetapkan intervensi.
6. PPL/PIC mengirim progres; Kab/Kota menyelesaikan, melanjutkan lokal, atau mengeskalasi.
7. Provinsi memperbarui rencana kasus yang dieskalasi.

Data awal workflow berasal dari skenario simulasi terintegrasi. Selama aplikasi berjalan
tanpa layanan server, perubahan workflow disimpan pada penyimpanan lokal browser agar
progres tetap tersedia setelah halaman dimuat ulang. Tombol **Reset data demo** mengembalikan
seluruh kasus ke skenario awal.

Kontrak akses data berada pada `src/app/lib/workflowRepository.ts` melalui interface
`WorkflowRepository`. Integrasi layanan server dapat dilakukan dengan menyediakan
implementasi repository berbasis HTTP untuk `listCases()`, `transition()`, dan
`reloadFromSource()` tanpa mengubah komponen UI maupun aturan transisi status.

## Lisensi

Kode sumber Kendali Padi tersedia berdasarkan [MIT License](LICENSE).

Lisensi tersebut hanya mencakup kode sumber yang dimiliki proyek. Dependency,
font, peta, dataset, GeoJSON, logo, dan materi pihak ketiga tetap mengikuti
lisensi atau ketentuan sumber masing-masing. Rinciannya tersedia pada
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
