// src/data/kriteria.js
// Daftar kriteria bawaan SPK dan helper kriteria dinamis
// Catatan: B6 Keamanan selalu memakai skala bertingkat dari src/lib/keamanan.js

import { SKALA_KEAMANAN } from '../lib/keamanan.js'

export const SKALA_KEAMANAN_LABEL = SKALA_KEAMANAN.map((s) => ({
  tingkat: s.tingkat,
  label: s.label,
  deskripsi: s.sarana.join(', '),
}))

export const KRITERIA_BAWAAN = [
  {
    kode: 'B1',
    nama: 'Biaya Hunian',
    keterangan: 'Biaya sewa atau cicilan per bulan',
    satuan: 'Rp/bulan',
    jenis: 'cost',
    bobot: 0.30,
    tipeIsian: 'angka',
  },
  {
    kode: 'B2',
    nama: 'Luas Bangunan',
    keterangan: 'Luas lantai bangunan rumah',
    satuan: 'm²',
    jenis: 'benefit',
    bobot: 0.20,
    tipeIsian: 'angka',
  },
  {
    kode: 'B3',
    nama: 'Jarak ke Kampus/Kerja',
    keterangan: 'Jarak dari rumah ke kampus atau tempat kerja',
    satuan: 'km',
    jenis: 'cost',
    bobot: 0.20,
    tipeIsian: 'angka',
  },
  {
    kode: 'B4',
    nama: 'Luas Parkir',
    keterangan: 'Luas area parkir kendaraan (isi 0 jika tidak ada)',
    satuan: 'm²',
    jenis: 'benefit',
    bobot: 0.075,
    tipeIsian: 'angka',
  },
  {
    kode: 'B5',
    nama: 'Luas Lahan',
    keterangan: 'Luas seluruh tanah tempat rumah berdiri',
    satuan: 'm²',
    jenis: 'benefit',
    bobot: 0.075,
    tipeIsian: 'angka',
  },
  {
    kode: 'B6',
    nama: 'Keamanan',
    keterangan: 'Tingkat keamanan lingkungan (skala 1-5)',
    satuan: 'skala 1-5',
    jenis: 'benefit',
    bobot: 0.15,
    tipeIsian: 'skala',
    skalaLabel: SKALA_KEAMANAN_LABEL,
  },
]

// Alias kompatibilitas untuk komponen yang belum dimigrasikan
export const KRITERIA = KRITERIA_BAWAAN

/**
 * Ambil kunci properti pada objek alternatif untuk suatu kode kriteria (mis. 'B1' -> 'b1')
 * @param {string} kode
 * @returns {string}
 */
export function fieldKeyKriteria(kode) {
  return String(kode || '').trim().toLowerCase()
}

/**
 * Ambil nilai kriteria dari objek alternatif (mendukung huruf kecil/besar)
 * @param {object} itemAlternatif
 * @param {string} kode
 * @returns {number|undefined}
 */
export function getNilaiAlternatif(itemAlternatif, kode) {
  if (!itemAlternatif || !kode) return undefined
  const key = fieldKeyKriteria(kode)
  const val = itemAlternatif[key] !== undefined ? itemAlternatif[key] : itemAlternatif[kode]
  if (val === undefined || val === null || val === '') return undefined
  const num = Number(val)
  return Number.isFinite(num) ? num : undefined
}

/**
 * Buat kode kriteria baru otomatis (B7, B8, ...) tanpa memakai ulang kode yang pernah ada
 * @param {Array} kriteria
 * @param {number} minNomorBerikutnya
 * @returns {string}
 */
export function buatKodeKriteriaBaru(kriteria = [], minNomorBerikutnya = 7) {
  const angkaAda = kriteria
    .map((k) => parseInt(String(k.kode || '').replace(/^B/i, ''), 10))
    .filter((n) => !Number.isNaN(n))
  const maks = angkaAda.length > 0 ? Math.max(...angkaAda) : 0
  const nomor = Math.max(maks + 1, minNomorBerikutnya)
  return `B${nomor}`
}

/**
 * Validasi daftar kriteria & bobot (minimal 5 kriteria, tiap bobot > 0, total 100% toleransi 0,001%)
 * @param {Array} kriteria
 * @returns {{ valid: boolean, pesan: string, totalPersen: number }}
 */
export function validasiDaftarKriteria(kriteria) {
  if (!Array.isArray(kriteria) || kriteria.length < 5) {
    return {
      valid: false,
      pesan: 'Jumlah kriteria minimal 5.',
      totalPersen: Array.isArray(kriteria)
        ? kriteria.reduce((s, k) => s + (Number(k.bobot) || 0) * 100, 0)
        : 0,
    }
  }

  for (const k of kriteria) {
    if (!k.nama || !String(k.nama).trim()) {
      return {
        valid: false,
        pesan: `Nama kriteria ${k.kode || ''} wajib diisi.`,
        totalPersen: kriteria.reduce((s, item) => s + (Number(item.bobot) || 0) * 100, 0),
      }
    }
    const b = Number(k.bobot)
    if (!Number.isFinite(b) || b <= 0) {
      return {
        valid: false,
        pesan: `Bobot ${k.kode} (${k.nama}) harus lebih dari 0%.`,
        totalPersen: kriteria.reduce((s, item) => s + (Number(item.bobot) || 0) * 100, 0),
      }
    }
  }

  const totalPersen = kriteria.reduce((s, k) => s + Number(k.bobot) * 100, 0)
  if (Math.abs(totalPersen - 100) > 0.001) {
    return {
      valid: false,
      pesan: `Total bobot harus tepat 100% (saat ini ${totalPersen.toLocaleString('id-ID', { maximumFractionDigits: 3 })}%).`,
      totalPersen,
    }
  }

  return { valid: true, pesan: 'Kriteria dan bobot valid.', totalPersen }
}
