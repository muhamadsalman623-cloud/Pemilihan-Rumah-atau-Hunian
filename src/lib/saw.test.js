// src/lib/saw.test.js
// Unit test metode SAW menggunakan Vitest
// Validasi: hasil HARUS cocok dengan tabel di dokumen PBL bagian 8

import { describe, it, expect } from 'vitest'
import { DATA_CONTOH } from '../data/alternatif.js'
import {
  hitungMatriksKeputusan,
  normalisasi,
  hitungNilaiAkhir,
  hitungPeringkat,
  hitungSemua,
} from './saw.js'

// Toleransi pembulatan (6 desimal)
const TOLERANSI = 1e-6

describe('Matriks Keputusan', () => {
  it('membangun matriks X dengan benar untuk data contoh', () => {
    const X = hitungMatriksKeputusan(DATA_CONTOH)
    expect(X).toHaveLength(5)
    // A1: [1200000, 36, 2, 3, 40, 1]
    expect(X[0]).toEqual([1200000, 36, 2, 3, 40, 1])
    // A5: [3500000, 60, 8, 15, 100, 5]
    expect(X[4]).toEqual([3500000, 60, 8, 15, 100, 5])
  })
})

describe('Normalisasi', () => {
  const X = hitungMatriksKeputusan(DATA_CONTOH)
  const R = normalisasi(X)

  // Urutan di DATA_CONTOH: A1=0, A2=1, A3=2, A4=3, A5=4

  it('A5 r1 (B1 Cost) = 0,2571', () => {
    // min(B1)=900000, A5 B1=3500000 → 900000/3500000 ≈ 0.257143
    expect(R[4][0]).toBeCloseTo(0.257143, 5)
  })

  it('A1 r2 (B2 Benefit) = 0,6000', () => {
    // max(B2)=60, A1 B2=36 → 36/60 = 0.6
    expect(R[0][1]).toBeCloseTo(0.6, 5)
  })

  it('A1 r3 (B3 Cost) = 1,0000', () => {
    // min(B3)=2, A1 B3=2 → 2/2 = 1.0
    expect(R[0][2]).toBeCloseTo(1.0, 5)
  })

  it('A3 r1 (B1 Cost) = 1,0000', () => {
    // min(B1)=900000, A3 B1=900000 → 1.0
    expect(R[2][0]).toBeCloseTo(1.0, 5)
  })

  it('A5 r4 (B4 Benefit) = 1,0000', () => {
    // max(B4)=15, A5 B4=15 → 1.0
    expect(R[4][3]).toBeCloseTo(1.0, 5)
  })

  it('A1 r4 (B4 Benefit) = 0,2000', () => {
    // max(B4)=15, A1 B4=3 → 3/15 = 0.2
    expect(R[0][3]).toBeCloseTo(0.2, 5)
  })

  it('Jika semua B4=0 maka r=0 (tidak error)', () => {
    const dataTest = DATA_CONTOH.map((a) => ({ ...a, b4: 0 }))
    const Xtest = hitungMatriksKeputusan(dataTest)
    const Rtest = normalisasi(Xtest)
    // Semua r B4 harus 0
    Rtest.forEach((baris) => expect(baris[3]).toBe(0))
  })
})

describe('Nilai Akhir V', () => {
  const X = hitungMatriksKeputusan(DATA_CONTOH)
  const R = normalisasi(X)
  const V = hitungNilaiAkhir(R)

  it('A5 V = 0,6271', () => {
    expect(V[4]).toBeCloseTo(0.627143, 5)
  })

  it('A1 V = 0,6200', () => {
    expect(V[0]).toBeCloseTo(0.62, 5)
  })

  it('A3 V = 0,6008', () => {
    expect(V[2]).toBeCloseTo(0.600800, 4)
  })

  it('A2 V = 0,5287', () => {
    expect(V[1]).toBeCloseTo(0.5287, 4)
  })

  it('A4 V = 0,5238', () => {
    expect(V[3]).toBeCloseTo(0.5238, 4)
  })
})

describe('Peringkat', () => {
  const X = hitungMatriksKeputusan(DATA_CONTOH)
  const R = normalisasi(X)
  const V = hitungNilaiAkhir(R)
  const rank = hitungPeringkat(V)

  it('A5 peringkat 1', () => expect(rank[4]).toBe(1))
  it('A1 peringkat 2', () => expect(rank[0]).toBe(2))
  it('A3 peringkat 3', () => expect(rank[2]).toBe(3))
  it('A2 peringkat 4', () => expect(rank[1]).toBe(4))
  it('A4 peringkat 5', () => expect(rank[3]).toBe(5))

  it('nilai sama mendapat peringkat sama', () => {
    const vSama = [0.5, 0.7, 0.5]
    const rSama = hitungPeringkat(vSama)
    expect(rSama[0]).toBe(rSama[2])  // keduanya peringkat 2
    expect(rSama[1]).toBe(1)
  })
})

describe('hitungSemua', () => {
  it('mengembalikan null jika kurang dari 2 alternatif', () => {
    expect(hitungSemua([])).toBeNull()
    expect(hitungSemua([DATA_CONTOH[0]])).toBeNull()
  })

  it('mengembalikan hasil lengkap untuk data contoh', () => {
    const hasil = hitungSemua(DATA_CONTOH)
    expect(hasil).not.toBeNull()
    expect(hasil.detail).toHaveLength(5)
    expect(hasil.detailUrut[0].kode).toBe('A5')  // juara
  })
})
