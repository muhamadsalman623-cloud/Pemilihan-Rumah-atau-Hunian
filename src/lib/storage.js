// src/lib/storage.js
// Wrapper localStorage dengan try/catch
// Kunci: spk-rumah-v2 (data lama dengan kunci lain tidak terbaca)

import { DATA_CONTOH } from '../data/alternatif.js'

const STORAGE_KEY = 'spk-rumah-v2'

/**
 * Ambil data alternatif dari localStorage
 * Jika tidak ada, kembalikan data contoh
 * @returns {Array}
 */
export function getAlternatif() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return JSON.parse(JSON.stringify(DATA_CONTOH))  // salinan data contoh
    return JSON.parse(raw)
  } catch {
    // Jika localStorage tidak tersedia atau data rusak, kembalikan data contoh
    return JSON.parse(JSON.stringify(DATA_CONTOH))
  }
}

/**
 * Simpan data alternatif ke localStorage
 * @param {Array} alternatif
 * @returns {{ sukses: boolean, pesan: string }}
 */
export function setAlternatif(alternatif) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alternatif))
    return { sukses: true, pesan: 'Data berhasil disimpan.' }
  } catch (err) {
    // Biasanya QuotaExceededError saat penyimpanan penuh
    if (err.name === 'QuotaExceededError' || err.code === 22) {
      return { sukses: false, pesan: 'Penyimpanan browser penuh. Hapus foto atau data lain terlebih dahulu.' }
    }
    return { sukses: false, pesan: 'Gagal menyimpan data: ' + err.message }
  }
}

/**
 * Kembalikan data contoh (hapus data di localStorage)
 * @returns {Array} data contoh
 */
export function resetAlternatif() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Abaikan error saat menghapus
  }
  return JSON.parse(JSON.stringify(DATA_CONTOH))
}

/**
 * Periksa apakah data saat ini sama dengan data contoh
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
 * Buat kode baru otomatis (A6, A7, ...)
 * Tidak memakai ulang kode yang pernah ada
 * @param {Array} alternatif
 * @returns {string}
 */
export function buatKodeBaru(alternatif) {
  const angkaAda = alternatif
    .map((a) => parseInt(a.kode.replace('A', ''), 10))
    .filter((n) => !isNaN(n))
  const maks = angkaAda.length > 0 ? Math.max(...angkaAda) : 0
  return 'A' + (maks + 1)
}
