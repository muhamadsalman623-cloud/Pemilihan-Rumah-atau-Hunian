// src/lib/saw.js
// Fungsi murni metode SAW (Simple Additive Weighting) dengan kriteria dinamis

import { KRITERIA_BAWAAN, getNilaiAlternatif } from '../data/kriteria.js'

/**
 * Bangun matriks keputusan X dari daftar alternatif dan daftar kriteria
 * @param {Array} alternatif - daftar rumah
 * @param {Array} kriteria - daftar kriteria aktif
 * @returns {number[][]} matriks X
 */
export function hitungMatriksKeputusan(alternatif, kriteria = KRITERIA_BAWAAN) {
  return alternatif.map((a) =>
    kriteria.map((k) => {
      const val = getNilaiAlternatif(a, k.kode)
      return val === undefined ? 0 : val
    })
  )
}

/**
 * Normalisasi matriks X menjadi matriks R (SAW)
 * - Benefit: r = x / max (jika max = 0 maka r = 0)
 * - Cost:    r = min / x (jika x = 0 maka r = 0)
 * @param {number[][]} matriksX
 * @param {Array} kriteria
 * @returns {number[][]} matriks R
 */
export function normalisasi(matriksX, kriteria = KRITERIA_BAWAAN) {
  const minMax = getMinMax(matriksX, kriteria)

  return matriksX.map((baris) =>
    kriteria.map((k, j) => {
      const nilaiSel = baris[j]
      const { min, max } = minMax[j]

      if (k.jenis === 'benefit') {
        return max === 0 ? 0 : nilaiSel / max
      }
      return nilaiSel === 0 ? 0 : min / nilaiSel
    })
  )
}

/**
 * Hitung nilai akhir V untuk tiap alternatif
 * V = Σ(w × r)
 * @param {number[][]} matriksR - hasil normalisasi
 * @param {Array} kriteria
 * @returns {number[]} array V per alternatif (presisi penuh)
 */
export function hitungNilaiAkhir(matriksR, kriteria = KRITERIA_BAWAAN) {
  return matriksR.map((baris) =>
    kriteria.reduce((total, k, j) => total + Number(k.bobot) * baris[j], 0)
  )
}

/**
 * Hitung peringkat berdasarkan V terbesar
 * Nilai sama (dibulatkan 6 desimal) mendapat peringkat yang sama
 * @param {number[]} nilaiV
 * @returns {number[]} array peringkat per alternatif
 */
export function hitungPeringkat(nilaiV) {
  const diurutkan = [...nilaiV]
    .map((v, i) => ({ v: Math.round(v * 1e6) / 1e6, i }))
    .sort((a, b) => b.v - a.v)

  const peringkat = new Array(nilaiV.length)
  let rankSaat = 1

  diurutkan.forEach((item, idx) => {
    if (idx > 0 && item.v < diurutkan[idx - 1].v) {
      rankSaat = idx + 1
    }
    peringkat[item.i] = rankSaat
  })

  return peringkat
}

/**
 * Fungsi utama: hitung semua hasil SAW sekaligus
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @returns {object|null}
 */
export function hitungSemua(alternatif, kriteria = KRITERIA_BAWAAN) {
  if (!alternatif || alternatif.length < 2 || !kriteria || kriteria.length < 1) {
    return null
  }

  const X = hitungMatriksKeputusan(alternatif, kriteria)
  const R = normalisasi(X, kriteria)
  const V = hitungNilaiAkhir(R, kriteria)
  const peringkat = hitungPeringkat(V)
  const ratingBintang = V.map((v) => v * 5)

  const detail = alternatif.map((a, i) => ({
    ...a,
    r: R[i],
    v: V[i],
    peringkat: peringkat[i],
    ratingBintang: ratingBintang[i],
    komponenV: kriteria.map((k, j) => ({
      kode: k.kode,
      nama: k.nama,
      bobot: Number(k.bobot),
      r: R[i][j],
      kontribusi: Number(k.bobot) * R[i][j],
    })),
  }))

  const detailUrut = [...detail].sort((a, b) => a.peringkat - b.peringkat)

  return {
    metode: 'SAW',
    X,
    R,
    V,
    peringkat,
    ratingBintang,
    ratingRelatifJuara: false,
    detail,
    detailUrut,
  }
}

/**
 * Ambil nilai min/max per kolom dari matriks X
 * @param {number[][]} matriksX
 * @param {Array} kriteria
 * @returns {Array<{kode, jenis, min, max}>}
 */
export function getMinMax(matriksX, kriteria = KRITERIA_BAWAAN) {
  return kriteria.map((k, j) => {
    const kolom = matriksX.map((b) => b[j])
    return {
      kode: k.kode,
      jenis: k.jenis,
      min: Math.min(...kolom),
      max: Math.max(...kolom),
    }
  })
}
