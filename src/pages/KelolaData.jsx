// src/pages/KelolaData.jsx
// Halaman Kelola Data: tambah, ubah, hapus rumah, isian kriteria dinamis, upload foto

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, Pencil, Trash2, RotateCcw, Upload, AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useData } from '../App.jsx'
import { fieldKeyKriteria, getNilaiAlternatif } from '../data/kriteria.js'
import { SKALA_KEAMANAN } from '../lib/keamanan.js'
import {
  buatKodeBaru,
  adalahDataContoh,
  resetAlternatif,
  bolehHapusAlternatif,
  validasiNilaiKriteria,
} from '../lib/storage.js'
import { formatDesimal, formatDesimal2, formatNilaiKriteria } from '../lib/format.js'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import BannerDataKosong from '../components/BannerDataKosong.jsx'

// ─── Kompres foto ke JPEG maks 900px ─────────────────────────────────────────
function kompresGambar(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const maks = 900
      let { width, height } = img
      if (width > maks) {
        height = Math.round((height * maks) / width)
        width = maks
      } else if (height > maks) {
        width = Math.round((width * maks) / height)
        height = maks
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal membaca gambar')) }
    img.src = url
  })
}

function buatFormAwal(kriteria, rumahEdit) {
  const nilai = {}
  kriteria.forEach((k) => {
    const key = fieldKeyKriteria(k.kode)
    const v = rumahEdit ? getNilaiAlternatif(rumahEdit, k.kode) : undefined
    nilai[key] = v !== undefined ? String(v).replace('.', ',') : ''
  })
  return {
    nama: rumahEdit?.nama || '',
    keterangan: rumahEdit?.keterangan || '',
    foto1: rumahEdit?.foto1 || '',
    foto2: rumahEdit?.foto2 || '',
    nilai,
  }
}

