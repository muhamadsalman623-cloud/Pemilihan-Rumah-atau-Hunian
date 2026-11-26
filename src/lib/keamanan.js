// src/lib/keamanan.js
// Tabel skala keamanan 1-5 (sumber tunggal untuk seluruh aplikasi)
// Skala bersifat BERTINGKAT: setiap tingkat mencakup semua sarana di bawahnya

export const SKALA_KEAMANAN = [
  {
    tingkat: 1,
    label: 'Dasar',
    sarana: ['Satpam'],
    bintang: 1,
  },
  {
    tingkat: 2,
    label: 'Cukup',
    sarana: ['Satpam', 'CCTV'],
    bintang: 2,
  },
  {
    tingkat: 3,
    label: 'Baik',
    sarana: ['Satpam', 'CCTV', 'Pagar pengaman'],
    bintang: 3,
  },
  {
    tingkat: 4,
    label: 'Sangat Baik',
    sarana: ['Satpam', 'CCTV', 'Pagar pengaman', 'Portal akses masuk'],
    bintang: 4,
  },
  {
    tingkat: 5,
    label: 'Lengkap',
    sarana: ['Satpam', 'CCTV', 'Pagar pengaman', 'Portal akses masuk', 'Pos keamanan'],
    bintang: 5,
  },
]

// Daftar SEMUA sarana (untuk menampilkan ✓/✗)
export const SEMUA_SARANA = [
  'Satpam',
  'CCTV',
  'Pagar pengaman',
  'Portal akses masuk',
  'Pos keamanan',
]

/**
 * Ambil data skala keamanan berdasarkan tingkat (1-5)
 * @param {number} tingkat
 * @returns {object} data skala keamanan
 */
export function getKeamanan(tingkat) {
  return SKALA_KEAMANAN.find((k) => k.tingkat === tingkat) || SKALA_KEAMANAN[0]
}

/**
 * Buat kalimat deskripsi keamanan untuk tampilan stepper
 * @param {string} namaRumah
 * @param {number} tingkat
 * @returns {string}
 */
export function kalimatKeamanan(namaRumah, tingkat) {
  const data = getKeamanan(tingkat)
  const sarana = data.sarana.join(', ')
  return `Keamanan ${namaRumah} berada di tingkat ${tingkat} (${data.label}) karena memiliki ${sarana}.`
}
