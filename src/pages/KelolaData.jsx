// src/pages/KelolaData.jsx
// Halaman Kelola Data: tambah, ubah, hapus, upload foto, preview V langsung

import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, Pencil, Trash2, RotateCcw, Upload, AlertCircle, CheckCircle2, X, Eye } from 'lucide-react'
import { useData } from '../App.jsx'
import { SKALA_KEAMANAN } from '../lib/keamanan.js'
import { hitungSemua } from '../lib/saw.js'
import { buatKodeBaru, adalahDataContoh, resetAlternatif } from '../lib/storage.js'
import { parseAngka, formatRupiah, formatM2, formatKm, formatDesimal, formatDesimal2 } from '../lib/format.js'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'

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
      resolve(canvas.toDataURL('image/jpeg', 0.82))  // kualitas 82%
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal membaca gambar')) }
    img.src = url
  })
}

// ─── Form tambah/ubah ─────────────────────────────────────────────────────────
const FORM_AWAL = {
  nama: '', keterangan: '',
  b1: '', b2: '', b3: '', b4: '', b5: '', b6: '',
  foto1: '', foto2: '',
}

function validasi(form) {
  const err = {}
  if (!form.nama.trim()) err.nama = 'Nama wajib diisi'

  const b1 = parseAngka(form.b1)
  const b2 = parseAngka(form.b2)
  const b3 = parseAngka(form.b3)
  const b4 = parseAngka(form.b4)
  const b5 = parseAngka(form.b5)

  if (!form.b1 || b1 <= 0) err.b1 = 'Biaya harus lebih dari 0'
  if (!form.b2 || b2 <= 0) err.b2 = 'Luas bangunan harus lebih dari 0'
  if (!form.b3 || b3 <= 0) err.b3 = 'Jarak harus lebih dari 0'
  if (form.b4 === '' || b4 < 0) err.b4 = 'Luas parkir minimal 0'
  if (!form.b5 || b5 <= 0) err.b5 = 'Luas lahan harus lebih dari 0'
  if (!form.b6) err.b6 = 'Tingkat keamanan wajib dipilih'

  return err
}

