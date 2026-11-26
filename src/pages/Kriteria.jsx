// src/pages/Kriteria.jsx
// Halaman Kriteria & Bobot: kartu kriteria, grafik donat, tabel skala keamanan

import { motion } from 'motion/react'
import { KRITERIA } from '../data/kriteria.js'
import { SKALA_KEAMANAN, SEMUA_SARANA } from '../lib/keamanan.js'
import { formatPersen } from '../lib/format.js'
import { CheckCircle2, XCircle, TrendingUp, TrendingDown } from 'lucide-react'

// Warna per kriteria untuk grafik donat
const WARNA_KRITERIA = [
  '#0F766E', // B1 teal
  '#3B82F6', // B2 biru
  '#8B5CF6', // B3 ungu
  '#F59E0B', // B4 amber
  '#10B981', // B5 hijau
  '#EF4444', // B6 merah
]

// ─── Grafik Donat (SVG murni) ─────────────────────────────────────────────────
function GrafikDonat() {
  const cx = 100, cy = 100, r = 72, dalam = 44

  // Hitung posisi tiap irisan
  let sudut = -90  // mulai dari atas
  const irisan = KRITERIA.map((k, i) => {
    const persen = k.bobot
    const derajat = persen * 360
    const mulai = sudut
    sudut += derajat

    return { k, i, persen, derajat, mulai, akhir: sudut - 0.5 }
  })

  // Konversi derajat ke koordinat x,y pada lingkaran
  const polar = (cx, cy, r, deg) => {
    const rad = (deg * Math.PI) / 180
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
  }

  // Buat path irisan
  const pathIrisan = ({ mulai, akhir, persen }) => {
    const [x1, y1] = polar(cx, cy, r, mulai)
    const [x2, y2] = polar(cx, cy, r, akhir)
    const [ix1, iy1] = polar(cx, cy, dalam, mulai)
    const [ix2, iy2] = polar(cx, cy, dalam, akhir)
    const longArc = persen > 0.5 ? 1 : 0

    return [
      `M ${ix1} ${iy1}`,
      `L ${x1} ${y1}`,
      `A ${r} ${r} 0 ${longArc} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${dalam} ${dalam} 0 ${longArc} 0 ${ix1} ${iy1}`,
      'Z',
    ].join(' ')
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <svg viewBox="0 0 200 200" className="w-48 h-48 shrink-0" aria-label="Grafik donat bobot kriteria">
        {irisan.map((item) => (
          <motion.path
            key={item.k.kode}
            d={pathIrisan(item)}
            fill={WARNA_KRITERIA[item.i]}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: item.i * 0.1, duration: 0.4 }}
            className="hover:opacity-80 cursor-default transition-opacity"
          >
            <title>{item.k.nama}: {formatPersen(item.k.bobot)}</title>
          </motion.path>
        ))}
        {/* Label tengah */}
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="10" fill="currentColor" className="text-slate-500 dark:text-slate-400">Total</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fontSize="13" fontWeight="bold" fill="currentColor" className="text-slate-800">100%</text>
      </svg>

      {/* Legenda */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-2">
        {KRITERIA.map((k, i) => (
          <div key={k.kode} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: WARNA_KRITERIA[i] }} />
            <span className="text-slate-700 dark:text-slate-300">
              {k.kode} {k.nama}
            </span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 ml-auto">
              {formatPersen(k.bobot)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function Kriteria() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
        Kriteria &amp; Bobot
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">
        6 kriteria penilaian hunian dengan total bobot 100%
      </p>

      {/* Kartu per kriteria */}
      <div className="grid sm:grid-cols-2 gap-4 mb-10">
        {KRITERIA.map((k, i) => (
          <motion.div
            key={k.kode}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.35 }}
            className="bg-white dark:bg-[#1E293B] rounded-2xl p-5 shadow-card border border-slate-100 dark:border-slate-700"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-lg text-white mb-2 inline-block"
                  style={{ background: WARNA_KRITERIA[i] }}>
                  {k.kode}
                </span>
                <h3 className="font-bold text-slate-800 dark:text-slate-100">{k.nama}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{k.keterangan}</p>
              </div>
              <div className="text-right shrink-0 ml-3">
                <div className="text-2xl font-extrabold" style={{ color: WARNA_KRITERIA[i] }}>
                  {formatPersen(k.bobot)}
                </div>
              </div>
            </div>

            {/* Jenis */}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
              {k.jenis === 'benefit'
                ? <span className="flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-lg">
                    <TrendingUp size={12} /> Benefit — semakin besar semakin baik
                  </span>
                : <span className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded-lg">
                    <TrendingDown size={12} /> Cost — semakin kecil semakin baik
                  </span>
              }
            </div>

            {/* Rumus normalisasi */}
            <div className="mt-2 text-xs text-slate-400 dark:text-slate-500 font-mono">
              {k.jenis === 'benefit'
                ? 'r = nilai ÷ nilai_terbesar'
                : 'r = nilai_terkecil ÷ nilai'
              }
            </div>
          </motion.div>
        ))}
      </div>

      {/* Grafik donat */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-10">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-6">Distribusi Bobot</h2>
        <GrafikDonat />
      </div>

      {/* Rumus SAW */}
      <div className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-6 border border-primary-100 dark:border-primary-800 mb-10">
        <h2 className="font-bold text-primary-700 dark:text-primary-400 text-lg mb-3">Rumus Nilai Akhir V</h2>
        <div className="font-mono text-sm text-slate-700 dark:text-slate-300 leading-loose overflow-x-auto">
          V = (0,30 × r₁) + (0,20 × r₂) + (0,20 × r₃) + (0,075 × r₄) + (0,075 × r₅) + (0,15 × r₆)
        </div>
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 grid grid-cols-2 sm:grid-cols-3 gap-1">
          {KRITERIA.map((k, i) => (
            <span key={k.kode}>r{i + 1} = {k.nama}</span>
          ))}
        </div>
      </div>

      {/* Tabel skala keamanan */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Skala Keamanan (B6)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
          Setiap tingkat mencakup semua sarana di tingkat sebelumnya (kumulatif)
        </p>
        <div className="table-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left py-2 pr-4 text-slate-500 font-medium">Tingkat</th>
                <th className="text-left py-2 pr-4 text-slate-500 font-medium">Label</th>
                <th className="text-left py-2 pr-4 text-slate-500 font-medium">Sarana yang Tersedia</th>
                <th className="text-left py-2 text-slate-500 font-medium">Tidak Tersedia</th>
              </tr>
            </thead>
            <tbody>
              {SKALA_KEAMANAN.map((sk) => {
                const tidakAda = SEMUA_SARANA.filter((s) => !sk.sarana.includes(s))
                return (
                  <tr key={sk.tingkat} className="border-b border-slate-50 dark:border-slate-800">
                    <td className="py-3 pr-4 font-bold text-primary-700 dark:text-primary-400">
                      {sk.tingkat}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-300">
                      {sk.label}
                    </td>
                    <td className="py-3 pr-4">
                      {sk.sarana.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1 text-xs text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full mr-1 mb-1">
                          <CheckCircle2 size={10} /> {s}
                        </span>
                      ))}
                    </td>
                    <td className="py-3">
                      {tidakAda.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-600 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full mr-1 mb-1">
                          <XCircle size={10} /> {s}
                        </span>
                      ))}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
