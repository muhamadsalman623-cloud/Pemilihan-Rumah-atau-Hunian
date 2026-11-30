// src/pages/Kriteria.jsx
// Halaman Kriteria & Bobot: kelola kriteria dinamis, draf bobot, grafik donat live, tabel skala

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Plus,
  Pencil,
  Trash2,
  Save,
  RotateCcw,
  Sliders,
  AlertCircle,
  X,
} from 'lucide-react'
import { useData } from '../App.jsx'
import {
  KRITERIA_BAWAAN,
  validasiDaftarKriteria,
} from '../data/kriteria.js'
import { buatKodeKriteria, bolehHapusKriteria } from '../lib/storage.js'
import { SKALA_KEAMANAN, SEMUA_SARANA } from '../lib/keamanan.js'
import { formatPersen, parseAngkaKetat } from '../lib/format.js'

const PALET_WARNA = [
  '#0F766E', // teal
  '#3B82F6', // biru
  '#8B5CF6', // ungu
  '#F59E0B', // amber
  '#10B981', // hijau
  '#EF4444', // merah
  '#EC4899', // pink
  '#06B6D4', // cyan
  '#6366F1', // indigo
  '#84CC16', // lime
]

export function getWarnaKriteria(index) {
  return PALET_WARNA[index % PALET_WARNA.length]
}

const SKALA_DEFAULT = [
  { tingkat: 1, label: 'Sangat Kurang', deskripsi: '' },
  { tingkat: 2, label: 'Kurang', deskripsi: '' },
  { tingkat: 3, label: 'Cukup', deskripsi: '' },
  { tingkat: 4, label: 'Baik', deskripsi: '' },
  { tingkat: 5, label: 'Sangat Baik', deskripsi: '' },
]

function formatInputPersen(bobotDesimal) {
  const persen = Math.round(Number(bobotDesimal) * 100000) / 1000
  return persen.toLocaleString('id-ID', { maximumFractionDigits: 3 })
}