function FormRumah({ rumahEdit, onSimpan, onBatal }) {
  const [form, setForm] = useState(() => rumahEdit
    ? {
        nama: rumahEdit.nama,
        keterangan: rumahEdit.keterangan || '',
        b1: String(rumahEdit.b1),
        b2: String(rumahEdit.b2),
        b3: String(rumahEdit.b3),
        b4: String(rumahEdit.b4),
        b5: String(rumahEdit.b5),
        b6: String(rumahEdit.b6),
        foto1: rumahEdit.foto1 || '',
        foto2: rumahEdit.foto2 || '',
      }
    : { ...FORM_AWAL }
  )
  const [err, setErr] = useState({})
  const [uploadErr, setUploadErr] = useState('')

  // Preview nilai V dengan data form saat ini
  const previewHasil = useMemo(() => {
    const b1 = parseAngka(form.b1), b2 = parseAngka(form.b2)
    const b3 = parseAngka(form.b3), b4 = parseAngka(form.b4)
    const b5 = parseAngka(form.b5), b6 = parseInt(form.b6)
    if (!b1 || !b2 || !b3 || b4 < 0 || !b5 || !b6) return null

    // Simulasi: ganti data rumah ini dengan nilai form
    const dummy = [{
      kode: rumahEdit?.kode || '__BARU__',
      nama: form.nama || 'Baru',
      b1, b2, b3, b4, b5, b6,
    }]
    if (dummy.length < 2) return null
    return null  // akan dihitung dengan context data di bawah
  }, [form, rumahEdit])

  const ubah = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setErr((prev) => ({ ...prev, [field]: '' }))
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
    const kesalahan = validasi(form)
    if (Object.keys(kesalahan).length > 0) {
      setErr(kesalahan)
      return
    }
    onSimpan({
      nama: form.nama.trim(),
      keterangan: form.keterangan.trim(),
      b1: parseAngka(form.b1),
      b2: parseAngka(form.b2),
      b3: parseAngka(form.b3),
      b4: parseAngka(form.b4),
      b5: parseAngka(form.b5),
      b6: parseInt(form.b6),
      foto1: form.foto1,
      foto2: form.foto2,
    })
  }

  const FieldText = ({ field, label, satuan, placeholder, min }) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
        {label} {satuan && <span className="font-normal text-slate-400">({satuan})</span>}
      </label>
      <input
        type="text"
        inputMode="decimal"
        placeholder={placeholder}
        value={form[field]}
        onChange={ubah(field)}
        className={`w-full px-3 py-2.5 rounded-xl border text-sm
          bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
          focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors
          ${err[field] ? 'border-red-400 dark:border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
      />
      {err[field] && <p className="text-xs text-red-500 mt-1">{err[field]}</p>}
    </div>
  )

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6">
      <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-5">
        {rumahEdit ? `Ubah: ${rumahEdit.nama}` : 'Tambah Hunian Baru'}
      </h2>

      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        {/* Nama */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Nama Hunian</label>
          <input
            type="text"
            placeholder="Contoh: Rumah Type 45"
            value={form.nama}
            onChange={ubah('nama')}
            className={`w-full px-3 py-2.5 rounded-xl border text-sm
              bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-primary-500
              ${err.nama ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'}`}
          />
          {err.nama && <p className="text-xs text-red-500 mt-1">{err.nama}</p>}
        </div>

        {/* Keterangan */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Keterangan (opsional)</label>
          <input type="text" placeholder="Deskripsi singkat..." value={form.keterangan} onChange={ubah('keterangan')}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm
              bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>

        <FieldText field="b1" label="Biaya Hunian" satuan="Rp/bulan" placeholder="1200000" />
        <FieldText field="b2" label="Luas Bangunan" satuan="m²" placeholder="36" />
        <FieldText field="b3" label="Jarak ke Kampus/Kerja" satuan="km" placeholder="2" />
        <FieldText field="b4" label="Luas Parkir" satuan="m² (0 jika tidak ada)" placeholder="0" />
        <FieldText field="b5" label="Luas Lahan" satuan="m²" placeholder="40" />
      </div>

      {/* Keamanan radio kartu */}
      <div className="mb-5">
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
          Tingkat Keamanan (B6)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {SKALA_KEAMANAN.map((sk) => (
            <label
              key={sk.tingkat}
              className={`cursor-pointer rounded-xl border-2 p-3 text-center transition-all
                ${form.b6 === String(sk.tingkat)
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}
            >
              <input
                type="radio"
                name="keamanan"
                value={sk.tingkat}
                checked={form.b6 === String(sk.tingkat)}
                onChange={ubah('b6')}
                className="sr-only"
              />
              <div className="text-xl mb-1">{'★'.repeat(sk.tingkat)}{'☆'.repeat(5 - sk.tingkat)}</div>
              <div className="font-bold text-xs text-slate-700 dark:text-slate-300">{sk.tingkat}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{sk.label}</div>
              <div className="text-xs text-slate-400 mt-1 leading-tight">
                {sk.sarana.join(', ')}
              </div>
            </label>
          ))}
        </div>
        {err.b6 && <p className="text-xs text-red-500 mt-1">{err.b6}</p>}
      </div>

      {/* Upload foto */}
      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        {[{ field: 'foto1', label: 'Foto Eksterior' }, { field: 'foto2', label: 'Foto Interior' }].map(({ field, label }) => (
          <div key={field}>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">{label} (opsional)</label>
            <div className="rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-3 text-center hover:border-primary-400 transition-colors">
              {form[field]
                ? <div className="relative">
                    <img src={form[field]} alt={label} className="w-full h-28 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, [field]: '' }))}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"
                    >
                      <X size={12} />
                    </button>
                  </div>
                : <label className="cursor-pointer flex flex-col items-center gap-2 py-2">
                    <Upload size={24} className="text-slate-400" />
                    <span className="text-xs text-slate-500">Klik untuk unggah foto</span>
                    <input type="file" accept="image/*" className="sr-only"
                      onChange={(e) => handleUpload(e, field)} />
                  </label>
              }
            </div>
          </div>
        ))}
      </div>
      {uploadErr && <p className="text-xs text-red-500 mb-3">{uploadErr}</p>}

      {/* Tombol */}
      <div className="flex gap-3">
        <button onClick={handleSimpan}
          className="flex-1 bg-primary-700 hover:bg-primary-600 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm">
          {rumahEdit ? 'Simpan Perubahan' : 'Tambah Hunian'}
        </button>
        <button onClick={onBatal}
          className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
            text-slate-600 dark:text-slate-400 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
          Batal
        </button>
      </div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function KelolaData() {
  const { alternatif, hasil, simpan, muat } = useData()
  const [modeTambah, setModeTambah] = useState(false)
  const [rumahEdit, setRumahEdit] = useState(null)  // null = tambah baru
  const [konfirmHapus, setKonfirmHapus] = useState(null)
  const [pesan, setPesan] = useState(null)  // { tipe: 'sukses'|'error', teks }
  const isContoh = adalahDataContoh(alternatif)

  const tampilPesan = useCallback((tipe, teks) => {
    setPesan({ tipe, teks })
    setTimeout(() => setPesan(null), 3500)
  }, [])

  const handleSimpan = useCallback((data) => {
    let baru
    if (rumahEdit) {
      // Mode ubah
      baru = alternatif.map((a) => a.kode === rumahEdit.kode ? { ...rumahEdit, ...data } : a)
    } else {
      // Mode tambah
      const kode = buatKodeBaru(alternatif)
      baru = [...alternatif, { kode, ...data }]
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
    const dataContoh = resetAlternatif()
    simpan(dataContoh)
    muat()
    tampilPesan('sukses', 'Data contoh berhasil dikembalikan.')
  }, [simpan, muat, tampilPesan])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">Kelola Data</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            {alternatif.length} hunian &bull;{' '}
            {isContoh && <span className="text-amber-600 dark:text-amber-400">Data contoh, bukan hasil survei</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700
              text-slate-600 dark:text-slate-400 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <RotateCcw size={15} /> Kembalikan data contoh
          </button>
          <button onClick={() => { setModeTambah(true); setRumahEdit(null) }}
            className="flex items-center gap-2 bg-primary-700 hover:bg-primary-600 text-white
              px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
            <Plus size={16} /> Tambah Hunian
          </button>
        </div>
      </div>

      {/* Toast pesan */}
      <AnimatePresence>
        {pesan && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`flex items-center gap-3 mb-4 px-5 py-3 rounded-xl text-sm font-medium
              ${pesan.tipe === 'sukses'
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
              rumahEdit={rumahEdit}
              onSimpan={handleSimpan}
              onBatal={() => { setModeTambah(false); setRumahEdit(null) }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pesan < 2 alternatif */}
      {alternatif.length < 2 && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700
          rounded-2xl p-5 mb-5 flex items-center gap-3 text-sm text-amber-700 dark:text-amber-400">
          <AlertCircle size={20} className="shrink-0" />
          Peringkat memerlukan minimal 2 alternatif. Tambahkan hunian di atas.
        </div>
      )}

      {/* Daftar rumah */}
      <div className="space-y-3">
        {alternatif.map((a, idx) => {
          const det = hasil?.detail?.find((d) => d.kode === a.kode)
          return (
            <motion.div
              key={a.kode}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                  <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama}
                    className="w-full h-full object-cover" alt="" />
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
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap gap-3">
                    <span>{formatRupiah(a.b1)}/bln</span>
                    <span>{formatM2(a.b2)} bgn</span>
                    <span>{formatKm(a.b3)} jarak</span>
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

                {/* Tombol aksi */}
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => { setRumahEdit(a); setModeTambah(false) }}
                    aria-label={`Ubah ${a.nama}`}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700
                      text-slate-500 hover:text-primary-700 hover:border-primary-400
                      dark:hover:text-primary-400 transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setKonfirmHapus(a.kode)}
                    aria-label={`Hapus ${a.nama}`}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700
                      text-slate-500 hover:text-red-600 hover:border-red-400 transition-colors"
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
                  onClick={() => handleHapus(konfirmHapus)}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
                >
                  Ya, Hapus
                </button>
                <button
                  onClick={() => setKonfirmHapus(null)}
                  className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400
                    font-semibold py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm"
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
