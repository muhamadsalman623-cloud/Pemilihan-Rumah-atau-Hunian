// src/pages/Perhitungan.jsx
// Stepper 4 langkah: Data → Normalisasi → Kalikan Bobot → Peringkat

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, Play, Pause, Eye, Info } from 'lucide-react'
import { useData } from '../App.jsx'
import { KRITERIA } from '../data/kriteria.js'
import { hitungMatriksKeputusan, normalisasi, hitungNilaiAkhir, hitungPeringkat, getMinMax } from '../lib/saw.js'
import { kalimatKeamanan } from '../lib/keamanan.js'
import { formatRupiah, formatM2, formatKm, formatDesimal, formatDesimal2, formatPersen, formatNilaiKriteria } from '../lib/format.js'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'

// ─── Langkah 1: Tabel Data Rumah ──────────────────────────────────────────────
function Langkah1({ alternatif }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah 1: Data Rumah
      </h2>
      <KotakArtinya>
        Kita kumpulkan semua nilai dari tiap hunian. Ini disebut <strong>Matriks Keputusan (X)</strong>.
        Nilai asli belum bisa dibandingkan langsung karena satuannya berbeda (Rp, m², km, skala).
      </KotakArtinya>

      <div className="table-scroll mt-5">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400 rounded-tl-xl">Hunian</th>
              {KRITERIA.map((k) => (
                <th key={k.kode} className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400 min-w-28">
                  {k.kode}<br />
                  <span className="text-xs font-normal">{k.nama}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatif.map((a, i) => (
              <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                      <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama}
                        className="w-full h-full object-cover" alt="" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-primary-700 dark:text-primary-400">{a.kode}</span>
                      <div className="font-semibold text-slate-700 dark:text-slate-300 text-xs">{a.nama}</div>
                    </div>
                  </div>
                </td>
                {[a.b1, a.b2, a.b3, a.b4, a.b5, a.b6].map((v, j) => (
                  <td key={j} className="p-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300">
                    {formatNilaiKriteria(KRITERIA[j].kode, v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Kalimat keamanan */}
      <div className="mt-6 space-y-2">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
          Penjelasan nilai keamanan:
        </p>
        {alternatif.map((a) => (
          <div key={a.kode} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-2">
            <span className="font-bold text-primary-700 dark:text-primary-400 shrink-0">{a.kode}:</span>
            <span>{kalimatKeamanan(a.nama, a.b6)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Langkah 2: Normalisasi ────────────────────────────────────────────────────
function Langkah2({ alternatif }) {
  const X = hitungMatriksKeputusan(alternatif)
  const R = normalisasi(X)
  const minMax = getMinMax(X)

  const [selAktif, setSelAktif] = useState(null)  // { i, j } untuk modal penjelasan

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah 2: Normalisasi
      </h2>
      <KotakArtinya>
        Normalisasi mengubah semua nilai ke skala 0–1 agar bisa dibandingkan.
        Klik sel mana saja untuk melihat asal angkanya.
      </KotakArtinya>

      {/* Nilai min/max per kriteria */}
      <div className="flex flex-wrap gap-2 mb-4 mt-4">
        {KRITERIA.map((k, j) => (
          <div key={k.kode} className="bg-white dark:bg-[#1E293B] rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700 text-xs">
            <span className="font-bold text-primary-700 dark:text-primary-400">{k.kode}</span>
            {k.jenis === 'cost'
              ? <span className="ml-2 text-slate-500">Min = <strong className="text-red-500">{formatNilaiKriteria(k.kode, minMax[j].min)}</strong></span>
              : <span className="ml-2 text-slate-500">Maks = <strong className="text-green-600">{formatNilaiKriteria(k.kode, minMax[j].max)}</strong></span>
            }
          </div>
        ))}
      </div>

      <div className="table-scroll">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400">Hunian</th>
              {KRITERIA.map((k) => (
                <th key={k.kode} className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400 min-w-24">
                  r({k.kode})<br/>
                  <span className={`text-xs font-normal ${k.jenis === 'benefit' ? 'text-green-600' : 'text-red-500'}`}>
                    {k.jenis === 'benefit' ? 'Benefit' : 'Cost'}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatif.map((a, i) => (
              <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">
                  <span className="text-xs text-primary-700 dark:text-primary-400">{a.kode}</span> {a.nama}
                </td>
                {R[i].map((r, j) => {
                  // Sorot sel dengan nilai r = 1 (terbaik)
                  const terbaik = Math.abs(r - 1.0) < 1e-6
                  return (
                    <td
                      key={j}
                      className={`p-3 text-center font-mono text-xs cursor-pointer rounded-lg transition-colors
                        ${terbaik ? 'bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold' : 'text-slate-700 dark:text-slate-300'}
                        hover:bg-primary-50 dark:hover:bg-primary-900/30`}
                      onClick={() => setSelAktif({ i, j, a, r, k: KRITERIA[j], mm: minMax[j], x: X[i][j] })}
                      title="Klik untuk melihat penjelasan"
                    >
                      {formatDesimal(r, 4)}
                      {terbaik && <span className="ml-1">★</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal penjelasan sel */}
      <AnimatePresence>
        {selAktif && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelAktif(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 max-w-sm w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-3">
                Asal angka r({selAktif.k.kode}) untuk {selAktif.a.nama}
              </h3>
              {selAktif.k.jenis === 'cost' ? (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Biaya/jarak terkecil adalah <strong>{formatNilaiKriteria(selAktif.k.kode, selAktif.mm.min)}</strong>.
                  Nilai {selAktif.a.nama} adalah <strong>{formatNilaiKriteria(selAktif.k.kode, selAktif.x)}</strong>.
                  Maka: <strong className="text-primary-700 dark:text-primary-400">
                    {formatNilaiKriteria(selAktif.k.kode, selAktif.mm.min)} ÷ {formatNilaiKriteria(selAktif.k.kode, selAktif.x)} = {formatDesimal(selAktif.r, 4)}
                  </strong>
                </p>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Nilai terbesar adalah <strong>{formatNilaiKriteria(selAktif.k.kode, selAktif.mm.max)}</strong>.
                  Nilai {selAktif.a.nama} adalah <strong>{formatNilaiKriteria(selAktif.k.kode, selAktif.x)}</strong>.
                  Maka: <strong className="text-primary-700 dark:text-primary-400">
                    {formatNilaiKriteria(selAktif.k.kode, selAktif.x)} ÷ {formatNilaiKriteria(selAktif.k.kode, selAktif.mm.max)} = {formatDesimal(selAktif.r, 4)}
                  </strong>
                </p>
              )}
              <button onClick={() => setSelAktif(null)}
                className="mt-4 w-full bg-primary-700 text-white py-2 rounded-xl font-semibold hover:bg-primary-600 transition-colors">
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Langkah 3: Kalikan Bobot ─────────────────────────────────────────────────
function Langkah3({ alternatif }) {
  const [pilihanRumah, setPilihanRumah] = useState(alternatif[0]?.kode || '')

  const X = hitungMatriksKeputusan(alternatif)
  const R = normalisasi(X)
  const V = hitungNilaiAkhir(R)

  const idx = alternatif.findIndex((a) => a.kode === pilihanRumah)
  const rumah = alternatif[idx] || alternatif[0]
  const rBaris = R[idx >= 0 ? idx : 0]
  const vRumah = V[idx >= 0 ? idx : 0]

  const komponen = KRITERIA.map((k, j) => ({
    ...k,
    r: rBaris[j],
    kontribusi: k.bobot * rBaris[j],
  }))

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah 3: Kalikan Bobot, Lalu Jumlahkan
      </h2>
      <KotakArtinya>
        Setiap nilai r dikalikan bobot kriterianya. Hasil kali semua kriteria dijumlahkan
        menjadi skor akhir V. Skor V yang lebih tinggi = hunian lebih baik secara keseluruhan.
      </KotakArtinya>

      {/* Pilihan rumah */}
      <div className="mt-4 mb-5">
        <label className="text-sm font-medium text-slate-600 dark:text-slate-400 mr-3">
          Pilih hunian yang ingin dijelaskan:
        </label>
        <select
          value={pilihanRumah}
          onChange={(e) => setPilihanRumah(e.target.value)}
          className="text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B]
            text-slate-800 dark:text-slate-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {alternatif.map((a) => (
            <option key={a.kode} value={a.kode}>{a.kode} — {a.nama}</option>
          ))}
        </select>
      </div>

      <div className="table-scroll">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400">Kriteria</th>
              <th className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">Bobot (w)</th>
              <th className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">r</th>
              <th className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">w × r</th>
            </tr>
          </thead>
          <tbody>
            {komponen.map((k) => (
              <tr key={k.kode} className="border-b border-slate-100 dark:border-slate-700">
                <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                  <span className="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded mr-2">
                    {k.kode}
                  </span>
                  {k.nama}
                </td>
                <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">
                  {formatPersen(k.bobot)}
                </td>
                <td className="p-3 text-center font-mono text-primary-700 dark:text-primary-400">
                  {formatDesimal(k.r, 4)}
                </td>
                <td className="p-3 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {formatDesimal(k.kontribusi, 4)}
                </td>
              </tr>
            ))}
            {/* Total */}
            <tr className="bg-primary-50 dark:bg-primary-900/30 font-bold border-t-2 border-primary-200 dark:border-primary-700">
              <td colSpan={3} className="p-3 text-right text-slate-700 dark:text-slate-300">
                V({rumah?.kode}) =
              </td>
              <td className="p-3 text-center text-primary-700 dark:text-primary-400 font-mono text-base">
                {formatDesimal(vRumah, 4)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Contoh kalimat */}
      <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400">
        <strong>Contoh {rumah?.kode}:</strong>{' '}
        {komponen.map((k, i) => `${formatDesimal(k.kontribusi, 4)}`).join(' + ')} = {formatDesimal(vRumah, 4)}
      </div>
    </div>
  )
}

// ─── Langkah 4: Peringkat ─────────────────────────────────────────────────────
function Langkah4({ alternatif }) {
  const X = hitungMatriksKeputusan(alternatif)
  const R = normalisasi(X)
  const V = hitungNilaiAkhir(R)
  const rank = hitungPeringkat(V)

  const urut = alternatif
    .map((a, i) => ({ ...a, v: V[i], rank: rank[i], bintang: V[i] * 5 }))
    .sort((a, b) => a.rank - b.rank)

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah 4: Peringkat
      </h2>
      <KotakArtinya>
        Hunian diurutkan dari skor V tertinggi ke terendah. Skor V tertinggi berarti
        hunian paling sesuai dengan semua kriteria secara keseluruhan.
      </KotakArtinya>

      <div className="mt-6 space-y-3">
        {urut.map((a, idx) => (
          <motion.div
            key={a.kode}
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08, duration: 0.4 }}
            className="flex items-center gap-4 bg-white dark:bg-[#1E293B] rounded-2xl p-4
              shadow-card border border-slate-100 dark:border-slate-700"
          >
            {/* Nomor peringkat */}
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-lg shrink-0
              ${a.rank === 1 ? 'bg-amber-500 text-white' : a.rank === 2 ? 'bg-slate-400 text-white' : a.rank === 3 ? 'bg-amber-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
              {a.rank}
            </div>

            {/* Foto kecil */}
            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
              <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama}
                className="w-full h-full object-cover" alt="" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">{a.nama}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{a.kode}</div>
            </div>

            {/* Skor */}
            <div className="text-right shrink-0">
              <div className="font-mono font-bold text-primary-700 dark:text-primary-400 text-sm">
                V = {formatDesimal(a.v, 4)}
              </div>
              <StarRating nilai={a.bintang} ukuran="sm" label={`Rating ${formatDesimal2(a.bintang)}`} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ─── Kotak Artinya Apa ────────────────────────────────────────────────────────
function KotakArtinya({ children }) {
  const [buka, setBuka] = useState(true)

  return (
    <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mt-3">
      <button
        className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-semibold text-sm w-full text-left"
        onClick={() => setBuka((v) => !v)}
      >
        <Info size={16} /> Artinya apa?
        <span className="ml-auto text-xs">{buka ? '▲' : '▼'}</span>
      </button>
      {buka && (
        <p className="mt-2 text-sm text-blue-700 dark:text-blue-300 leading-relaxed">{children}</p>
      )}
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
const JUDUL_LANGKAH = ['Data Rumah', 'Normalisasi', 'Kalikan Bobot', 'Peringkat']

export default function Perhitungan() {
  const { alternatif } = useData()
  const [langkah, setLangkah] = useState(0)
  const [putar, setPutar] = useState(false)
  const [lihatSemua, setLihatSemua] = useState(false)
  const timerRef = useRef(null)

  // Putar otomatis
  useEffect(() => {
    if (putar) {
      timerRef.current = setInterval(() => {
        setLangkah((prev) => {
          if (prev >= 3) { setPutar(false); return prev }
          return prev + 1
        })
      }, 4000)
    }
    return () => clearInterval(timerRef.current)
  }, [putar])

  if (alternatif.length < 2) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-slate-500 text-lg mb-4">
          Perhitungan memerlukan minimal 2 alternatif hunian.
        </p>
      </div>
    )
  }

  const ISI_LANGKAH = [
    <Langkah1 key={0} alternatif={alternatif} />,
    <Langkah2 key={1} alternatif={alternatif} />,
    <Langkah3 key={2} alternatif={alternatif} />,
    <Langkah4 key={3} alternatif={alternatif} />,
  ]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
        Perhitungan SAW
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        Ikuti langkah demi langkah bagaimana skor akhir V dihitung
      </p>

      {/* Progress stepper */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {JUDUL_LANGKAH.map((j, idx) => (
          <div key={idx} className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLangkah(idx)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors
                ${langkah === idx
                  ? 'bg-primary-700 text-white'
                  : idx < langkah
                  ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
            >
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                ${langkah === idx ? 'bg-white/20' : ''}`}>
                {idx + 1}
              </span>
              {j}
            </button>
            {idx < 3 && <ChevronRight size={14} className="text-slate-300 dark:text-slate-600 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Konten langkah */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 min-h-80 mb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={langkah}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {ISI_LANGKAH[langkah]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Kontrol navigasi */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => setLangkah((p) => Math.max(0, p - 1))}
          disabled={langkah === 0}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
            text-slate-600 dark:text-slate-400 font-semibold text-sm
            hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
        >
          <ChevronLeft size={16} /> Sebelumnya
        </button>

        <button
          onClick={() => setPutar((v) => !v)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors
            ${putar ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-700'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'}`}
        >
          {putar ? <><Pause size={16} /> Berhenti</> : <><Play size={16} /> Putar Otomatis</>}
        </button>

        <button
          onClick={() => setLihatSemua((v) => !v)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
            text-slate-600 dark:text-slate-400 font-semibold text-sm
            hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Eye size={16} /> Lihat semua tabel
        </button>

        <button
          onClick={() => setLangkah((p) => Math.min(3, p + 1))}
          disabled={langkah === 3}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-600
            text-white font-semibold text-sm disabled:opacity-30 transition-colors"
        >
          Selanjutnya <ChevronRight size={16} />
        </button>
      </div>

      {/* Lihat semua tabel */}
      <AnimatePresence>
        {lihatSemua && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-8 overflow-hidden"
          >
            <div className="space-y-8 border-t border-slate-100 dark:border-slate-700 pt-8">
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3">Matriks Keputusan (X)</h3>
                <Langkah1 alternatif={alternatif} />
              </div>
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3">Matriks Normalisasi (R)</h3>
                <Langkah2 alternatif={alternatif} />
              </div>
              <div>
                <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-3">Nilai Berbobot &amp; V</h3>
                <Langkah3 alternatif={alternatif} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