// ─── Grafik Donat SVG Live ────────────────────────────────────────────────────
function GrafikDonat({ kriteria, totalPersen }) {
  const cx = 100
  const cy = 100
  const r = 72
  const dalam = 44

  const totalBobot = kriteria.reduce((s, k) => s + Math.max(0, Number(k.bobot) || 0), 0)
  const pembagi = totalBobot > 0 ? totalBobot : 1

  let sudut = -90
  const irisan = kriteria
    .map((k, i) => {
      const proporsi = Math.max(0, Number(k.bobot) || 0) / pembagi
      const derajat = proporsi * 360
      const mulai = sudut
      sudut += derajat
      return { k, i, proporsi, derajat, mulai, akhir: sudut - (derajat > 1 ? 0.5 : 0) }
    })
    .filter((item) => item.derajat > 0.1)

  const polar = (cx0, cy0, rad0, deg) => {
    const rad = (deg * Math.PI) / 180
    return [cx0 + rad0 * Math.cos(rad), cy0 + rad0 * Math.sin(rad)]
  }

  const pathIrisan = ({ mulai, akhir, proporsi }) => {
    if (proporsi >= 0.9999) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} L ${cx - 0.01} ${cy - dalam} A ${dalam} ${dalam} 0 1 0 ${cx} ${cy - dalam} Z`
    }
    const [x1, y1] = polar(cx, cy, r, mulai)
    const [x2, y2] = polar(cx, cy, r, akhir)
    const [ix1, iy1] = polar(cx, cy, dalam, mulai)
    const [ix2, iy2] = polar(cx, cy, dalam, akhir)
    const longArc = proporsi > 0.5 ? 1 : 0

    return [
      `M ${ix1} ${iy1}`,
      `L ${x1} ${y1}`,
      `A ${r} ${r} 0 ${longArc} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${dalam} ${dalam} 0 ${longArc} 0 ${ix1} ${iy1}`,
      'Z',
    ].join(' ')
  }

  const tepat100 = Math.abs(totalPersen - 100) <= 0.001

  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <svg viewBox="0 0 200 200" className="w-48 h-48 shrink-0" aria-label="Grafik donat bobot kriteria">
        {irisan.length === 0 ? (
          <circle cx={cx} cy={cy} r={(r + dalam) / 2} fill="none" stroke="#CBD5E1" strokeWidth={r - dalam} />
        ) : (
          irisan.map((item) => (
            <path
              key={item.k.kode}
              d={pathIrisan(item)}
              fill={getWarnaKriteria(item.i)}
              className="hover:opacity-80 transition-all duration-200"
            >
              <title>{item.k.nama}: {formatPersen(item.k.bobot)}</title>
            </path>
          ))
        )}
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="10" fill="currentColor" className="text-slate-500 dark:text-slate-400">
          Total
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill={tepat100 ? '#0F766E' : '#DC2626'}
        >
          {totalPersen.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%
        </text>
      </svg>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 w-full">
        {kriteria.map((k, i) => (
          <div key={k.kode} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: getWarnaKriteria(i) }} />
            <span className="text-slate-700 dark:text-slate-300 truncate">
              {k.kode} {k.nama}
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 ml-auto shrink-0">
              {formatPersen(k.bobot)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Modal Tambah / Ubah Kriteria ─────────────────────────────────────────────
function FormKriteriaModal({ kriteriaEdit, kodeBaru, onSimpan, onTutup }) {
  const adalahB6 = kriteriaEdit?.kode === 'B6'

  const [nama, setNama] = useState(kriteriaEdit?.nama || '')
  const [keterangan, setKeterangan] = useState(kriteriaEdit?.keterangan || '')
  const [satuan, setSatuan] = useState(kriteriaEdit?.satuan || '')
  const [jenis, setJenis] = useState(kriteriaEdit?.jenis || 'benefit')
  const [bobotPersen, setBobotPersen] = useState(
    kriteriaEdit ? formatInputPersen(kriteriaEdit.bobot) : '10'
  )
  const [tipeIsian, setTipeIsian] = useState(kriteriaEdit?.tipeIsian || 'angka')
  const [skalaLabel, setSkalaLabel] = useState(() => {
    if (kriteriaEdit?.skalaLabel?.length === 5) return kriteriaEdit.skalaLabel
    return SKALA_DEFAULT.map((s) => ({ ...s }))
  })
  const [err, setErr] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!nama.trim()) {
      setErr('Nama kriteria wajib diisi.')
      return
    }
    const bVal = parseAngkaKetat(bobotPersen)
    if (Number.isNaN(bVal) || bVal <= 0) {
      setErr('Bobot harus berupa angka lebih dari 0%.')
      return
    }
    if (!adalahB6 && tipeIsian === 'angka' && !satuan.trim()) {
      setErr('Satuan wajib diisi untuk kriteria bertipe angka.')
      return
    }
    if (!adalahB6 && tipeIsian === 'skala') {
      const adaKosong = skalaLabel.some((s) => !s.label.trim())
      if (adaKosong) {
        setErr('Semua label skala tingkat 1–5 wajib diisi.')
        return
      }
    }

    const itemBaru = {
      kode: kriteriaEdit ? kriteriaEdit.kode : kodeBaru,
      nama: nama.trim(),
      keterangan: keterangan.trim(),
      satuan: adalahB6
        ? 'skala 1-5'
        : tipeIsian === 'skala'
          ? (satuan.trim() || 'skala 1-5')
          : satuan.trim(),
      jenis,
      bobot: bVal / 100,
      tipeIsian: adalahB6 ? 'skala' : tipeIsian,
      ...(adalahB6
        ? { skalaLabel: kriteriaEdit.skalaLabel }
        : tipeIsian === 'skala'
          ? { skalaLabel: skalaLabel.map((s) => ({ ...s, label: s.label.trim() })) }
          : {}),
    }
    onSimpan(itemBaru)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg p-6 my-8"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {kriteriaEdit ? `Ubah Kriteria ${kriteriaEdit.kode}` : `Tambah Kriteria (${kodeBaru})`}
          </h2>
          <button
            type="button"
            onClick={onTutup}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Tutup form"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Nama Kriteria *
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => { setNama(e.target.value); setErr('') }}
                placeholder="Mis. Akses Transportasi"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Bobot (%) *
              </label>
              <input
                type="text"
                value={bobotPersen}
                onChange={(e) => { setBobotPersen(e.target.value); setErr('') }}
                placeholder="Mis. 7,5"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Keterangan
            </label>
            <input
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Penjelasan singkat cara menilai kriteria ini"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Jenis Kriteria
              </label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="benefit">Benefit (semakin besar semakin baik)</option>
                <option value="cost">Cost (semakin kecil semakin baik)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tipe Isian
              </label>
              <select
                value={tipeIsian}
                disabled={adalahB6}
                onChange={(e) => setTipeIsian(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100 disabled:opacity-60"
              >
                <option value="angka">Angka (Rp, m², km, dll)</option>
                <option value="skala">Skala 1–5 (dengan label tingkat)</option>
              </select>
            </div>
          </div>

          {!adalahB6 && tipeIsian === 'angka' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Satuan *
              </label>
              <input
                type="text"
                value={satuan}
                onChange={(e) => { setSatuan(e.target.value); setErr('') }}
                placeholder="Mis. menit, m², Rp/bulan"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          {adalahB6 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
              B6 Keamanan selalu memakai skala bertingkat 1–5 dari tabel standar keamanan.
            </p>
          )}

          {!adalahB6 && tipeIsian === 'skala' && (
            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Label Skala Tingkat 1–5 *
              </p>
              {skalaLabel.map((s, idx) => (
                <div key={s.tingkat} className="flex items-center gap-2">
                  <span className="w-16 text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                    Tingkat {s.tingkat}
                  </span>
                  <input
                    type="text"
                    value={s.label}
                    onChange={(e) => {
                      const next = [...skalaLabel]
                      next[idx] = { ...next[idx], label: e.target.value }
                      setSkalaLabel(next)
                      setErr('')
                    }}
                    placeholder={`Label tingkat ${s.tingkat}`}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100"
                  />
                </div>
              ))}
            </div>
          )}

          {err && (
            <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
              <AlertCircle size={14} /> {err}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onTutup}
              className="px-4 py-2 rounded-full text-sm text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full text-sm font-semibold bg-primary-700 hover:bg-primary-800 text-white"
            >
              Terapkan ke Draf
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function Kriteria() {
  const { kriteria, simpanKriteria } = useData()

  const [draf, setDraf] = useState(() => JSON.parse(JSON.stringify(kriteria)))
  const [inputBobot, setInputBobot] = useState(() =>
    Object.fromEntries(kriteria.map((k) => [k.kode, formatInputPersen(k.bobot)]))
  )
  const [modalTerbuka, setModalTerbuka] = useState(false)
  const [kriteriaEdit, setKriteriaEdit] = useState(null)
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(null)
  const [notifikasi, setNotifikasi] = useState(null)

  useEffect(() => {
    setDraf(JSON.parse(JSON.stringify(kriteria)))
    setInputBobot(Object.fromEntries(kriteria.map((k) => [k.kode, formatInputPersen(k.bobot)])))
  }, [kriteria])

  const statusValid = useMemo(() => validasiDaftarKriteria(draf), [draf])
  const adaPerubahan = useMemo(
    () => JSON.stringify(draf) !== JSON.stringify(kriteria),
    [draf, kriteria]
  )

  const tampilkanNotif = (sukses, pesan) => {
    setNotifikasi({ sukses, pesan })
    setTimeout(() => setNotifikasi(null), 4000)
  }

  const sinkronInputDariDraf = (daftarBaru) => {
    setDraf(daftarBaru)
    setInputBobot(Object.fromEntries(daftarBaru.map((k) => [k.kode, formatInputPersen(k.bobot)])))
  }

  const ubahBobotLangsung = (kode, rawStr) => {
    setInputBobot((prev) => ({ ...prev, [kode]: rawStr }))
    const angka = parseAngkaKetat(rawStr)
    const desimal = Number.isNaN(angka) ? 0 : angka / 100
    setDraf((prev) => prev.map((k) => (k.kode === kode ? { ...k, bobot: desimal } : k)))
  }

  const handleBagiRata = () => {
    const n = draf.length
    const dasar = Math.floor((100 / n) * 100) / 100
    let sisa = 100
    const baru = draf.map((k, idx) => {
      const persen = idx === n - 1 ? Math.round(sisa * 1000) / 1000 : dasar
      sisa -= persen
      return { ...k, bobot: persen / 100 }
    })
    sinkronInputDariDraf(baru)
  }

  const handleSesuaikan100 = () => {
    const total = draf.reduce((s, k) => s + Math.max(0, Number(k.bobot) || 0), 0)
    if (total <= 0) {
      handleBagiRata()
      return
    }
    let sisa = 100
    const baru = draf.map((k, idx) => {
      const proporsi = (Math.max(0, Number(k.bobot) || 0) / total) * 100
      const persen = idx === draf.length - 1
        ? Math.round(sisa * 1000) / 1000
        : Math.round(proporsi * 100) / 100
      sisa -= persen
      return { ...k, bobot: persen / 100 }
    })
    sinkronInputDariDraf(baru)
  }

  const handleKembalikanBawaan = () => {
    const bawaan = JSON.parse(JSON.stringify(KRITERIA_BAWAAN))
    sinkronInputDariDraf(bawaan)
  }

  const handleSimpanModal = (item) => {
    const sudahAda = draf.some((k) => k.kode === item.kode)
    const baru = sudahAda
      ? draf.map((k) => (k.kode === item.kode ? item : k))
      : [...draf, item]
    sinkronInputDariDraf(baru)
    setModalTerbuka(false)
    setKriteriaEdit(null)
  }

  const handleHapusKriteria = (kode) => {
    if (!bolehHapusKriteria(draf)) return
    const baru = draf.filter((k) => k.kode !== kode)
    sinkronInputDariDraf(baru)
    setKonfirmasiHapus(null)
  }

  const handleSimpanSemua = () => {
    if (!statusValid.valid) return
    const res = simpanKriteria(draf)
    tampilkanNotif(res.sukses, res.pesan)
  }

  const kodeBaruBerikutnya = useMemo(() => buatKodeKriteria(draf), [draf])
  const kriteriaSkala = draf.filter((k) => k.tipeIsian === 'skala')

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-1">
            Kriteria &amp; Bobot
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {draf.length} kriteria penilaian hunian (minimal 5 kriteria, total bobot harus tepat 100%)
          </p>
        </div>

        <button
          type="button"
          onClick={() => { setKriteriaEdit(null); setModalTerbuka(true) }}
          className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors shadow-sm"
        >
          <Plus size={16} /> Tambah Kriteria
        </button>
      </div>

      {/* Notifikasi */}
      <AnimatePresence>
        {notifikasi && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mb-6 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
              notifikasi.sukses
                ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-700'
                : 'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-700'
            }`}
          >
            {notifikasi.sukses ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            {notifikasi.pesan}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar Draf & Tombol Bantu */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl p-4 sm:p-5 shadow-card border border-slate-100 dark:border-slate-700 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBagiRata}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Sliders size={13} /> Bagi rata
            </button>
            <button
              type="button"
              onClick={handleSesuaikan100}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              Sesuaikan ke 100%
            </button>
            <button
              type="button"
              onClick={handleKembalikanBawaan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              <RotateCcw size={13} /> Kembalikan bawaan
            </button>
          </div>

          <button
            type="button"
            onClick={handleSimpanSemua}
            disabled={!statusValid.valid}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-primary-700 hover:bg-primary-800 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white transition-colors"
          >
            <Save size={15} /> Simpan Kriteria &amp; Bobot
          </button>
        </div>

        {/* Status validasi total berjalan */}
        <div className={`mt-3 text-xs sm:text-sm flex items-center gap-2 ${
          statusValid.valid
            ? 'text-primary-700 dark:text-primary-400'
            : 'text-red-600 dark:text-red-400'
        }`}>
          {statusValid.valid ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
          <span>
            {statusValid.valid
              ? `Total bobot tepat 100%. ${adaPerubahan ? 'Ada perubahan draf belum disimpan.' : 'Semua perubahan tersimpan.'}`
              : statusValid.pesan}
          </span>
        </div>
      </div>

      {/* Kartu per kriteria */}
      <div className="grid sm:grid-cols-2 gap-4 mb-10">
        {draf.map((k, i) => {
          const isCost = k.jenis === 'cost'
          const bolehHapus = bolehHapusKriteria(draf)
          return (
            <motion.div
              key={k.kode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl p-5 shadow-card border border-slate-100 dark:border-slate-700"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0"
                    style={{ background: getWarnaKriteria(i) }}
                  >
                    {k.kode}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">
                      {k.nama}
                    </h2>
                    <span className="text-xs text-slate-400">
                      Satuan: {k.satuan} &bull; {k.tipeIsian === 'skala' ? 'Skala 1–5' : 'Angka'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isCost
                        ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                        : 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    }`}
                  >
                    {isCost ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                    {isCost ? 'Cost' : 'Benefit'}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 min-h-[2.5rem]">
                {k.keterangan || 'Tidak ada keterangan tambahan.'}
              </p>

              {/* Input bobot persen langsung */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <label htmlFor={`bobot-${k.kode}`} className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Bobot (%):
                  </label>
                  <input
                    id={`bobot-${k.kode}`}
                    type="text"
                    value={inputBobot[k.kode] ?? ''}
                    onChange={(e) => ubahBobotLangsung(k.kode, e.target.value)}
                    className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-800 dark:text-slate-100 text-right"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => { setKriteriaEdit(k); setModalTerbuka(true) }}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-primary-700 dark:hover:text-primary-400 transition-colors"
                    aria-label={`Ubah ${k.nama}`}
                    title="Ubah kriteria"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    disabled={!bolehHapus}
                    onClick={() => setKonfirmasiHapus(k)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label={`Hapus ${k.nama}`}
                    title={bolehHapus ? 'Hapus kriteria' : 'Minimal 5 kriteria harus dipertahankan'}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {!bolehHapus && (
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Hapus dinonaktifkan karena minimal 5 kriteria harus dipertahankan.
                </p>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Grafik donat proporsi bobot */}
      <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700 mb-10">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">
          Proporsi Bobot Kriteria
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Grafik berubah langsung mengikuti draf bobot di atas.
        </p>
        <GrafikDonat kriteria={draf} totalPersen={statusValid.totalPersen} />
      </section>

      {/* Tabel skala untuk setiap kriteria bertipe skala */}
      {kriteriaSkala.map((k) => (
        <section
          key={`skala-${k.kode}`}
          className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700 mb-6"
        >
          <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">
            Tabel Skala {k.kode}: {k.nama} (1–5)
          </h2>
          {k.kode === 'B6' ? (
            <>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                Skala bersifat bertingkat: setiap tingkat mencakup semua sarana di tingkat bawahnya.
              </p>
              <div className="table-scroll">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-700">
                      <th className="text-left py-2 pr-4 text-slate-500 font-medium">Tingkat</th>
                      <th className="text-left py-2 pr-4 text-slate-500 font-medium">Label</th>
                      {SEMUA_SARANA.map((s) => (
                        <th key={s} className="text-center py-2 px-2 text-slate-500 font-medium text-xs">{s}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SKALA_KEAMANAN.map((skala) => (
                      <tr key={skala.tingkat} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-3 pr-4 font-bold text-primary-700 dark:text-primary-400">{skala.tingkat}</td>
                        <td className="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-300">{skala.label}</td>
                        {SEMUA_SARANA.map((sarana) => {
                          const ada = skala.sarana.includes(sarana)
                          return (
                            <td key={sarana} className="py-3 px-2 text-center">
                              {ada
                                ? <CheckCircle2 size={16} className="inline text-green-500" aria-label="Ada" />
                                : <XCircle size={16} className="inline text-slate-300 dark:text-slate-600" aria-label="Tidak ada" />}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="table-scroll mt-3">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700">
                    <th className="text-left py-2 pr-4 text-slate-500 font-medium w-24">Tingkat</th>
                    <th className="text-left py-2 text-slate-500 font-medium">Label</th>
                  </tr>
                </thead>
                <tbody>
                  {(k.skalaLabel || SKALA_DEFAULT).map((s) => (
                    <tr key={s.tingkat} className="border-b border-slate-50 dark:border-slate-800">
                      <td className="py-2.5 pr-4 font-bold text-primary-700 dark:text-primary-400">{s.tingkat}</td>
                      <td className="py-2.5 text-slate-700 dark:text-slate-300">{s.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      {/* Modal Tambah / Ubah */}
      {modalTerbuka && (
        <FormKriteriaModal
          kriteriaEdit={kriteriaEdit}
          kodeBaru={kodeBaruBerikutnya}
          onSimpan={handleSimpanModal}
          onTutup={() => { setModalTerbuka(false); setKriteriaEdit(null) }}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      {konfirmasiHapus && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 max-w-sm w-full p-6">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-2">
              Hapus Kriteria {konfirmasiHapus.kode}?
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">
              Kriteria <strong>{konfirmasiHapus.nama}</strong> akan dihapus dari draf. Jangan lupa menyesuaikan total bobot menjadi 100% sebelum menyimpan.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKonfirmasiHapus(null)}
                className="px-4 py-2 rounded-full text-sm border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleHapusKriteria(konfirmasiHapus.kode)}
                className="px-4 py-2 rounded-full text-sm font-semibold bg-red-600 hover:bg-red-700 text-white"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
