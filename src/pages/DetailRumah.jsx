// src/pages/DetailRumah.jsx
// Halaman detail satu rumah: foto, data, perbandingan luas, keamanan, kelebihan/kekurangan, rincian V

import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Shield, CheckCircle2, XCircle, TrendingUp, ChevronRight } from 'lucide-react'
import { useData } from '../App.jsx'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import { SKALA_KEAMANAN, SEMUA_SARANA, getKeamanan } from '../lib/keamanan.js'
import { KRITERIA } from '../data/kriteria.js'
import { formatRupiah, formatM2, formatKm, formatDesimal, formatDesimal2, formatPersen } from '../lib/format.js'

export default function DetailRumah() {
  const { kode } = useParams()
  const navigate = useNavigate()
  const { alternatif, hasil } = useData()

  const rumah = alternatif.find((a) => a.kode === kode)
  const detail = hasil?.detail?.find((d) => d.kode === kode)

  if (!rumah) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-slate-500 text-lg mb-4">Hunian tidak ditemukan.</p>
        <Link to="/daftar" className="text-primary-700 hover:underline">Kembali ke daftar</Link>
      </div>
    )
  }

  const infoKeamanan = getKeamanan(rumah.b6)

  // Kelebihan: r ≥ 0.80, Kekurangan: r ≤ 0.40
  const kelebihan   = detail?.komponenV?.filter((k) => k.r >= 0.80) || []
  const kekurangan  = detail?.komponenV?.filter((k) => k.r <= 0.40) || []

  // Luas terbesar dari semua alternatif (untuk bar proporsional)
  const maksBangunan = Math.max(...alternatif.map((a) => a.b2))
  const maksLahan    = Math.max(...alternatif.map((a) => a.b5))
  const maksParkir   = Math.max(...alternatif.map((a) => a.b4), 1)

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Tombol kembali */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-primary-700 dark:hover:text-primary-400
          transition-colors mb-6 text-sm font-medium"
      >
        <ArrowLeft size={16} /> Kembali
      </button>

      {/* Badge & judul */}
      <div className="flex items-start gap-4 mb-6">
        <span className="bg-primary-700 text-white text-sm font-bold px-3 py-1 rounded-lg shrink-0">
          {rumah.kode}
        </span>
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
            {rumah.nama}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{rumah.keterangan}</p>
        </div>
        {detail?.peringkat && (
          <div className="ml-auto shrink-0 text-center">
            <div className="text-3xl font-extrabold text-amber-500">#{detail.peringkat}</div>
            <div className="text-xs text-slate-500">Peringkat</div>
          </div>
        )}
      </div>

      {/* Galeri foto */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="rounded-2xl overflow-hidden h-56 sm:h-72 shadow-card">
          <RumahGambar src={rumah.foto1} kode={rumah.kode} namaRumah={rumah.nama}
            className="w-full h-full object-cover" alt={`Eksterior ${rumah.nama}`} />
        </div>
        <div className="rounded-2xl overflow-hidden h-56 sm:h-72 shadow-card">
          <RumahGambar src={rumah.foto2} kode={rumah.kode} namaRumah={`${rumah.nama} - Interior`}
            className="w-full h-full object-cover" alt={`Interior ${rumah.nama}`} />
        </div>
      </div>
      <p className="text-xs text-slate-400 text-center mb-8 italic">Ilustrasi buatan AI</p>

      {/* Rating hasil */}
      {detail && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-50 dark:bg-primary-900/30 rounded-2xl p-5 mb-8 flex flex-wrap items-center gap-6
            border border-primary-100 dark:border-primary-800"
        >
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Skor V</div>
            <div className="text-3xl font-extrabold text-primary-700 dark:text-primary-400">
              {formatDesimal(detail.v, 4)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">Rating Hasil (V × 5)</div>
            <div className="flex items-center gap-2">
              <StarRating nilai={detail.ratingBintang} ukuran="lg" animasi
                label={`Rating hasil ${formatDesimal2(detail.ratingBintang)}`} />
              <span className="text-lg font-bold text-amber-500">{formatDesimal2(detail.ratingBintang)}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Kelebihan & Kekurangan */}
      {detail && (
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 border border-green-100 dark:border-green-800">
            <h3 className="font-bold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
              <CheckCircle2 size={18} /> Kelebihan (r ≥ 0,80)
            </h3>
            {kelebihan.length === 0 ? (
              <p className="text-sm text-slate-400">Tidak ada kriteria unggulan</p>
            ) : (
              <ul className="space-y-1">
                {kelebihan.map((k) => (
                  <li key={k.kode} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{k.nama}</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      r = {formatDesimal(k.r, 4)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-5 border border-red-100 dark:border-red-800">
            <h3 className="font-bold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
              <XCircle size={18} /> Kekurangan (r ≤ 0,40)
            </h3>
            {kekurangan.length === 0 ? (
              <p className="text-sm text-slate-400">Tidak ada kriteria lemah</p>
            ) : (
              <ul className="space-y-1">
                {kekurangan.map((k) => (
                  <li key={k.kode} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{k.nama}</span>
                    <span className="font-semibold text-red-500 dark:text-red-400">
                      r = {formatDesimal(k.r, 4)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Data asli */}
      <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Data Asli</h2>
        <div className="table-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left py-2 pr-4 text-slate-500 font-medium">Kriteria</th>
                <th className="text-left py-2 pr-4 text-slate-500 font-medium">Nilai</th>
                {detail && <th className="text-left py-2 text-slate-500 font-medium">r (Normalisasi)</th>}
              </tr>
            </thead>
            <tbody>
              {KRITERIA.map((k, j) => {
                const nilaiArr = [rumah.b1, rumah.b2, rumah.b3, rumah.b4, rumah.b5, rumah.b6]
                const nilai = nilaiArr[j]
                const nilaiFormat = (() => {
                  switch (k.kode) {
                    case 'B1': return formatRupiah(nilai)
                    case 'B2': return formatM2(nilai)
                    case 'B3': return formatKm(nilai)
                    case 'B4': return formatM2(nilai)
                    case 'B5': return formatM2(nilai)
                    case 'B6': return `Tingkat ${nilai} — ${getKeamanan(nilai).label}`
                    default: return nilai
                  }
                })()

                return (
                  <tr key={k.kode} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-4 font-medium text-slate-700 dark:text-slate-300">
                      <span className="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded mr-2">
                        {k.kode}
                      </span>
                      {k.nama}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{nilaiFormat}</td>
                    {detail && (
                      <td className="py-2.5 font-mono text-primary-700 dark:text-primary-400">
                        {formatDesimal(detail.r[j], 4)}
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Perbandingan visual luas */}
      <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Perbandingan Luas</h2>
        {[
          { label: 'Luas Bangunan', nilai: rumah.b2, maks: maksBangunan, warna: 'bg-primary-500', satuan: 'm²' },
          { label: 'Luas Lahan',    nilai: rumah.b5, maks: maksLahan,    warna: 'bg-green-500',   satuan: 'm²' },
          { label: 'Luas Parkir',   nilai: rumah.b4, maks: maksParkir,   warna: 'bg-amber-500',   satuan: 'm²' },
        ].map((item) => (
          <div key={item.label} className="mb-5">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-slate-600 dark:text-slate-400 font-medium">{item.label}</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{item.nilai} {item.satuan}</span>
            </div>
            <div className="h-5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${(item.nilai / item.maks) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`h-full ${item.warna} rounded-full`}
              />
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Maks di semua hunian: {item.maks} m²
            </div>
          </div>
        ))}
      </section>

      {/* Kartu keamanan */}
      <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
          <Shield size={20} className="text-primary-600" /> Keamanan
        </h2>
        <div className="flex flex-wrap items-start gap-4">
          <div className="bg-primary-50 dark:bg-primary-900/30 rounded-xl px-5 py-4 border border-primary-100 dark:border-primary-800">
            <div className="text-3xl font-extrabold text-primary-700 dark:text-primary-400 mb-1">
              Tingkat {rumah.b6}
            </div>
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">{infoKeamanan.label}</div>
            <StarRating nilai={rumah.b6} maks={5} ukuran="md" label={`Keamanan tingkat ${rumah.b6}`} />
          </div>

          <div className="flex-1 min-w-48">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 font-medium">Sarana keamanan:</p>
            <ul className="space-y-2">
              {SEMUA_SARANA.map((s) => {
                const ada = infoKeamanan.sarana.includes(s)
                return (
                  <li key={s} className={`flex items-center gap-2 text-sm
                    ${ada ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600 line-through'}`}>
                    {ada
                      ? <CheckCircle2 size={15} className="text-green-500 shrink-0" />
                      : <XCircle size={15} className="text-slate-300 shrink-0" />
                    }
                    {s}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Rincian perhitungan V */}
      {detail && (
        <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-600" /> Rincian Perhitungan V
          </h2>
          <div className="table-scroll">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-500 font-medium">
                  <th className="text-left py-2 pr-3">Kriteria</th>
                  <th className="text-right py-2 pr-3">Bobot</th>
                  <th className="text-right py-2 pr-3">r</th>
                  <th className="text-right py-2">Bobot × r</th>
                </tr>
              </thead>
              <tbody>
                {detail.komponenV.map((k) => (
                  <tr key={k.kode} className="border-b border-slate-50 dark:border-slate-800">
                    <td className="py-2.5 pr-3 font-medium text-slate-700 dark:text-slate-300">
                      <span className="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded mr-2">
                        {k.kode}
                      </span>
                      {k.nama}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-slate-600 dark:text-slate-400 font-mono">
                      {formatPersen(k.bobot)}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-primary-700 dark:text-primary-400">
                      {formatDesimal(k.r, 4)}
                    </td>
                    <td className="py-2.5 text-right font-mono text-slate-700 dark:text-slate-300">
                      {formatDesimal(k.kontribusi, 4)}
                    </td>
                  </tr>
                ))}
                {/* Total */}
                <tr className="bg-primary-50 dark:bg-primary-900/30 font-bold">
                  <td colSpan={3} className="py-3 pr-3 text-right text-slate-700 dark:text-slate-300">
                    Total V =
                  </td>
                  <td className="py-3 text-right text-primary-700 dark:text-primary-400 font-mono text-base">
                    {formatDesimal(detail.v, 4)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Penjelasan rumus */}
          <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm text-slate-600 dark:text-slate-400">
            <strong>Rumus:</strong> V = {detail.komponenV.map((k) =>
              `(${formatPersen(k.bobot)} × ${formatDesimal(k.r, 4)})`
            ).join(' + ')} = {formatDesimal(detail.v, 4)}
          </div>
        </section>
      )}

      {/* Navigasi ke halaman lain */}
      <div className="flex justify-between pt-4">
        <Link to="/daftar" className="flex items-center gap-2 text-slate-500 hover:text-primary-700 text-sm font-medium transition-colors">
          <ArrowLeft size={16} /> Daftar Rumah
        </Link>
        <Link to="/perhitungan" className="flex items-center gap-2 text-primary-700 dark:text-primary-400 hover:text-primary-800 text-sm font-medium transition-colors">
          Lihat Perhitungan <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  )
}
