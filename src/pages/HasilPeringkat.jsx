// src/pages/HasilPeringkat.jsx
// Halaman Hasil Peringkat: podium, daftar lengkap, grafik batang bertumpuk, cetak PDF

import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Printer, Award, AlertCircle } from 'lucide-react'
import { useData } from '../App.jsx'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import CountUp from '../components/CountUp.jsx'
import { KRITERIA } from '../data/kriteria.js'
import { formatDesimal, formatDesimal2, formatPersen, formatRupiah, formatM2, formatKm, formatNilaiKriteria } from '../lib/format.js'
import { hitungMatriksKeputusan, normalisasi } from '../lib/saw.js'
import { adalahDataContoh } from '../lib/storage.js'

// Warna tiap kriteria (sama dengan halaman Kriteria)
const WARNA = ['#0F766E','#3B82F6','#8B5CF6','#F59E0B','#10B981','#EF4444']

// ─── Konfeti Sederhana ────────────────────────────────────────────────────────
function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const partikel = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -100,
      w: 6 + Math.random() * 8,
      h: 10 + Math.random() * 6,
      color: ['#F59E0B','#0F766E','#3B82F6','#EF4444','#10B981','#8B5CF6'][Math.floor(Math.random()*6)],
      vy: 1.5 + Math.random() * 2.5,
      vx: (Math.random() - 0.5) * 2,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 6,
      alpha: 1,
    }))

    let frame
    const gambar = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      partikel.forEach((p) => {
        p.y += p.vy
        p.x += p.vx
        p.rot += p.vrot
        if (p.y > canvas.height) p.alpha -= 0.05
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.alpha)
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rot * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      })
      if (partikel.some((p) => p.alpha > 0)) frame = requestAnimationFrame(gambar)
    }

    setTimeout(() => { frame = requestAnimationFrame(gambar) }, 800)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
      aria-hidden="true"
    />
  )
}

