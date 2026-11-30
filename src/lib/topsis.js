// src/lib/topsis.js
// Fungsi murni metode TOPSIS dengan kriteria dinamis

import { KRITERIA_BAWAAN } from '../data/kriteria.js'
import { hitungMatriksKeputusan, hitungPeringkat } from './saw.js'

/**
 * Normalisasi matriks X menjadi matriks R (TOPSIS):
 * r_ij = x_ij / √(Σ_i x_ij²) (0 jika penyebut 0)
 * @param {number[][]} matriksX
 * @param {Array} kriteria
 * @returns {{ R: number[][], pembagi: number[] }}
 */
export function normalisasiTopsis(matriksX, kriteria = KRITERIA_BAWAAN) {
  const pembagi = kriteria.map((_, j) => {
    const jumlahKuadrat = matriksX.reduce((sum, baris) => sum + baris[j] * baris[j], 0)
    return Math.sqrt(jumlahKuadrat)
  })

  const R = matriksX.map((baris) =>
    kriteria.map((_, j) => (pembagi[j] === 0 ? 0 : baris[j] / pembagi[j]))
  )

  return { R, pembagi }
}

/**
 * Matriks keputusan ternormalisasi terbobot Y: y_ij = w_j * r_ij
 * @param {number[][]} matriksR
 * @param {Array} kriteria
 * @returns {number[][]}
 */
export function hitungMatriksBerbobot(matriksR, kriteria = KRITERIA_BAWAAN) {
  return matriksR.map((baris) =>
    kriteria.map((k, j) => Number(k.bobot) * baris[j])
  )
}

/**
 * Tentukan solusi ideal positif (A+) dan negatif (A-)
 * - Benefit: A+ = max, A- = min
 * - Cost:    A+ = min, A- = max
 * @param {number[][]} matriksY
 * @param {Array} kriteria
 * @returns {{ idealPositif: number[], idealNegatif: number[] }}
 */
export function hitungSolusiIdeal(matriksY, kriteria = KRITERIA_BAWAAN) {
  const idealPositif = []
  const idealNegatif = []

  kriteria.forEach((k, j) => {
    const kolom = matriksY.map((baris) => baris[j])
    const maks = Math.max(...kolom)
    const min = Math.min(...kolom)

    if (k.jenis === 'benefit') {
      idealPositif.push(maks)
      idealNegatif.push(min)
    } else {
      idealPositif.push(min)
      idealNegatif.push(maks)
    }
  })

  return { idealPositif, idealNegatif }
}

/**
 * Hitung jarak tiap alternatif terhadap solusi ideal positif (D+) dan negatif (D-)
 * @param {number[][]} matriksY
 * @param {number[]} idealPositif
 * @param {number[]} idealNegatif
 * @returns {{ dPositif: number[], dNegatif: number[] }}
 */
export function hitungJarakIdeal(matriksY, idealPositif, idealNegatif) {
  const dPositif = matriksY.map((baris) => {
    const sumSq = baris.reduce((sum, y, j) => sum + Math.pow(y - idealPositif[j], 2), 0)
    return Math.sqrt(sumSq)
  })

  const dNegatif = matriksY.map((baris) => {
    const sumSq = baris.reduce((sum, y, j) => sum + Math.pow(y - idealNegatif[j], 2), 0)
    return Math.sqrt(sumSq)
  })

  return { dPositif, dNegatif }
}

/**
 * Hitung nilai preferensi V_i = D- / (D- + D+) (0 jika penyebut 0)
 * @param {number[]} dPositif
 * @param {number[]} dNegatif
 * @returns {number[]}
 */
export function hitungPreferensiTopsis(dPositif, dNegatif) {
  return dNegatif.map((dm, i) => {
    const penyebut = dm + dPositif[i]
    return penyebut === 0 ? 0 : dm / penyebut
  })
}

/**
 * Fungsi utama: hitung semua hasil TOPSIS sekaligus
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @returns {object|null}
 */
export function hitungTOPSIS(alternatif, kriteria = KRITERIA_BAWAAN) {
  if (!alternatif || alternatif.length < 2 || !kriteria || kriteria.length < 1) {
    return null
  }

  const X = hitungMatriksKeputusan(alternatif, kriteria)
  const { R, pembagi } = normalisasiTopsis(X, kriteria)
  const Y = hitungMatriksBerbobot(R, kriteria)
  const { idealPositif, idealNegatif } = hitungSolusiIdeal(Y, kriteria)
  const { dPositif, dNegatif } = hitungJarakIdeal(Y, idealPositif, idealNegatif)
  const V = hitungPreferensiTopsis(dPositif, dNegatif)
  const peringkat = hitungPeringkat(V)
  const ratingBintang = V.map((v) => v * 5)

  const detail = alternatif.map((a, i) => ({
    ...a,
    r: R[i],
    y: Y[i],
    dPositif: dPositif[i],
    dNegatif: dNegatif[i],
    v: V[i],
    peringkat: peringkat[i],
    ratingBintang: ratingBintang[i],
  }))

  const detailUrut = [...detail].sort((a, b) => a.peringkat - b.peringkat)

  return {
    metode: 'TOPSIS',
    X,
    pembagi,
    R,
    Y,
    idealPositif,
    idealNegatif,
    dPositif,
    dNegatif,
    V,
    peringkat,
    ratingBintang,
    ratingRelatifJuara: false,
    detail,
    detailUrut,
  }
}