function FormRumah({ kriteria, rumahEdit, onSimpan, onBatal }) {
  const [form, setForm] = useState(() => buatFormAwal(kriteria, rumahEdit))
  const [err, setErr] = useState({})
  const [uploadErr, setUploadErr] = useState('')

  useEffect(() => {
    setForm(buatFormAwal(kriteria, rumahEdit))
    setErr({})
  }, [kriteria, rumahEdit])

  const ubahUmum = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setErr((prev) => ({ ...prev, [field]: '' }))
  }

  const ubahNilai = (key) => (e) => {
    const val = e.target.value
    setForm((prev) => ({ ...prev, nilai: { ...prev.nilai, [key]: val } }))
    setErr((prev) => ({ ...prev, [key]: '' }))
  }

  const handleUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadErr('')
    try {
      const dataUrl = await kompresGambar(file)
      setForm((prev) => ({ ...prev, [field]: dataUrl }))
    } catch {
      setUploadErr('Gagal memproses gambar. Coba file lain.')
    }
  }

  const handleSimpan = () => {
    const kesalahan = {}
    if (!form.nama.trim()) kesalahan.nama = 'Nama hunian wajib diisi.'

    const hasilNilai = {}
    kriteria.forEach((k) => {
      const key = fieldKeyKriteria(k.kode)
      const res = validasiNilaiKriteria(k, form.nilai[key])
      if (!res.valid) {
        kesalahan[key] = res.pesan
      } else {
        hasilNilai[key] = res.nilai
      }
    })

    if (Object.keys(kesalahan).length > 0) {
      setErr(kesalahan)
      return
    }

    onSimpan({
      nama: form.nama.trim(),
      keterangan: form.keterangan.trim(),
      foto1: form.foto1,
      foto2: form.foto2,
      ...hasilNilai,
    })
  }

  const kriteriaAngka = kriteria.filter((k) => k.tipeIsian !== 'skala')
  const kriteriaSkala = kriteria.filter((k) => k.tipeIsian === 'skala')

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6">
      <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-5">
        {rumahEdit ? `Ubah: ${rumahEdit.kode} — ${rumahEdit.nama}` : 'Tambah Hunian Baru'}
      </h2>

      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Nama Hunian *
          </label>
          <input
            type="text"
            placeholder="Contoh: Rumah Type 45"
            value={form.nama}
            onChange={ubahUmum('nama')}
            className={`w-full px-3 py-2.5 rounded-xl border text-sm
              bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-primary-500
              ${err.nama ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'}`}
          />
          {err.nama && <p className="text-xs text-red-500 mt-1">{err.nama}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Keterangan (opsional)
          </label>
          <input
            type="text"
            placeholder="Deskripsi singkat..."
            value={form.keterangan}
            onChange={ubahUmum('keterangan')}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm
              bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {/* Isian dinamis tipe angka */}
        {kriteriaAngka.map((k) => {
          const key = fieldKeyKriteria(k.kode)
          return (
            <div key={k.kode}>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                {k.kode} {k.nama}{' '}
                <span className="font-normal text-slate-400">
                  ({k.satuan}, {k.jenis === 'cost' ? 'Cost > 0' : 'Benefit ≥ 0'})
                </span>
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder={k.jenis === 'cost' ? 'Contoh: 1200000' : 'Contoh: 36 atau 7,5'}
                value={form.nilai[key] ?? ''}
                onChange={ubahNilai(key)}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm
                  bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
                  focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors
                  ${err[key] ? 'border-red-400 dark:border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
              />
              {err[key] && <p className="text-xs text-red-500 mt-1">{err[key]}</p>}
            </div>
          )
        })}
      </div>

      {/* Isian dinamis tipe skala 1-5 */}
      {kriteriaSkala.map((k) => {
        const key = fieldKeyKriteria(k.kode)
        const opsiSkala = k.kode === 'B6'
          ? SKALA_KEAMANAN.map((sk) => ({
              tingkat: sk.tingkat,
              label: sk.label,
              deskripsi: sk.sarana.join(', '),
            }))
          : (k.skalaLabel || [1, 2, 3, 4, 5].map((t) => ({ tingkat: t, label: `Tingkat ${t}`, deskripsi: '' })))

        return (
          <div key={k.kode} className="mb-5">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              {k.kode} {k.nama} (Skala 1–5)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {opsiSkala.map((sk) => (
                <label
                  key={sk.tingkat}
                  className={`cursor-pointer rounded-xl border-2 p-3 text-center transition-all
                    ${form.nilai[key] === String(sk.tingkat)
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}
                >
                  <input
                    type="radio"
                    name={`skala-${key}`}
                    value={sk.tingkat}
                    checked={form.nilai[key] === String(sk.tingkat)}
                    onChange={ubahNilai(key)}
                    className="sr-only"
                  />
                  <div className="text-base sm:text-lg mb-1">{'★'.repeat(sk.tingkat)}{'☆'.repeat(5 - sk.tingkat)}</div>
                  <div className="font-bold text-xs text-slate-700 dark:text-slate-300">{sk.tingkat}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{sk.label}</div>
                  {sk.deskripsi && (
                    <div className="text-[11px] text-slate-400 mt-1 leading-tight">
                      {sk.deskripsi}
                    </div>
                  )}
                </label>
              ))}
            </div>
            {err[key] && <p className="text-xs text-red-500 mt-1">{err[key]}</p>}
          </div>
        )
      })}

      {/* Upload foto */}
      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        {[{ field: 'foto1', label: 'Foto Eksterior' }, { field: 'foto2', label: 'Foto Interior' }].map(({ field, label }) => (
          <div key={field}>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              {label} (opsional)
            </label>
            <div className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-3 text-center hover:border-primary-400 transition-colors">
              {form[field]
                ? <div className="relative">
                    <img src={form[field]} alt={label} className="w-full h-28 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, [field]: '' }))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                      aria-label={`Hapus ${label}`}
                    >
                      <X size={12} />
                    </button>
                  </div>
                : <label className="cursor-pointer flex flex-col items-center gap-2 py-2">
                    <Upload size={24} className="text-slate-400" />
                    <span className="text-xs text-slate-500">Klik untuk unggah foto</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleUpload(e, field)} />
                  </label>
              }
            </div>
          </div>
        ))}
      </div>
      {uploadErr && <p className="text-xs text-red-500 mb-3">{uploadErr}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleSimpan}
          className="flex-1 bg-primary-700 hover:bg-primary-600 text-white font-semibold py-2.5 rounded-full transition-colors text-sm"
        >
          {rumahEdit ? 'Simpan Perubahan' : 'Tambah Hunian'}
        </button>
        <button
          type="button"
          onClick={onBatal}
          className="px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700
            text-slate-600 dark:text-slate-400 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Batal
        </button>
      </div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function KelolaData() {
  const { alternatif, kriteria, hasil, dataKosong, simpan, muat } = useData()
  const [modeTambah, setModeTambah] = useState(false)
  const [rumahEdit, setRumahEdit] = useState(null)
  const [konfirmHapus, setKonfirmHapus] = useState(null)
  const [pesan, setPesan] = useState(null)
  const isContoh = adalahDataContoh(alternatif)
  const bolehHapus = bolehHapusAlternatif(alternatif)

  const tampilPesan = useCallback((tipe, teks) => {
    setPesan({ tipe, teks })
    setTimeout(() => setPesan(null), 3500)
  }, [])

  const handleSimpan = useCallback((data) => {
    let baru
    if (rumahEdit) {
      baru = alternatif.map((a) => (a.kode === rumahEdit.kode ? { ...rumahEdit, ...data } : a))
    } else {
      const kode = buatKodeBaru(alternatif)
      baru = [...alternatif, { kode, ...data, buatanPengguna: true }]
    }

    const { sukses, pesan: pesanStorage } = simpan(baru)
    if (sukses) {
      tampilPesan('sukses', rumahEdit ? 'Data berhasil diubah.' : 'Hunian baru berhasil ditambahkan.')
      setModeTambah(false)
      setRumahEdit(null)
    } else {
      tampilPesan('error', pesanStorage)
    }
  }, [alternatif, rumahEdit, simpan, tampilPesan])

  const handleHapus = useCallback((kode) => {
    if (!bolehHapusAlternatif(alternatif)) return
    const baru = alternatif.filter((a) => a.kode !== kode)
    const { sukses, pesan: pesanStorage } = simpan(baru)
    if (sukses) {
      tampilPesan('sukses', 'Hunian berhasil dihapus.')
    } else {
      tampilPesan('error', pesanStorage)
    }
    setKonfirmHapus(null)
  }, [alternatif, simpan, tampilPesan])

  const handleReset = useCallback(() => {
    if (!window.confirm('Kembalikan ke data contoh? Data yang diubah akan hilang.')) return
    resetAlternatif()
    muat()
    tampilPesan('sukses', 'Data contoh berhasil dikembalikan.')
  }, [muat, tampilPesan])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">Kelola Data</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {alternatif.length} hunian (minimal 4 rumah) &bull;{' '}
            {isContoh && <span className="text-amber-600 dark:text-amber-400">Data contoh, bukan hasil survei</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700
              text-slate-600 dark:text-slate-400 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw size={15} /> Kembalikan data contoh
          </button>
          <button
            type="button"
            onClick={() => { setModeTambah(true); setRumahEdit(null) }}
            className="flex items-center gap-2 bg-primary-700 hover:bg-primary-600 text-white
              px-5 py-2 rounded-full text-sm font-semibold transition-colors"
          >
            <Plus size={16} /> Tambah Hunian
          </button>
        </div>
      </div>

      {/* Banner data kosong jika ada kriteria baru yang belum diisi */}
      <BannerDataKosong dataKosong={dataKosong} tampilkanTombol={false} />

      {/* Toast pesan */}
      <AnimatePresence>
        {pesan && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`flex items-center gap-3 mb-4 px-5 py-3 rounded-xl text-sm font-medium ${
              pesan.tipe === 'sukses'
                ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-700'
                : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-700'
            }`}
          >
            {pesan.tipe === 'sukses' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            {pesan.teks}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form tambah/ubah */}
      <AnimatePresence>
        {(modeTambah || rumahEdit) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="mb-6"
          >
            <FormRumah
              kriteria={kriteria}
              rumahEdit={rumahEdit}
              onSimpan={handleSimpan}
              onBatal={() => { setModeTambah(false); setRumahEdit(null) }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {!bolehHapus && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Tombol hapus dinonaktifkan karena minimal 4 alternatif rumah harus dipertahankan.
        </p>
      )}

      {/* Daftar rumah */}
      <div className="space-y-3">
        {alternatif.map((a, idx) => {
          const det = hasil?.detail?.find((d) => d.kode === a.kode)
          const kosongRumah = dataKosong.find((d) => d.kode === a.kode)
          return (
            <motion.div
              key={a.kode}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama} className="w-full h-full object-cover" alt="" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-primary-700 dark:text-primary-400">{a.kode}</span>
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{a.nama}</span>
                    {det?.peringkat && (
                      <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-semibold">
                        #{det.peringkat}
                      </span>
                    )}
                    {kosongRumah && (
                      <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full font-semibold">
                        Perlu lengkapi {kosongRumah.kriteriaKosong.map((k) => k.kode).join(', ')}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    {kriteria.map((k) => {
                      const val = getNilaiAlternatif(a, k.kode)
                      return (
                        <span key={k.kode}>
                          <strong>{k.kode}:</strong> {val !== undefined ? formatNilaiKriteria(k, val) : 'Kosong'}
                        </span>
                      )
                    })}
                  </div>
                  {det && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono text-xs text-primary-700 dark:text-primary-400">
                        V = {formatDesimal(det.v, 4)}
                      </span>
                      <StarRating nilai={det.ratingBintang} ukuran="sm" label={`Rating ${formatDesimal2(det.ratingBintang)}`} />
                    </div>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => { setRumahEdit(a); setModeTambah(false) }}
                    aria-label={`Ubah ${a.nama}`}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700
                      text-slate-500 hover:text-primary-700 hover:border-primary-400
                      dark:hover:text-primary-400 transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={!bolehHapus}
                    onClick={() => setKonfirmHapus(a.kode)}
                    aria-label={`Hapus ${a.nama}`}
                    title={bolehHapus ? 'Hapus rumah' : 'Minimal 4 rumah harus dipertahankan'}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700
                      text-slate-500 hover:text-red-600 hover:border-red-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Modal konfirmasi hapus */}
      <AnimatePresence>
        {konfirmHapus && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setKonfirmHapus(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                  <Trash2 size={20} className="text-red-600 dark:text-red-400" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">Hapus Hunian?</h3>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Data <strong className="text-slate-700 dark:text-slate-300">
                  {alternatif.find((a) => a.kode === konfirmHapus)?.nama}
                </strong> akan dihapus dan tidak bisa dikembalikan.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => handleHapus(konfirmHapus)}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-full transition-colors text-sm"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setKonfirmHapus(null)}
                  className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400
                    font-semibold py-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