// ─── Podium ───────────────────────────────────────────────────────────────────
function Podium({ urut }) {
  if (urut.length < 1) return null
  const [tampil, setTampil] = useState(false)

  useEffect(() => { setTimeout(() => setTampil(true), 100) }, [])

  const tinggi = { 1: 'h-32', 2: 'h-20', 3: 'h-14' }
  const urutan = [urut[1], urut[0], urut[2]].filter(Boolean)  // 2,1,3

  return (
    <div className="relative overflow-hidden print-hidden mb-10">
      {tampil && urut[0] && <Confetti />}
      <div className="flex items-end justify-center gap-4 pt-16 pb-6">
        {urutan.map((a, posIdx) => {
          const rank = a.rank
          return (
            <motion.div
              key={a.kode}
              initial={{ y: 100, opacity: 0 }}
              animate={tampil ? { y: 0, opacity: 1 } : {}}
              transition={{ delay: posIdx * 0.25, duration: 0.5, type: 'spring', stiffness: 120 }}
              className="flex flex-col items-center"
            >
              {/* Foto */}
              <div className={`rounded-2xl overflow-hidden border-4 shadow-lg mb-3
                ${rank === 1 ? 'w-28 h-28 border-amber-400' : 'w-20 h-20 border-slate-300 dark:border-slate-600'}`}>
                <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama}
                  className="w-full h-full object-cover" alt={`Foto ${a.nama}`} />
              </div>

              {/* Medali */}
              <div className={`text-2xl mb-1 ${rank === 1 ? 'scale-125' : ''}`}>
                {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
              </div>

              <div className="text-center mb-2 max-w-24">
                <div className="font-bold text-xs text-slate-800 dark:text-slate-200 leading-tight">{a.nama}</div>
                <div className="font-mono text-primary-700 dark:text-primary-400 text-xs mt-0.5">
                  V = {formatDesimal(a.v, 4)}
                </div>
              </div>

              {/* Podium blok */}
              <div className={`w-24 ${tinggi[rank] || 'h-10'} rounded-t-xl flex items-center justify-center font-extrabold text-2xl text-white
                ${rank === 1 ? 'bg-amber-500' : rank === 2 ? 'bg-slate-400' : 'bg-amber-700'}`}>
                #{rank}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Grafik Batang Bertumpuk ──────────────────────────────────────────────────
function GrafikBatangBertumpuk({ hasil }) {
  const X = hitungMatriksKeputusan(hasil.detail.map((d) => hasil.detail.find((x) => x.kode === d.kode)))
  // Gunakan detail yang sudah ada komponenV
  const urut = hasil.detailUrut

  return (
    <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
      <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-2">
        Kontribusi Tiap Kriteria terhadap Skor V
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
        Tiap warna menunjukkan berapa besar sumbangan satu kriteria ke total skor V
      </p>

      {/* Legenda */}
      <div className="flex flex-wrap gap-3 mb-5">
        {KRITERIA.map((k, i) => (
          <span key={k.kode} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: WARNA[i] }} />
            {k.kode} {k.nama} ({formatPersen(k.bobot)})
          </span>
        ))}
      </div>

      <div className="space-y-4">
        {urut.map((a) => (
          <div key={a.kode} className="flex items-center gap-3">
            <div className="w-28 shrink-0">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{a.nama}</div>
              <div className="text-xs text-slate-400 font-mono">{formatDesimal(a.v, 4)}</div>
            </div>

            <div className="flex-1 h-7 flex rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700">
              {a.komponenV.map((k, j) => (
                <motion.div
                  key={k.kode}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(k.kontribusi / a.v) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: j * 0.05, ease: 'easeOut' }}
                  className="h-full relative group transition-all"
                  style={{ background: WARNA[j], minWidth: k.kontribusi > 0 ? 2 : 0 }}
                  title={`${k.nama}: ${formatDesimal(k.kontribusi, 4)}`}
                />
              ))}
            </div>

            <div className="text-xs font-semibold text-primary-700 dark:text-primary-400 font-mono w-12 text-right shrink-0">
              #{a.peringkat}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function HasilPeringkat() {
  const { alternatif, hasil } = useData()
  const isContoh = adalahDataContoh(alternatif)
  const tglCetak = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

  if (!hasil || alternatif.length < 2) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <AlertCircle size={48} className="text-amber-500 mx-auto mb-4" />
        <p className="text-slate-600 dark:text-slate-400 text-lg font-semibold">
          Peringkat memerlukan minimal 2 alternatif hunian
        </p>
      </div>
    )
  }

  const urut = hasil.detailUrut

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header cetak */}
      <div className="hidden print:block mb-8 text-center border-b pb-4">
        <h1 className="text-2xl font-bold">SPK Pemilihan Rumah atau Hunian</h1>
        <p className="text-sm">Kelompok 3 &bull; Metode SAW &bull; Dicetak: {tglCetak}</p>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">Hasil Peringkat</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Peringkat berdasarkan metode SAW
          </p>
          {isContoh && (
            <div className="mt-2 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30
              border border-amber-200 dark:border-amber-700 rounded-xl px-3 py-1 w-fit">
              Data contoh, bukan hasil survei
            </div>
          )}
        </div>

        {/* Tombol cetak */}
        <button
          onClick={() => window.print()}
          className="no-print flex items-center gap-2 bg-primary-700 hover:bg-primary-600 text-white
            font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm shadow-md"
        >
          <Printer size={16} /> Cetak / Simpan PDF
        </button>
      </div>

      {/* Podium */}
      <Podium urut={urut.slice(0, 3)} />

      {/* Grafik batang bertumpuk */}
      <GrafikBatangBertumpuk hasil={hasil} />

      {/* Daftar peringkat lengkap */}
      <div className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
        <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">
          Daftar Peringkat Lengkap
        </h2>

        <div className="table-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700 text-slate-500 font-medium">
                <th className="text-left py-2 pr-3">Peringkat</th>
                <th className="text-left py-2 pr-3">Hunian</th>
                {KRITERIA.map((k) => (
                  <th key={k.kode} className="py-2 pr-3 text-center whitespace-nowrap">r({k.kode})</th>
                ))}
                <th className="py-2 pr-3 text-center">Skor V</th>
                <th className="py-2 text-center">Rating Hasil</th>
              </tr>
            </thead>
            <tbody>
              {urut.map((a) => (
                <tr key={a.kode} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3 pr-3">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-bold text-sm
                      ${a.peringkat === 1 ? 'bg-amber-500 text-white'
                        : a.peringkat === 2 ? 'bg-slate-400 text-white'
                        : a.peringkat === 3 ? 'bg-amber-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>
                      {a.peringkat}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">{a.nama}</div>
                    <div className="text-xs text-slate-400">{a.kode}</div>
                  </td>
                  {a.r.map((r, j) => (
                    <td key={j} className="py-3 pr-3 text-center font-mono text-xs text-slate-600 dark:text-slate-400">
                      {formatDesimal(r, 4)}
                    </td>
                  ))}
                  <td className="py-3 pr-3 text-center font-mono font-bold text-primary-700 dark:text-primary-400">
                    <CountUp nilai={a.v} format={(n) => formatDesimal(n, 4)} />
                  </td>
                  <td className="py-3 text-center">
                    <div className="flex flex-col items-center gap-0.5">
                      <StarRating nilai={a.ratingBintang} ukuran="sm" label={`Rating ${formatDesimal2(a.ratingBintang)}`} />
                      <span className="text-xs text-amber-500 font-semibold">{formatDesimal2(a.ratingBintang)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kesimpulan */}
      <div className="bg-primary-50 dark:bg-primary-900/30 rounded-2xl p-6 border border-primary-100 dark:border-primary-800 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <Award size={24} className="text-amber-500" />
          <h2 className="font-bold text-primary-700 dark:text-primary-400 text-lg">Kesimpulan</h2>
        </div>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          Berdasarkan perhitungan metode SAW dengan {KRITERIA.length} kriteria,{' '}
          <strong className="text-primary-700 dark:text-primary-400">{urut[0]?.nama}</strong> ({urut[0]?.kode}) mendapatkan
          skor V tertinggi yaitu <strong>{formatDesimal(urut[0]?.v, 4)}</strong> dan menjadi
          rekomendasi hunian terbaik. Urutan lengkap:{' '}
          {urut.map((a, i) => (
            <span key={a.kode}>
              <strong>{a.nama}</strong> (V={formatDesimal(a.v, 4)})
              {i < urut.length - 1 ? ' → ' : '.'}
            </span>
          ))}
        </p>
      </div>

      {/* Bagian cetak: matriks X lengkap */}
      <div className="hidden print:block print-break-before">
        <h2 className="text-lg font-bold mb-3">Matriks Keputusan (X)</h2>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="border p-2 text-left">Hunian</th>
              {KRITERIA.map((k) => (
                <th key={k.kode} className="border p-2 text-center">{k.kode}<br/>{k.nama}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatif.map((a) => (
              <tr key={a.kode}>
                <td className="border p-2 font-semibold">{a.kode} {a.nama}</td>
                {[a.b1, a.b2, a.b3, a.b4, a.b5, a.b6].map((v, j) => (
                  <td key={j} className="border p-2 text-center">{formatNilaiKriteria(KRITERIA[j].kode, v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="text-lg font-bold mt-6 mb-3">Matriks Normalisasi (R) &amp; Nilai Akhir V</h2>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="border p-2 text-left">Hunian</th>
              {KRITERIA.map((k) => (
                <th key={k.kode} className="border p-2 text-center">r({k.kode})</th>
              ))}
              <th className="border p-2 text-center">V</th>
              <th className="border p-2 text-center">Peringkat</th>
            </tr>
          </thead>
          <tbody>
            {urut.map((a) => (
              <tr key={a.kode}>
                <td className="border p-2 font-semibold">{a.kode} {a.nama}</td>
                {a.r.map((r, j) => (
                  <td key={j} className="border p-2 text-center font-mono">{formatDesimal(r, 4)}</td>
                ))}
                <td className="border p-2 text-center font-mono font-bold">{formatDesimal(a.v, 4)}</td>
                <td className="border p-2 text-center font-bold">{a.peringkat}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
