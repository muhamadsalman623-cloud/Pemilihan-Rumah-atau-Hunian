// src/lib/wp.js
// Fungsi murni metode WP (Weighted Product) dengan kriteria dinamis

import { KRITERIA_BAWAAN } from '../data/kriteria.js'
import { hitungMatriksKeputusan, hitungPeringkat } from './saw.js'

/**
 * Hitung pangkat bobot tiap kriteria (+w untuk Benefit, -w untuk Cost)
 * @param {Array} kriteria
 * @returns {Array<{kode, nama, jenis, bobot, pangkat}>}
 */
export function hitungBobotPangkat(kriteria = KRITERIA_BAWAAN) {
  return kriteria.map((k) => {
    const w = Number(k.bobot)
    return {
      kode: k.kode,
      nama: k.nama,
      jenis: k.jenis,
      bobot: w,
      pangkat: k.jenis === 'cost' ? -w : w,
    }
  })
}

/**
 * Hitung vektor S untuk tiap alternatif: S_i = Π x_{ij}^{pangkat_j}
 * Jika ada nilai Benefit = 0 (atau Cost <= 0), S_i menjadi 0.
 * @param {number[][]} matriksX
 * @param {Array} kriteria
 * @returns {{ S: number[], pangkat: number[], indeksNol: number[], faktor: number[][] }}
 */
export function hitungVektorS(matriksX, kriteria = KRITERIA_BAWAAN) {
  const bobotPangkat = hitungBobotPangkat(kriteria)
  const pangkat = bobotPangkat.map((b) => b.pangkat)
  const indeksNol = []

  const faktor = matriksX.map((baris, i) => {
    let adaNol = false
    const faktorBaris = baris.map((x, j) => {
      const k = kriteria[j]
      if (x === 0 || (k.jenis === 'cost' && x <= 0) || x < 0) {
        adaNol = true
        return 0
      }
      return Math.pow(x, pangkat[j])
    })
    if (adaNol) indeksNol.push(i)
    return faktorBaris
  })

  const S = faktor.map((faktorBaris, i) => {
    if (indeksNol.includes(i)) return 0
    return faktorBaris.reduce((prod, val) => prod * val, 1)
  })

  return { S, pangkat, bobotPangkat, indeksNol, faktor }
}

/**
 * Hitung vektor V: V_i = S_i / ΣS (0 jika ΣS = 0)
 * @param {number[]} S
 * @returns {{ V: number[], totalS: number }}
 */
export function hitungVektorV(S) {
  const totalS = S.reduce((sum, s) => sum + s, 0)
  const V = totalS === 0 ? S.map(() => 0) : S.map((s) => s / totalS)
  return { V, totalS }
}

/**
 * Fungsi utama: hitung semua hasil WP sekaligus
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @returns {object|null}
 */
export function hitungWP(alternatif, kriteria = KRITERIA_BAWAAN) {
  if (!alternatif || alternatif.length < 2 || !kriteria || kriteria.length < 1) {
    return null
  }

  const X = hitungMatriksKeputusan(alternatif, kriteria)
  const { S, pangkat, bobotPangkat, indeksNol, faktor } = hitungVektorS(X, kriteria)
  const { V, totalS } = hitungVektorV(S)
  const peringkat = hitungPeringkat(V)

  const vMaks = Math.max(...V)
  const ratingBintang = vMaks > 0 ? V.map((v) => (v / vMaks) * 5) : V.map(() => 0)

  const rumahBenefitNol = indeksNol.map((idx) => ({
    kode: alternatif[idx].kode,
    nama: alternatif[idx].nama,
    kriteriaNol: kriteria
      .filter((k, j) => X[idx][j] === 0)
      .map((k) => `${k.kode} (${k.nama})`),
  }))

  const detail = alternatif.map((a, i) => ({
    ...a,
    faktorWP: faktor[i],
    s: S[i],
    v: V[i],
    peringkat: peringkat[i],
    ratingBintang: ratingBintang[i],
  }))

  const detailUrut = [...detail].sort((a, b) => a.peringkat - b.peringkat)

  return {
    metode: 'WP',
    X,
    pangkat,
    bobotPangkat,
    faktor,
    S,
    totalS,
    V,
    vMaks,
    peringkat,
    ratingBintang,
    ratingRelatifJuara: true,
    adaBenefitNol: rumahBenefitNol.length > 0,
    rumahBenefitNol,
    detail,
    detailUrut,
  }
}
