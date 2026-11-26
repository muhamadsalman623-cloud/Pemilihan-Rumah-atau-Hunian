// src/lib/format.js
// Fungsi pembantu untuk memformat angka ke gaya Indonesia

/**
 * Format angka sebagai Rupiah Indonesia
 * Contoh: 1200000 → "Rp1.200.000"
 * @param {number} angka
 * @returns {string}
 */
export function formatRupiah(angka) {
  return 'Rp' + Math.round(angka).toLocaleString('id-ID')
}

/**
 * Format desimal gaya Indonesia (koma sebagai pemisah desimal)
 * Contoh: 0.62 dengan 4 desimal → "0,6200"
 * @param {number} angka
 * @param {number} desimal - jumlah angka di belakang koma (default 4)
 * @returns {string}
 */
export function formatDesimal(angka, desimal = 4) {
  return angka.toLocaleString('id-ID', {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  })
}

/**
 * Format desimal pendek (2 angka di belakang koma)
 * Contoh: 3.1357 → "3,14"
 * @param {number} angka
 * @returns {string}
 */
export function formatDesimal2(angka) {
  return formatDesimal(angka, 2)
}

/**
 * Format persen dari bobot (0.30 → "30%")
 * @param {number} bobot - nilai 0-1
 * @returns {string}
 */
export function formatPersen(bobot) {
  return (bobot * 100).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }) + '%'
}

/**
 * Format m² dengan angka asli
 * Contoh: 36 → "36 m²"
 * @param {number} angka
 * @returns {string}
 */
export function formatM2(angka) {
  return angka.toLocaleString('id-ID') + ' m²'
}

/**
 * Format kilometer
 * Contoh: 2.5 → "2,5 km"
 * @param {number} angka
 * @returns {string}
 */
export function formatKm(angka) {
  return angka.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' km'
}

/**
 * Parse input angka dari string (mendukung koma sebagai desimal)
 * Contoh: "1.200.000" → 1200000, "0,75" → 0.75
 * @param {string} str
 * @returns {number}
 */
export function parseAngka(str) {
  if (typeof str === 'number') return str
  // Hapus titik pemisah ribuan, ganti koma desimal ke titik
  const bersih = String(str).replace(/\./g, '').replace(',', '.')
  return parseFloat(bersih) || 0
}

/**
 * Format nilai sesuai satuan kriteria
 * @param {string} kodeKriteria - 'B1'..'B6'
 * @param {number} nilai
 * @returns {string}
 */
export function formatNilaiKriteria(kodeKriteria, nilai) {
  switch (kodeKriteria) {
    case 'B1': return formatRupiah(nilai)
    case 'B2': return formatM2(nilai)
    case 'B3': return formatKm(nilai)
    case 'B4': return formatM2(nilai)
    case 'B5': return formatM2(nilai)
    case 'B6': return `Tingkat ${nilai}`
    default:   return String(nilai)
  }
}
