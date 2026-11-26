// src/data/kriteria.js
// Daftar 6 kriteria SPK - DIKUNCI, jangan diubah tanpa persetujuan dosen

export const KRITERIA = [
  {
    kode: 'B1',
    nama: 'Biaya Hunian',
    keterangan: 'Biaya sewa atau cicilan per bulan',
    satuan: 'Rp/bulan',
    jenis: 'cost',    // cost = semakin kecil semakin baik
    bobot: 0.30,      // 30%
  },
  {
    kode: 'B2',
    nama: 'Luas Bangunan',
    keterangan: 'Luas lantai bangunan rumah',
    satuan: 'm²',
    jenis: 'benefit', // benefit = semakin besar semakin baik
    bobot: 0.20,      // 20%
  },
  {
    kode: 'B3',
    nama: 'Jarak ke Kampus/Kerja',
    keterangan: 'Jarak dari rumah ke kampus atau tempat kerja',
    satuan: 'km',
    jenis: 'cost',    // cost = semakin dekat semakin baik
    bobot: 0.20,      // 20%
  },
  {
    kode: 'B4',
    nama: 'Luas Parkir',
    keterangan: 'Luas area parkir kendaraan (isi 0 jika tidak ada)',
    satuan: 'm²',
    jenis: 'benefit',
    bobot: 0.075,     // 7,5%
  },
  {
    kode: 'B5',
    nama: 'Luas Lahan',
    keterangan: 'Luas seluruh tanah tempat rumah berdiri',
    satuan: 'm²',
    jenis: 'benefit',
    bobot: 0.075,     // 7,5%
  },
  {
    kode: 'B6',
    nama: 'Keamanan',
    keterangan: 'Tingkat keamanan lingkungan (skala 1-5)',
    satuan: 'skala 1-5',
    jenis: 'benefit',
    bobot: 0.15,      // 15%
  },
]

// Total bobot harus 100% = 1.0
// 0.30 + 0.20 + 0.20 + 0.075 + 0.075 + 0.15 = 1.0
