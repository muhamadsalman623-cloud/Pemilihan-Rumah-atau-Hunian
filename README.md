# SPK Pemilihan Rumah atau Hunian — Kelompok 3

Aplikasi web Sistem Pendukung Keputusan (SPK) untuk membantu memilih rumah atau hunian terbaik menggunakan metode **SAW**, **WP**, dan **TOPSIS**. Dibangun dengan React, Vite, Tailwind CSS, dan Motion.

## Fitur Utama
- **Multi-Metode SPK (SAW, WP, TOPSIS)**: Pilihan metode tersinkronisasi antara halaman *Perhitungan* dan *Hasil Peringkat*, memengaruhi Beranda, kartu rumah, detail rumah, dan laporan cetak.
- **Kriteria & Bobot Dinamis**: Tambah, ubah, dan hapus kriteria (minimal 5 kriteria, kode baru otomatis `B7`, `B8`, ... tanpa dipakai ulang). Pengaturan bobot persen dengan mode draf, grafik donat langsung, serta tombol bantu **Bagi rata**, **Sesuaikan ke 100%**, dan **Kembalikan bawaan**.
- **Kelola Data Alternatif**: Tambah, ubah, dan hapus rumah (minimal 4 alternatif) dengan validasi otomatis (Cost > 0, Benefit ≥ 0, skala bulat 1–5, mendukung desimal koma) serta unggah foto eksterior/interior.
- **Stepper Perhitungan Interaktif**: Langkah demi langkah sesuai metode terpilih (SAW 4 langkah, WP 5 langkah, TOPSIS 7 langkah) lengkap dengan tombol *Sebelumnya*, *Selanjutnya*, *Putar Otomatis*, contoh data nyata, dan kotak *"Artinya apa?"*.
- **Laporan Lengkap Cetak PDF**: Format A4 selalu terang, mencakup identitas, metode terpilih, daftar alternatif, kriteria & bobot, tabel skala, matriks keputusan, tabel antara, rincian rumus `V` tiap rumah, grafik, peringkat, dan kesimpulan.
- **Penyimpanan & Migrasi Otomatis**: Data kriteria, alternatif, dan metode disimpan di `localStorage` kunci `spk-rumah-v3` dengan migrasi otomatis dari `spk-rumah-v2`.
- **Media & Desain Editorial**: Registri terpusat di `src/data/media.js` dengan urutan cadangan `video -> foto -> placeholder/gradasi`, mendukung `prefers-reduced-motion` dan mode gelap.

## Perintah Pengembangan
```bash
npm install      # Pasang dependensi
npm run dev      # Jalankan server pengembangan
npm test         # Jalankan unit test (Vitest)
npm run lint     # Periksa kode dengan Oxlint
npm run build    # Bangun bundel produksi ke dist/
```

## Struktur Media (`public/`)
- Video: `public/videos/hero.mp4`, `a1-kontrakan.mp4`, `a2-minimalis.mp4`, `a3-kayu.mp4`, `a4-subsidi.mp4`, `a5-komplek.mp4`, `footer.mp4`
- Foto: `public/images/a1-kontrakan-1.jpg`, `a1-kontrakan-2.jpg`, ..., `footer.jpg`

File media yang belum tersedia akan otomatis digantikan oleh cadangan foto atau ilustrasi SVG tanpa error.
