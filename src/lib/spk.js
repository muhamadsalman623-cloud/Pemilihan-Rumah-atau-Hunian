// src/lib/spk.js
// Dispatcher terpusat untuk metode SPK (SAW, WP, TOPSIS) dan analisis kelebihan/kekurangan

import { KRITERIA_BAWAAN } from '../data/kriteria.js'
import { hitungSemua as hitungSAW } from './saw.js'
import { hitungWP } from './wp.js'
import { hitungTOPSIS } from './topsis.js'

export const METODE_SPK = {
  SAW: {
    kode: 'SAW',
    nama: 'SAW',
    namaLengkap: 'Simple Additive Weighting (SAW)',
    ringkasan: 'Menjumlahkan perkalian bobot dengan nilai yang dinormalisasi terhadap nilai terbaik.',
  },
  WP: {
    kode: 'WP',
    nama: 'WP',
    namaLengkap: 'Weighted Product (WP)',
    ringkasan: 'Mengalikan nilai setiap kriteria yang dipangkatkan dengan bobotnya (+ untuk Benefit, - untuk Cost).',
  },
  TOPSIS: {
    kode: 'TOPSIS',
    nama: 'TOPSIS',
    namaLengkap: 'TOPSIS (Technique for Order of Preference by Similarity to Ideal Solution)',
    ringkasan: 'Mengukur jarak terdekat ke solusi ideal positif dan jarak terjauh dari solusi ideal negatif.',
  },
}

/**
 * Ambil informasi deskriptif metode SPK
 * @param {string} metode
 */
export function getInfoMetode(metode) {
  return METODE_SPK[metode] || METODE_SPK.SAW
}

/**
 * Hitung hasil SPK sesuai metode yang dipilih
 * @param {'SAW'|'WP'|'TOPSIS'} metode
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @returns {object|null}
 */
export function hitungSPK(metode, alternatif, kriteria = KRITERIA_BAWAAN) {
  switch (metode) {
    case 'WP':
      return hitungWP(alternatif, kriteria)
    case 'TOPSIS':
      return hitungTOPSIS(alternatif, kriteria)
    case 'SAW':
    default:
      return hitungSAW(alternatif, kriteria)
  }
}

/**
 * Hitung kelebihan (r >= 0,80) dan kekurangan (r <= 0,40) suatu rumah
 * SELALU menggunakan r normalisasi SAW sesuai spesifikasi.
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @param {string} kodeRumah
 * @returns {{ kelebihan: Array, kekurangan: Array }}
 */
export function hitungKelebihanKekuranganSAW(alternatif, kriteria = KRITERIA_BAWAAN, kodeRumah) {
  const hasilSAW = hitungSAW(alternatif, kriteria)
  if (!hasilSAW) return { kelebihan: [], kekurangan: [] }

  const item = hasilSAW.detail.find((d) => d.kode === kodeRumah)
  if (!item) return { kelebihan: [], kekurangan: [] }

  const kelebihan = []
  const kekurangan = []

  kriteria.forEach((k, j) => {
    const r = item.r[j]
    const entri = { ...k, r, nilai: item[k.kode.toLowerCase()] }
    if (r >= 0.8) kelebihan.push(entri)
    else if (r <= 0.4) kekurangan.push(entri)
  })

  return { kelebihan, kekurangan }
}
