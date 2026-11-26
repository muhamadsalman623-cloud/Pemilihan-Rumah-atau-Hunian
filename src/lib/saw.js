// src/lib/saw.js
// Fungsi murni metode SAW (Simple Additive Weighting)
// Semua fungsi tidak memiliki efek samping (pure functions)

import { KRITERIA } from '../data/kriteria.js'

/**
 * Bangun matriks keputusan X dari daftar alternatif
 * Kolom: [b1, b2, b3, b4, b5, b6]
 * @param {Array} alternatif - daftar rumah
 * @returns {number[][]} matriks X
 */
export function hitungMatriksKeputusan(alternatif) {
  return alternatif.map((a) => [a.b1, a.b2, a.b3, a.b4, a.b5, a.b6])
}

/**
 * Normalisasi matriks X menjadi matriks R
 * - Benefit (B2, B4, B5, B6): r = nilai / max kolom (jika max=0 maka r=0)
 * - Cost   (B1, B3):          r = min kolom / nilai
 * @param {number[][]} matriksX
 * @returns {number[][]} matriks R
 */
export function normalisasi(matriksX) {
  const jumlahKriteria = KRITERIA.length  // 6

  return matriksX.map((baris, _i) => {
    return KRITERIA.map((k, j) => {
      const kolom = matriksX.map((b) => b[j])
      const nilaiSel = baris[j]

      if (k.jenis === 'benefit') {
        // Benefit: dibagi nilai terbesar
        const maks = Math.max(...kolom)
        return maks === 0 ? 0 : nilaiSel / maks
      } else {
        // Cost: nilai terkecil dibagi nilai sel
        const min = Math.min(...kolom)
        return nilaiSel === 0 ? 0 : min / nilaiSel
      }
    })
  })
}

/**
 * Hitung nilai akhir V untuk tiap alternatif
 * V = jumlah (bobot[j] * r[i][j])
 * @param {number[][]} matriksR - hasil normalisasi
 * @returns {number[]} array V per alternatif (presisi penuh)
 */
export function hitungNilaiAkhir(matriksR) {
  return matriksR.map((baris) => {
    // Jumlahkan bobot * r untuk tiap kriteria
    return KRITERIA.reduce((total, k, j) => total + k.bobot * baris[j], 0)
  })
}

/**
 * Hitung peringkat berdasarkan V
 * Nilai sama (dibulatkan 6 desimal) mendapat peringkat yang sama
 * @param {number[]} nilaiV
 * @returns {number[]} array peringkat per alternatif
 */
export function hitungPeringkat(nilaiV) {
  // Buat salinan terurut dari besar ke kecil (6 desimal)
  const diurutkan = [...nilaiV]
    .map((v, i) => ({ v: Math.round(v * 1e6) / 1e6, i }))
    .sort((a, b) => b.v - a.v)

  const peringkat = new Array(nilaiV.length)
  let rankSaat = 1

  diurutkan.forEach((item, idx) => {
    if (idx > 0 && item.v < diurutkan[idx - 1].v) {
      rankSaat = idx + 1  // peringkat berikutnya jika nilai berbeda
    }
    peringkat[item.i] = rankSaat
  })

  return peringkat
}

/**
 * Fungsi utama: hitung semua hasil SAW sekaligus
 * @param {Array} alternatif - daftar rumah dari storage
 * @returns {{ X, R, V, peringkat, ratingBintang, detail }} semua hasil perhitungan
 */
export function hitungSemua(alternatif) {
  if (!alternatif || alternatif.length < 2) {
    return null  // perlu minimal 2 alternatif
  }

  // Langkah 1: Matriks keputusan
  const X = hitungMatriksKeputusan(alternatif)

  // Langkah 2: Normalisasi
  const R = normalisasi(X)

  // Langkah 3: Nilai akhir
  const V = hitungNilaiAkhir(R)

  // Langkah 4: Peringkat
  const peringkat = hitungPeringkat(V)

  // Rating bintang = V × 5, tampilkan 2 desimal (hanya tampilan)
  const ratingBintang = V.map((v) => v * 5)

  // Detail per alternatif (berguna untuk tampilan detail)
  const detail = alternatif.map((a, i) => ({
    ...a,
    r: R[i],                      // array nilai r per kriteria
    v: V[i],                      // nilai akhir V
    peringkat: peringkat[i],      // peringkat
    ratingBintang: ratingBintang[i], // V × 5
    // Komponen bobot × r per kriteria
    komponenV: KRITERIA.map((k, j) => ({
      kode: k.kode,
      nama: k.nama,
      bobot: k.bobot,
      r: R[i][j],
      kontribusi: k.bobot * R[i][j],
    })),
  }))

  // Urutkan detail berdasarkan peringkat
  const detailUrut = [...detail].sort((a, b) => a.peringkat - b.peringkat)

  return { X, R, V, peringkat, ratingBintang, detail, detailUrut }
}

/**
 * Ambil nilai min/max per kolom dari matriks X (untuk tampilan normalisasi)
 * @param {number[][]} matriksX
 * @returns {Array<{min, max}>} per kolom
 */
export function getMinMax(matriksX) {
  return KRITERIA.map((k, j) => {
    const kolom = matriksX.map((b) => b[j])
    return {
      kode: k.kode,
      jenis: k.jenis,
      min: Math.min(...kolom),
      max: Math.max(...kolom),
    }
  })
}
