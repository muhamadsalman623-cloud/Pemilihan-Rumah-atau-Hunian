// src/lib/storage.js
// Wrapper localStorage dengan try/catch
// Kunci baru: spk-rumah-v3 (migrasi otomatis dari spk-rumah-v2)

import { DATA_CONTOH } from '../data/alternatif.js'
import {
  KRITERIA_BAWAAN,
  buatKodeKriteriaBaru,
  getNilaiAlternatif,
  validasiDaftarKriteria,
} from '../data/kriteria.js'
import { parseAngkaKetat } from './format.js'

export const STORAGE_KEY = 'spk-rumah-v3'
export const LEGACY_STORAGE_KEY = 'spk-rumah-v2'
export const METODE_VALID = ['SAW', 'WP', 'TOPSIS']

function klon(obj) {
  return JSON.parse(JSON.stringify(obj))
}

function hitungMaksNomorKode(daftar, prefix) {
  const regex = new RegExp(`^${prefix}`, 'i')
  const nums = (daftar || [])
    .map((item) => parseInt(String(item?.kode || '').replace(regex, ''), 10))
    .filter((n) => !Number.isNaN(n))
  return nums.length > 0 ? Math.max(...nums) : 0
}

function buatStateBawaan() {
  return {
    alternatif: klon(DATA_CONTOH),
    kriteria: klon(KRITERIA_BAWAAN),
    metode: 'SAW',
    nextKodeAlternatif: hitungMaksNomorKode(DATA_CONTOH, 'A') + 1,
    nextKodeKriteria: hitungMaksNomorKode(KRITERIA_BAWAAN, 'B') + 1,
  }
}

function normalisasiState(rawState) {
  const bawaan = buatStateBawaan()
  if (!rawState || typeof rawState !== 'object') return bawaan

  const alternatif = Array.isArray(rawState.alternatif) && rawState.alternatif.length > 0
    ? rawState.alternatif
    : bawaan.alternatif

  const kriteria = Array.isArray(rawState.kriteria) && rawState.kriteria.length >= 5
    ? rawState.kriteria
    : bawaan.kriteria

  const metode = METODE_VALID.includes(rawState.metode) ? rawState.metode : 'SAW'

  const maksA = hitungMaksNomorKode(alternatif, 'A') + 1
  const maksB = hitungMaksNomorKode(kriteria, 'B') + 1

  return {
    alternatif,
    kriteria,
    metode,
    nextKodeAlternatif: Math.max(Number(rawState.nextKodeAlternatif) || 0, maksA),
    nextKodeKriteria: Math.max(Number(rawState.nextKodeKriteria) || 0, maksB),
  }
}

function simpanStateInternal(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return { sukses: true, pesan: 'Data berhasil disimpan.' }
  } catch (err) {
    if (err?.name === 'QuotaExceededError' || err?.code === 22) {
      return {
        sukses: false,
        pesan: 'Penyimpanan browser penuh. Hapus foto atau data lain terlebih dahulu.',
      }
    }
    return { sukses: false, pesan: 'Gagal menyimpan data: ' + (err?.message || 'Error') }
  }
}

/**
 * Ambil seluruh state dari spk-rumah-v3.
 * Jika belum ada, migrasikan otomatis dari spk-rumah-v2 (jika ada).
 * @returns {{ alternatif: Array, kriteria: Array, metode: string, nextKodeAlternatif: number, nextKodeKriteria: number }}
 */
export function getState() {
  try {
    const rawV3 = localStorage.getItem(STORAGE_KEY)
    if (rawV3) {
      const parsed = JSON.parse(rawV3)
      return normalisasiState(parsed)
    }

    // Migrasi otomatis dari spk-rumah-v2 agar data lama pengguna tidak hilang
    const rawV2 = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2)
      if (Array.isArray(parsedV2) && parsedV2.length > 0) {
        const migrated = normalisasiState({
          alternatif: parsedV2,
          kriteria: klon(KRITERIA_BAWAAN),
          metode: 'SAW',
          nextKodeAlternatif: hitungMaksNomorKode(parsedV2, 'A') + 1,
          nextKodeKriteria: 7,
        })
        simpanStateInternal(migrated)
        return migrated
      }
    }
  } catch {
    // Abaikan error parse atau localStorage tidak tersedia
  }
  return buatStateBawaan()
}

/**
 * Ambil daftar alternatif dari spk-rumah-v3
 * @returns {Array}
 */
export function getAlternatif() {
  return getState().alternatif
}

/**
 * Simpan daftar alternatif ke spk-rumah-v3 (menolak jika < 4 rumah)
 * @param {Array} alternatif
 * @returns {{ sukses: boolean, pesan: string }}
 */
export function setAlternatif(alternatif) {
  if (!Array.isArray(alternatif) || alternatif.length < 4) {
    return { sukses: false, pesan: 'Minimal harus ada 4 alternatif rumah.' }
  }
  const state = getState()
  const maksA = hitungMaksNomorKode(alternatif, 'A') + 1
  const nextState = {
    ...state,
    alternatif,
    nextKodeAlternatif: Math.max(state.nextKodeAlternatif, maksA),
  }
  return simpanStateInternal(nextState)
}

/**
 * Ambil daftar kriteria dari spk-rumah-v3
 * @returns {Array}
 */
export function getKriteria() {
  return getState().kriteria
}

/**
 * Simpan daftar kriteria ke spk-rumah-v3 (validasi min 5, bobot > 0, total 100%)
 * @param {Array} kriteria
 * @returns {{ sukses: boolean, pesan: string }}
 */
