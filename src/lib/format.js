// src/lib/format.js
// Fungsi pembantu untuk memformat angka ke gaya Indonesia

/**
 * Format angka sebagai Rupiah Indonesia
 * Contoh: 1200000 -> "Rp1.200.000"
 * @param {number} angka
 * @returns {string}
 */
export function formatRupiah(angka) {
  return 'Rp' + Math.round(angka).toLocaleString('id-ID')
}

/**
 * Format desimal gaya Indonesia (koma sebagai pemisah desimal)
 * Contoh: 0.62 dengan 4 desimal -> "0,6200"
 * @param {number} angka
 * @param {number} desimal - jumlah angka di belakang koma (default 4)
 * @returns {string}
 */
export function formatDesimal(angka, desimal = 4) {
  return Number(angka).toLocaleString('id-ID', {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal,
  })
}

/**
 * Format desimal pendek (2 angka di belakang koma)
 * Contoh: 3.1357 -> "3,14"
 * @param {number} angka
 * @returns {string}
 */
export function formatDesimal2(angka) {
  return formatDesimal(angka, 2)
}

/**
 * Format persen dari bobot (0.30 -> "30%", 0.075 -> "7,5%")
 * @param {number} bobot - nilai 0-1
 * @returns {string}
 */
export function formatPersen(bobot) {
  return (bobot * 100).toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }) + '%'
}

/**
 * Format m² dengan angka asli
 * @param {number} angka
 * @returns {string}
 */
export function formatM2(angka) {
  return Number(angka).toLocaleString('id-ID') + ' m²'
}

/**
 * Format kilometer
 * @param {number} angka
 * @returns {string}
 */
export function formatKm(angka) {
  return Number(angka).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' km'
}

/**
 * Parse input angka dari string (mendukung koma desimal & pemisah ribuan titik)
 * Mengembalikan NaN jika input kosong atau tidak valid.
 * Contoh: "1.200.000" -> 1200000, "7,5" -> 7.5, "7.5" -> 7.5
 * @param {string|number} str
 * @returns {number}
 */
export function parseAngkaKetat(str) {
  if (typeof str === 'number') return Number.isFinite(str) ? str : NaN
  const teks = String(str ?? '').trim()
  if (!teks) return NaN

  let bersih = teks.replace(/\s+/g, '')
  if (bersih.includes(',') && bersih.includes('.')) {
    // Format Indonesia lengkap: 1.200,5
    bersih = bersih.replace(/\./g, '').replace(',', '.')
  } else if (bersih.includes(',')) {
    // Koma sebagai pemisah desimal: 7,5
    bersih = bersih.replace(',', '.')
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(bersih)) {
    // Titik sebagai pemisah ribuan: 1.200.000
    bersih = bersih.replace(/\./g, '')
  }

  if (!/^-?\d+(\.\d+)?$/.test(bersih)) return NaN
  const hasil = Number(bersih)
  return Number.isFinite(hasil) ? hasil : NaN
}

/**
 * Parse input angka dari string (mengembalikan 0 jika tidak valid)
 * @param {string|number} str
 * @returns {number}
 */
export function parseAngka(str) {
  const hasil = parseAngkaKetat(str)
  return Number.isNaN(hasil) ? 0 : hasil
}

/**
 * Format nilai sesuai satuan kriteria (dinamis, mendukung objek kriteria maupun kode string)
 * @param {object|string} kriteriaAtauKode - objek kriteria atau kode 'B1'..'B6'
 * @param {number} nilai
 * @returns {string}
 */
export function formatNilaiKriteria(kriteriaAtauKode, nilai) {
  if (nilai === undefined || nilai === null || nilai === '') return '-'

  if (kriteriaAtauKode && typeof kriteriaAtauKode === 'object') {
    const { tipeIsian, satuan } = kriteriaAtauKode
    if (tipeIsian === 'skala') {
      return `Tingkat ${nilai}`
    }
    const sat = String(satuan || '').trim()
    if (sat.toLowerCase().startsWith('rp')) {
      return formatRupiah(nilai)
    }
    if (sat === 'm²') {
      return formatM2(nilai)
    }
    if (sat === 'km') {
      return formatKm(nilai)
    }
    const angkaStr = Number(nilai).toLocaleString('id-ID', { maximumFractionDigits: 4 })
    return sat ? `${angkaStr} ${sat}` : angkaStr
  }

  switch (kriteriaAtauKode) {
    case 'B1': return formatRupiah(nilai)
    case 'B2': return formatM2(nilai)
    case 'B3': return formatKm(nilai)
    case 'B4': return formatM2(nilai)
    case 'B5': return formatM2(nilai)
    case 'B6': return `Tingkat ${nilai}`
    default:   return String(nilai)
  }
}
