// src/lib/spk.test.js
// Unit test metode SAW, WP, TOPSIS, dan kriteria ke-7 dinamis

import { describe, it, expect } from 'vitest'
import { DATA_CONTOH } from '../data/alternatif.js'
import { KRITERIA_BAWAAN, validasiDaftarKriteria } from '../data/kriteria.js'
import { hitungSPK, hitungKelebihanKekuranganSAW } from './spk.js'
import { hitungWP } from './wp.js'
import { hitungTOPSIS } from './topsis.js'
import { cekDataKosong } from './storage.js'

describe('Angka Uji Bagian 5 (Data Contoh, 6 Kriteria, Bobot Bawaan)', () => {
  it('SAW: V dan urutan peringkat A5 > A1 > A3 > A2 > A4', () => {
    const hasil = hitungSPK('SAW', DATA_CONTOH, KRITERIA_BAWAAN)
    expect(hasil).not.toBeNull()

    // V A1..A5: 0.6200, 0.5287, 0.6008, 0.5238, 0.6271
    expect(hasil.V[0]).toBeCloseTo(0.6200, 4)
    expect(hasil.V[1]).toBeCloseTo(0.5287, 4)
    expect(hasil.V[2]).toBeCloseTo(0.6008, 4)
    expect(hasil.V[3]).toBeCloseTo(0.5238, 4)
    expect(hasil.V[4]).toBeCloseTo(0.6271, 4)

    expect(hasil.detailUrut.map((d) => d.kode)).toEqual(['A5', 'A1', 'A3', 'A2', 'A4'])
    expect(hasil.ratingRelatifJuara).toBe(false)
    expect(hasil.ratingBintang[4]).toBeCloseTo(hasil.V[4] * 5, 6)
  })

  it('WP: V dan urutan peringkat A1 > A5 > A2 > A3 > A4', () => {
    const hasil = hitungSPK('WP', DATA_CONTOH, KRITERIA_BAWAAN)
    expect(hasil).not.toBeNull()

    // V A1..A5: 0.2168, 0.1997, 0.1958, 0.1846, 0.2031
    expect(hasil.V[0]).toBeCloseTo(0.2168, 4)
    expect(hasil.V[1]).toBeCloseTo(0.1997, 4)
    expect(hasil.V[2]).toBeCloseTo(0.1958, 4)
    expect(hasil.V[3]).toBeCloseTo(0.1846, 4)
    expect(hasil.V[4]).toBeCloseTo(0.2031, 4)

    expect(hasil.detailUrut.map((d) => d.kode)).toEqual(['A1', 'A5', 'A2', 'A3', 'A4'])
    expect(hasil.ratingRelatifJuara).toBe(true)
    // Juara A1 mendapat 5 bintang penuh (relatif terhadap juara)
    expect(hasil.ratingBintang[0]).toBeCloseTo(5, 6)
    expect(hasil.adaBenefitNol).toBe(false)
  })

  it('TOPSIS: V dan urutan peringkat A1 > A3 > A4 > A2 > A5', () => {
    const hasil = hitungSPK('TOPSIS', DATA_CONTOH, KRITERIA_BAWAAN)
    expect(hasil).not.toBeNull()

    // V A1..A5: 0.6049, 0.4717, 0.5533, 0.5169, 0.4227
    expect(hasil.V[0]).toBeCloseTo(0.6049, 4)
    expect(hasil.V[1]).toBeCloseTo(0.4717, 4)
    expect(hasil.V[2]).toBeCloseTo(0.5533, 4)
    expect(hasil.V[3]).toBeCloseTo(0.5169, 4)
    expect(hasil.V[4]).toBeCloseTo(0.4227, 4)

    expect(hasil.detailUrut.map((d) => d.kode)).toEqual(['A1', 'A3', 'A4', 'A2', 'A5'])
    expect(hasil.ratingRelatifJuara).toBe(false)
    expect(hasil.ratingBintang[0]).toBeCloseTo(hasil.V[0] * 5, 6)
  })
})