export function setKriteria(kriteria) {
  const cek = validasiDaftarKriteria(kriteria)
  if (!cek.valid) {
    return { sukses: false, pesan: cek.pesan }
  }
  const state = getState()
  const maksB = hitungMaksNomorKode(kriteria, 'B') + 1
  const nextState = {
    ...state,
    kriteria,
    nextKodeKriteria: Math.max(state.nextKodeKriteria, maksB),
  }
  return simpanStateInternal(nextState)
}

/**
 * Ambil metode SPK terpilih ('SAW' | 'WP' | 'TOPSIS')
 * @returns {string}
 */
export function getMetode() {
  return getState().metode
}

/**
 * Simpan metode SPK terpilih ke spk-rumah-v3
 * @param {'SAW'|'WP'|'TOPSIS'} metode
 * @returns {{ sukses: boolean, pesan: string }}
 */
export function setMetode(metode) {
  if (!METODE_VALID.includes(metode)) {
    return { sukses: false, pesan: 'Metode SPK tidak dikenal.' }
  }
  const state = getState()
  return simpanStateInternal({ ...state, metode })
}

/**
 * Kembalikan alternatif ke data contoh (mempertahankan kriteria & metode)
 * @returns {Array}
 */
export function resetAlternatif() {
  const state = getState()
  const alternatifBawaan = klon(DATA_CONTOH)
  simpanStateInternal({
    ...state,
    alternatif: alternatifBawaan,
    nextKodeAlternatif: Math.max(state.nextKodeAlternatif, 6),
  })
  return alternatifBawaan
}

/**
 * Kembalikan kriteria ke 6 kriteria bawaan
 * @returns {Array}
 */
export function resetKriteria() {
  const state = getState()
  const kriteriaBawaan = klon(KRITERIA_BAWAAN)
  simpanStateInternal({
    ...state,
    kriteria: kriteriaBawaan,
    nextKodeKriteria: Math.max(state.nextKodeKriteria, 7),
  })
  return kriteriaBawaan
}

/**
 * Periksa apakah daftar alternatif saat ini sama dengan data contoh
 * @param {Array} alternatif
 * @returns {boolean}
 */
export function adalahDataContoh(alternatif) {
  try {
    return JSON.stringify(alternatif) === JSON.stringify(DATA_CONTOH)
  } catch {
    return false
  }
}

/**
 * Buat kode alternatif baru otomatis (A6, A7, ...) tanpa memakai ulang kode yang pernah ada
 * @param {Array} alternatif
 * @returns {string}
 */
export function buatKodeBaru(alternatif = []) {
  const state = getState()
  const maksList = hitungMaksNomorKode(alternatif, 'A')
  const nomor = Math.max(maksList + 1, state.nextKodeAlternatif || 6)
  return `A${nomor}`
}

/**
 * Buat kode kriteria baru otomatis (B7, B8, ...) tanpa memakai ulang kode yang pernah ada
 * @param {Array} kriteria
 * @returns {string}
 */
export function buatKodeKriteria(kriteria = []) {
  const state = getState()
  return buatKodeKriteriaBaru(kriteria, state.nextKodeKriteria || 7)
}

export function bolehHapusAlternatif(alternatif = []) {
  return Array.isArray(alternatif) && alternatif.length > 4
}

export function bolehHapusKriteria(kriteria = []) {
  return Array.isArray(kriteria) && kriteria.length > 5
}

/**
 * Validasi satu nilai input kriteria sesuai aturan:
 * - Cost harus > 0
 * - Benefit angka harus >= 0
 * - Skala berupa bilangan bulat 1-5
 * - Desimal boleh memakai koma
 * @param {object} kriteriaItem
 * @param {string|number} rawValue
 * @returns {{ valid: boolean, nilai: number, pesan: string }}
 */
export function validasiNilaiKriteria(kriteriaItem, rawValue) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return { valid: false, nilai: NaN, pesan: `${kriteriaItem.nama} wajib diisi.` }
  }

  const nilai = parseAngkaKetat(rawValue)
  if (Number.isNaN(nilai)) {
    return { valid: false, nilai: NaN, pesan: `${kriteriaItem.nama} harus berupa angka.` }
  }

  if (kriteriaItem.tipeIsian === 'skala') {
    if (!Number.isInteger(nilai) || nilai < 1 || nilai > 5) {
      return {
        valid: false,
        nilai,
        pesan: `${kriteriaItem.nama} harus berupa bilangan bulat 1 sampai 5.`,
      }
    }
    return { valid: true, nilai, pesan: '' }
  }

  if (kriteriaItem.jenis === 'cost') {
    if (nilai <= 0) {
      return {
        valid: false,
        nilai,
        pesan: `${kriteriaItem.nama} (Cost) harus lebih dari 0.`,
      }
    }
    return { valid: true, nilai, pesan: '' }
  }

  if (nilai < 0) {
    return {
      valid: false,
      nilai,
      pesan: `${kriteriaItem.nama} (Benefit) minimal 0.`,
    }
  }

  return { valid: true, nilai, pesan: '' }
}

/**
 * Periksa apakah ada alternatif yang belum memiliki nilai untuk salah satu kriteria aktif.
 * Jika tidak kosong, peringkat tidak boleh dihitung.
 * @param {Array} alternatif
 * @param {Array} kriteria
 * @returns {Array<{ kode: string, nama: string, kriteriaKosong: Array }>}
 */
export function cekDataKosong(alternatif = [], kriteria = []) {
  const hasil = []
  for (const a of alternatif) {
    const kosong = []
    for (const k of kriteria) {
      const val = getNilaiAlternatif(a, k.kode)
      if (val === undefined) {
        kosong.push({ kode: k.kode, nama: k.nama })
      }
    }
    if (kosong.length > 0) {
      hasil.push({
        kode: a.kode,
        nama: a.nama,
        kriteriaKosong: kosong,
      })
    }
  }
  return hasil
}
