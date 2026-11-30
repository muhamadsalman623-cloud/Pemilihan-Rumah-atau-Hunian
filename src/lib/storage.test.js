// src/lib/storage.test.js
// Unit test penyimpanan spk-rumah-v3, migrasi spk-rumah-v2, dan validasi batas minimum

import { describe, it, expect, beforeEach } from 'vitest'
import { DATA_CONTOH } from '../data/alternatif.js'
import { KRITERIA_BAWAAN } from '../data/kriteria.js'
import {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  getState,
  getAlternatif,
  setAlternatif,
  getKriteria,
  setKriteria,
  getMetode,
  setMetode,
  buatKodeBaru,
  buatKodeKriteria,
  bolehHapusAlternatif,
  bolehHapusKriteria,
  validasiNilaiKriteria,
} from './storage.js'

describe('Penyimpanan spk-rumah-v3 & Migrasi spk-rumah-v2', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('memigrasikan data lama dari spk-rumah-v2 ke spk-rumah-v3 secara otomatis', () => {
    const dataLama = [
      ...DATA_CONTOH,
      {
        kode: 'A6',
        nama: 'Rumah Kost Eksklusif',
        keterangan: 'Kost mahasiswa',
        b1: 1500000,
        b2: 24,
        b3: 1,
        b4: 4,
        b5: 30,
        b6: 4,
      },
    ]
    localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(dataLama))

    const state = getState()
    expect(state.alternatif).toHaveLength(6)
    expect(state.alternatif[5].kode).toBe('A6')
    expect(state.kriteria).toHaveLength(6)
    expect(state.metode).toBe('SAW')
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('menyimpan dan memuat metode SPK terpilih', () => {
    expect(getMetode()).toBe('SAW')
    expect(setMetode('TOPSIS').sukses).toBe(true)
    expect(getMetode()).toBe('TOPSIS')
    expect(setMetode('TIDAK_ADA').sukses).toBe(false)
  })
})

describe('Aturan Validasi Batas Minimum & Bobot', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('menolak bobot total bukan 100%', () => {
    const bobotSalah = KRITERIA_BAWAAN.map((k, i) =>
      i === 0 ? { ...k, bobot: 0.5 } : k
    )
    const res = setKriteria(bobotSalah)
    expect(res.sukses).toBe(false)
    expect(getKriteria()).toHaveLength(6)
  })

  it('menolak kriteria kurang dari 5', () => {
    const kurang5 = KRITERIA_BAWAAN.slice(0, 4).map((k) => ({ ...k, bobot: 0.25 }))
    const res = setKriteria(kurang5)
    expect(res.sukses).toBe(false)
    expect(bolehHapusKriteria(KRITERIA_BAWAAN.slice(0, 5))).toBe(false)
    expect(bolehHapusKriteria(KRITERIA_BAWAAN)).toBe(true)
  })

  it('menolak rumah kurang dari 4', () => {
    const kurang4 = DATA_CONTOH.slice(0, 3)
    const res = setAlternatif(kurang4)
    expect(res.sukses).toBe(false)
    expect(bolehHapusAlternatif(DATA_CONTOH.slice(0, 4))).toBe(false)
    expect(bolehHapusAlternatif(DATA_CONTOH)).toBe(true)
  })

  it('kode kriteria baru tidak dipakai ulang setelah penghapusan', () => {
    const denganB7 = [
      ...KRITERIA_BAWAAN.map((k) => ({ ...k, bobot: k.bobot * 0.9 })),
      {
        kode: 'B7',
        nama: 'Akses Transportasi',
        keterangan: 'Dekat halte',
        satuan: 'skala 1-5',
        jenis: 'benefit',
        bobot: 0.1,
        tipeIsian: 'skala',
      },
    ]
    expect(setKriteria(denganB7).sukses).toBe(true)
    // Hapus B7, kembali ke 6 kriteria
    expect(setKriteria(KRITERIA_BAWAAN).sukses).toBe(true)
    // Kode baru berikutnya harus B8, bukan B7
    expect(buatKodeKriteria(getKriteria())).toBe('B8')
  })

  it('kode alternatif baru tidak dipakai ulang setelah penghapusan', () => {
    const denganA6 = [
      ...DATA_CONTOH,
      { ...DATA_CONTOH[0], kode: 'A6', nama: 'Rumah Baru' },
    ]
    expect(setAlternatif(denganA6).sukses).toBe(true)
    expect(setAlternatif(DATA_CONTOH).sukses).toBe(true)
    expect(buatKodeBaru(getAlternatif())).toBe('A7')
  })

  it('validasi isian: Cost > 0, Benefit >= 0, skala bulat 1-5, desimal pakai koma', () => {
    const cost = KRITERIA_BAWAAN[0]
    const benefit = KRITERIA_BAWAAN[3]
    const skala = KRITERIA_BAWAAN[5]

    expect(validasiNilaiKriteria(cost, '0').valid).toBe(false)
    expect(validasiNilaiKriteria(cost, '1200000').valid).toBe(true)
    expect(validasiNilaiKriteria(benefit, '0').valid).toBe(true)
    expect(validasiNilaiKriteria(benefit, '7,5').nilai).toBeCloseTo(7.5, 6)
    expect(validasiNilaiKriteria(skala, '3,5').valid).toBe(false)
    expect(validasiNilaiKriteria(skala, '6').valid).toBe(false)
    expect(validasiNilaiKriteria(skala, '4').valid).toBe(true)
  })
})