describe('Kasus Khusus WP, TOPSIS, dan Kelebihan/Kekurangan', () => {
  it('WP: nilai Benefit 0 membuat S rumah itu = 0 dan memunculkan peringatan', () => {
    const dataDenganNol = DATA_CONTOH.map((a, idx) =>
      idx === 0 ? { ...a, b4: 0 } : a
    )
    const hasil = hitungWP(dataDenganNol, KRITERIA_BAWAAN)
    expect(hasil.S[0]).toBe(0)
    expect(hasil.V[0]).toBe(0)
    expect(hasil.adaBenefitNol).toBe(true)
    expect(hasil.rumahBenefitNol[0].kode).toBe('A1')
  })

  it('WP: jika semua S = 0 maka semua V = 0', () => {
    const semuaNol = DATA_CONTOH.map((a) => ({ ...a, b4: 0 }))
    const hasil = hitungWP(semuaNol, KRITERIA_BAWAAN)
    expect(hasil.totalS).toBe(0)
    expect(hasil.V).toEqual([0, 0, 0, 0, 0])
  })

  it('TOPSIS: penyebut 0 menghasilkan r = 0 dan V = 0 tanpa NaN', () => {
    const kolomNol = DATA_CONTOH.map((a) => ({ ...a, b4: 0 }))
    const hasil = hitungTOPSIS(kolomNol, KRITERIA_BAWAAN)
    expect(hasil.R.every((baris) => baris[3] === 0)).toBe(true)
    expect(hasil.V.every((v) => Number.isFinite(v))).toBe(true)
  })

  it('Kelebihan (>= 0,80) dan kekurangan (<= 0,40) selalu memakai r SAW', () => {
    const { kelebihan, kekurangan } = hitungKelebihanKekuranganSAW(DATA_CONTOH, KRITERIA_BAWAAN, 'A1')
    expect(kelebihan.some((k) => k.kode === 'B3')).toBe(true) // r = 1.0
    expect(kekurangan.some((k) => k.kode === 'B4')).toBe(true) // r = 0.2
    expect(kekurangan.some((k) => k.kode === 'B6')).toBe(true) // r = 0.2
  })
})

describe('Kriteria Dinamis (Tambah Kriteria ke-7)', () => {
  const kriteria7 = [
    ...KRITERIA_BAWAAN.map((k) => ({ ...k, bobot: k.bobot * 0.9 })),
    {
      kode: 'B7',
      nama: 'Kenyamanan',
      keterangan: 'Tingkat kenyamanan lingkungan',
      satuan: 'skala 1-5',
      jenis: 'benefit',
      bobot: 0.1,
      tipeIsian: 'skala',
    },
  ]

  it('validasi menerima 7 kriteria dengan total bobot 100%', () => {
    const cek = validasiDaftarKriteria(kriteria7)
    expect(cek.valid).toBe(true)
  })

  it('mendeteksi data kosong sebelum B7 diisi pada semua rumah', () => {
    const kosong = cekDataKosong(DATA_CONTOH, kriteria7)
    expect(kosong).toHaveLength(5)
    expect(kosong[0].kriteriaKosong[0].kode).toBe('B7')
  })

  it('menghitung benar untuk SAW, WP, TOPSIS setelah B7 diisi semua rumah', () => {
    const dataLengkap = DATA_CONTOH.map((a, idx) => ({ ...a, b7: idx + 1 }))
    expect(cekDataKosong(dataLengkap, kriteria7)).toHaveLength(0)

    const saw = hitungSPK('SAW', dataLengkap, kriteria7)
    const wp = hitungSPK('WP', dataLengkap, kriteria7)
    const topsis = hitungSPK('TOPSIS', dataLengkap, kriteria7)

    expect(saw.R[0]).toHaveLength(7)
    expect(wp.V.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 6)
    expect(topsis.V).toHaveLength(5)
    expect(topsis.V.every((v) => v >= 0 && v <= 1)).toBe(true)
  })
})
