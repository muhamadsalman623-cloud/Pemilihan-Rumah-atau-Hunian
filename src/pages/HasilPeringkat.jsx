// src/pages/HasilPeringkat.jsx
// Halaman Hasil Peringkat: pilihan metode, podium, grafik V, grafik bertumpuk (SAW), dan laporan lengkap PDF

import { useRef, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Printer, Award, AlertTriangle } from 'lucide-react'
import { useData } from '../App.jsx'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import CountUp from '../components/CountUp.jsx'
import PilihMetode from '../components/PilihMetode.jsx'
import BannerDataKosong from '../components/BannerDataKosong.jsx'
import { getWarnaKriteria } from './Kriteria.jsx'
import { getInfoMetode } from '../lib/spk.js'
import { SKALA_KEAMANAN } from '../lib/keamanan.js'
import { getNilaiAlternatif } from '../data/kriteria.js'
import { formatDesimal, formatDesimal2, formatPersen, formatNilaiKriteria } from '../lib/format.js'
import { adalahDataContoh } from '../lib/storage.js'

// ─── Konfeti Sederhana ────────────────────────────────────────────────────────
function Confetti() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    const partikel = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -100,
      w: 6 + Math.random() * 7,
      h: 9 + Math.random() * 6,
      color: ['#F59E0B', '#0F766E', '#3B82F6', '#EF4444', '#10B981', '#8B5CF6'][Math.floor(Math.random() * 6)],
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

    const timer = setTimeout(() => { frame = requestAnimationFrame(gambar) }, 600)
    return () => { clearTimeout(timer); cancelAnimationFrame(frame) }
  }, [])

  return (
    <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full z-10 no-print" aria-hidden="true" />
  )
}

// ─── Podium ───────────────────────────────────────────────────────────────────
function Podium({ urut }) {
  const [tampil, setTampil] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setTampil(true), 100)
    return () => clearTimeout(t)
  }, [])

  if (urut.length < 1) return null

  const podiumItems = [
    urut[1] && { data: urut[1], tinggi: 'h-24', warna: 'bg-slate-400', label: '#2', delay: 0.2 },
    urut[0] && { data: urut[0], tinggi: 'h-32', warna: 'bg-amber-500', label: '#1', delay: 0.4 },
    urut[2] && { data: urut[2], tinggi: 'h-16', warna: 'bg-amber-700', label: '#3', delay: 0.1 },
  ].filter(Boolean)

  return (
    <div className="flex items-end justify-center gap-4 py-6">
      {podiumItems.map((item) => (
        <motion.div
          key={item.data.kode}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: tampil ? 1 : 0, y: tampil ? 0 : 24 }}
          transition={{ delay: item.delay, duration: 0.4 }}
          className="flex flex-col items-center w-28 sm:w-36"
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-lg mb-2">
            <RumahGambar src={item.data.foto1} kode={item.data.kode} namaRumah={item.data.nama} className="w-full h-full object-cover" alt="" />
          </div>
          <p className="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm text-center leading-tight mb-1">
            {item.data.nama}
          </p>
          <p className="text-xs font-mono text-primary-700 dark:text-primary-400 mb-2">
            {formatDesimal(item.data.v, 4)}
          </p>
          <div className={`w-full ${item.tinggi} ${item.warna} rounded-t-xl flex items-center justify-center text-white font-extrabold text-xl shadow-inner`}>
            {item.label}
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ─── Grafik Batang Nilai V (untuk semua metode) ───────────────────────────────
function GrafikBatangV({ detailUrut }) {
  const vMaks = Math.max(...detailUrut.map((d) => d.v), 0.0001)
  return (
    <div className="space-y-3">
      {detailUrut.map((d, idx) => {
        const lebar = Math.max(0, (d.v / vMaks) * 100)
        return (
          <div key={d.kode}>
            <div className="flex justify-between text-xs sm:text-sm mb-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                #{d.peringkat} {d.kode} — {d.nama}
              </span>
              <span className="font-mono font-bold text-primary-700 dark:text-primary-400">
                V = {formatDesimal(d.v, 4)}
              </span>
            </div>
            <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${lebar}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className="h-full rounded-full"
                style={{ background: d.peringkat === 1 ? '#F59E0B' : '#0F766E' }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Grafik Bertumpuk Sumbangan Kriteria (khusus SAW) ─────────────────────────
function GrafikBertumpukSAW({ detailUrut, kriteria }) {
  const vMaks = Math.max(...detailUrut.map((d) => d.v), 0.0001)
  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4">
        {kriteria.map((k, i) => (
          <span key={k.kode} className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ background: getWarnaKriteria(i) }} />
            {k.kode} {k.nama}
          </span>
        ))}
      </div>
      <div className="space-y-3">
        {detailUrut.map((d) => (
          <div key={d.kode}>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{d.kode} {d.nama}</span>
              <span className="font-mono text-slate-600 dark:text-slate-400">{formatDesimal(d.v, 4)}</span>
            </div>
            <div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
              {d.komponenV.map((komp, j) => {
                const persen = (komp.kontribusi / vMaks) * 100
                return (
                  <div
                    key={komp.kode}
                    style={{ width: `${persen}%`, background: getWarnaKriteria(j) }}
                    className="h-full"
                    title={`${komp.kode} (${komp.nama}): ${formatDesimal(komp.kontribusi, 4)}`}
                  />
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Rincian Rumus Hitungan V tiap Rumah untuk Laporan Cetak ──────────────────
function RincianRumusLaporan({ metode, alternatif, kriteria, hasil }) {
  return (
    <div className="space-y-2 text-xs">
      {alternatif.map((a, i) => {
        if (metode === 'SAW') {
          const d = hasil.detail[i]
          const suku = d.komponenV.map((k) => `(${formatDesimal(k.bobot, 3)} × ${formatDesimal(k.r, 4)})`).join(' + ')
          return (
            <div key={a.kode} className="p-2.5 border border-slate-200 rounded-lg">
              <strong>{a.kode} ({a.nama}):</strong> V = {suku} = <strong>{formatDesimal(d.v, 4)}</strong>
            </div>
          )
        }
        if (metode === 'WP') {
          const sukuS = kriteria
            .map((k, j) => {
              const x = getNilaiAlternatif(a, k.kode)
              const p = hasil.pangkat[j]
              return `${x}^(${formatDesimal(p, 3)})`
            })
            .join(' × ')
          return (
            <div key={a.kode} className="p-2.5 border border-slate-200 rounded-lg">
              <strong>{a.kode} ({a.nama}):</strong> S = {sukuS} = {formatDesimal(hasil.S[i], 4)};{' '}
              V = {formatDesimal(hasil.S[i], 4)} / {formatDesimal(hasil.totalS, 4)} = <strong>{formatDesimal(hasil.V[i], 4)}</strong>
            </div>
          )
        }
        // TOPSIS
        return (
          <div key={a.kode} className="p-2.5 border border-slate-200 rounded-lg">
            <strong>{a.kode} ({a.nama}):</strong> D+ = {formatDesimal(hasil.dPositif[i], 4)}, D- = {formatDesimal(hasil.dNegatif[i], 4)};{' '}
            V = {formatDesimal(hasil.dNegatif[i], 4)} / ({formatDesimal(hasil.dNegatif[i], 4)} + {formatDesimal(hasil.dPositif[i], 4)}) = <strong>{formatDesimal(hasil.V[i], 4)}</strong>
          </div>
        )
      })}
    </div>
  )
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function HasilPeringkat() {
  const { alternatif, kriteria, metode, hasil, dataKosong } = useData()
  const isContoh = adalahDataContoh(alternatif)
  const infoMetode = getInfoMetode(metode)
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const kriteriaSkala = kriteria.filter((k) => k.tipeIsian === 'skala')
  const juara = hasil?.detailUrut?.[0]

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 print-container">
      {/* Header Layar */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-1">
            Hasil Peringkat ({infoMetode.nama})
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {infoMetode.namaLengkap} &bull; {alternatif.length} hunian, {kriteria.length} kriteria
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PilihMetode />
          {hasil && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-800 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors shadow-sm"
            >
              <Printer size={16} /> Cetak / Simpan PDF
            </button>
          )}
        </div>
      </div>

      <BannerDataKosong dataKosong={dataKosong} />

      {hasil && (
        <>
          {/* Peringatan WP jika ada nilai Benefit = 0 */}
          {metode === 'WP' && hasil.adaBenefitNol && (
            <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-2xl p-4 mb-6 flex gap-3 text-sm text-amber-900 dark:text-amber-200">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Peringatan WP:</strong>{' '}
                {hasil.rumahBenefitNol.map((r) => `${r.kode} (${r.nama}) memiliki nilai 0 pada ${r.kriteriaNol.join(', ')}, sehingga vektor S rumah tersebut menjadi 0`).join('; ')}.
              </div>
            </div>
          )}

          {/* Tampilan Layar: Podium & Juara */}
          <div className="no-print">
            {juara && (
              <div className="relative overflow-hidden bg-gradient-to-br from-primary-800 to-slate-900 rounded-2xl p-6 sm:p-8 text-white mb-8 shadow-xl">
                <Confetti />
                <div className="relative z-20 flex flex-wrap items-center justify-between gap-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-amber-400/30">
                      <Award size={14} /> Rekomendasi Terbaik ({infoMetode.nama})
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold mb-1">
                      {juara.kode} — {juara.nama}
                    </h2>
                    <p className="text-primary-200 text-sm mb-4">{juara.keterangan}</p>
                    <div className="flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-xs text-primary-200 block">Nilai V</span>
                        <span className="text-2xl font-extrabold text-amber-400 font-mono">
                          <CountUp nilai={juara.v} format={(n) => formatDesimal(n, 4)} />
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-primary-200 block">
                          Rating {hasil.ratingRelatifJuara ? '(relatif terhadap juara)' : '(V × 5)'}
                        </span>
                        <div className="flex items-center gap-2">
                          <StarRating nilai={juara.ratingBintang} ukuran="md" animasi />
                          <span className="font-bold text-amber-300">{formatDesimal2(juara.ratingBintang)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700 mb-8">
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg text-center mb-2">
                Podium 3 Besar
              </h2>
              <Podium urut={hasil.detailUrut} />
            </section>

            {/* Grafik Layar */}
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700 mb-8">
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">
                Grafik Nilai Preferensi (V) — Metode {infoMetode.nama}
              </h2>
              <GrafikBatangV detailUrut={hasil.detailUrut} />
            </section>

            {metode === 'SAW' && (
              <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700 mb-8">
                <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">
                  Sumbangan Nilai per Kriteria (SAW)
                </h2>
                <GrafikBertumpukSAW detailUrut={hasil.detailUrut} kriteria={kriteria} />
              </section>
            )}
          </div>

          {/* ─── LAPORAN LENGKAP (TAMPIL DI CETAK PDF & RINGKAS DI LAYAR) ─── */}
          <div className="space-y-6">
            {/* 1-4: Judul, Kelompok 3, Tanggal, Metode Terpilih */}
            <section className="hidden print:block border-b-2 border-slate-800 pb-4 mb-4">
              <h1 className="text-2xl font-extrabold text-slate-900">
                Laporan Hasil SPK Pemilihan Rumah atau Hunian
              </h1>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-700 mt-2">
                <span><strong>Kelompok 3</strong> {isContoh ? '(Data Contoh)' : ''}</span>
                <span>Tanggal: {tanggalCetak}</span>
                <span>Metode Terpilih: <strong>{infoMetode.namaLengkap}</strong></span>
              </div>
            </section>

            {/* 5: Daftar Alternatif */}
            <section className="hidden print:block">
              <h2 className="font-bold text-base mb-2">1. Daftar Alternatif Hunian</h2>
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Hunian</th>
                    <th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {alternatif.map((a) => (
                    <tr key={a.kode}>
                      <td className="font-bold">{a.kode}</td>
                      <td>{a.nama}</td>
                      <td>{a.keterangan || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* 6: Tabel Kriteria dan Bobot */}
            <section className="hidden print:block">
              <h2 className="font-bold text-base mb-2">2. Tabel Kriteria dan Bobot</h2>
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Kriteria</th>
                    <th>Jenis</th>
                    <th>Satuan</th>
                    <th>Bobot</th>
                  </tr>
                </thead>
                <tbody>
                  {kriteria.map((k) => (
                    <tr key={k.kode}>
                      <td className="font-bold">{k.kode}</td>
                      <td>{k.nama}</td>
                      <td className="capitalize">{k.jenis}</td>
                      <td>{k.satuan}</td>
                      <td>{formatPersen(k.bobot)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* 7: Tabel Skala untuk tiap kriteria skala */}
            {kriteriaSkala.length > 0 && (
              <section className="hidden print:block">
                <h2 className="font-bold text-base mb-2">3. Tabel Skala Penilaian</h2>
                {kriteriaSkala.map((k) => (
                  <div key={k.kode} className="mb-3">
                    <p className="text-xs font-semibold mb-1">{k.kode} — {k.nama}</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Tingkat</th>
                          <th>Label</th>
                          {k.kode === 'B6' && <th>Sarana Keamanan</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {(k.kode === 'B6' ? SKALA_KEAMANAN : k.skalaLabel || []).map((s) => (
                          <tr key={s.tingkat}>
                            <td>{s.tingkat}</td>
                            <td>{s.label}</td>
                            {k.kode === 'B6' && <td>{s.sarana.join(', ')}</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </section>
            )}

            {/* 8: Matriks Keputusan X */}
            <section className="hidden print:block">
              <h2 className="font-bold text-base mb-2">4. Matriks Keputusan (X)</h2>
              <table>
                <thead>
                  <tr>
                    <th>Alternatif</th>
                    {kriteria.map((k) => <th key={k.kode}>{k.kode}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {alternatif.map((a) => (
                    <tr key={a.kode}>
                      <td className="font-semibold">{a.kode} {a.nama}</td>
                      {kriteria.map((k) => (
                        <td key={k.kode}>{formatNilaiKriteria(k, getNilaiAlternatif(a, k.kode))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* 9: Tabel Antara sesuai metode */}
            <section className="hidden print:block space-y-4">
              <h2 className="font-bold text-base">5. Tabel Perhitungan Antara ({infoMetode.nama})</h2>
              {metode === 'SAW' && (
                <>
                  <div>
                    <p className="text-xs font-semibold mb-1">Matriks Normalisasi (R)</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Alternatif</th>
                          {kriteria.map((k) => <th key={k.kode}>{k.kode}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {alternatif.map((a, i) => (
                          <tr key={a.kode}>
                            <td>{a.kode} {a.nama}</td>
                            {hasil.R[i].map((r, j) => <td key={j}>{formatDesimal(r, 4)}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-1">Nilai Berbobot (w × r)</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Alternatif</th>
                          {kriteria.map((k) => <th key={k.kode}>{k.kode}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {hasil.detail.map((d) => (
                          <tr key={d.kode}>
                            <td>{d.kode} {d.nama}</td>
                            {d.komponenV.map((k) => <td key={k.kode}>{formatDesimal(k.kontribusi, 4)}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {metode === 'WP' && (
                <div>
                  <p className="text-xs font-semibold mb-1">Bobot Pangkat, Vektor S, dan Vektor V</p>
                  <table>
                    <thead>
                      <tr>
                        <th>Alternatif</th>
                        {kriteria.map((k) => <th key={k.kode}>{k.kode}^w</th>)}
                        <th>Vektor S</th>
                        <th>Vektor V</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alternatif.map((a, i) => (
                        <tr key={a.kode}>
                          <td>{a.kode} {a.nama}</td>
                          {hasil.faktor[i].map((f, j) => <td key={j}>{formatDesimal(f, 4)}</td>)}
                          <td>{formatDesimal(hasil.S[i], 4)}</td>
                          <td className="font-bold">{formatDesimal(hasil.V[i], 4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {metode === 'TOPSIS' && (
                <>
                  <div>
                    <p className="text-xs font-semibold mb-1">Matriks Normalisasi (R)</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Alternatif</th>
                          {kriteria.map((k) => <th key={k.kode}>{k.kode}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {alternatif.map((a, i) => (
                          <tr key={a.kode}>
                            <td>{a.kode} {a.nama}</td>
                            {hasil.R[i].map((r, j) => <td key={j}>{formatDesimal(r, 4)}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-1">Matriks Terbobot (Y) &amp; Solusi Ideal (A+, A-)</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Alternatif</th>
                          {kriteria.map((k) => <th key={k.kode}>{k.kode}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {alternatif.map((a, i) => (
                          <tr key={a.kode}>
                            <td>{a.kode} {a.nama}</td>
                            {hasil.Y[i].map((y, j) => <td key={j}>{formatDesimal(y, 4)}</td>)}
                          </tr>
                        ))}
                        <tr>
                          <td className="font-bold">A+ (Ideal Positif)</td>
                          {hasil.idealPositif.map((v, j) => <td key={j}>{formatDesimal(v, 4)}</td>)}
                        </tr>
                        <tr>
                          <td className="font-bold">A- (Ideal Negatif)</td>
                          {hasil.idealNegatif.map((v, j) => <td key={j}>{formatDesimal(v, 4)}</td>)}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <p className="text-xs font-semibold mb-1">Jarak Solusi Ideal (D+, D-) &amp; Nilai Preferensi (V)</p>
                    <table>
                      <thead>
                        <tr>
                          <th>Alternatif</th>
                          <th>D+</th>
                          <th>D-</th>
                          <th>V</th>
                        </tr>
                      </thead>
                      <tbody>
                        {alternatif.map((a, i) => (
                          <tr key={a.kode}>
                            <td>{a.kode} {a.nama}</td>
                            <td>{formatDesimal(hasil.dPositif[i], 4)}</td>
                            <td>{formatDesimal(hasil.dNegatif[i], 4)}</td>
                            <td className="font-bold">{formatDesimal(hasil.V[i], 4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            {/* 10: Rincian Hitungan V tiap rumah */}
            <section className="hidden print:block">
              <h2 className="font-bold text-base mb-2">6. Rincian Hitungan V Setiap Rumah</h2>
              <RincianRumusLaporan metode={metode} alternatif={alternatif} kriteria={kriteria} hasil={hasil} />
            </section>

            {/* 11: Grafik untuk cetak */}
            <section className="hidden print:block">
              <h2 className="font-bold text-base mb-2">7. Grafik Nilai Preferensi (V)</h2>
              <GrafikBatangV detailUrut={hasil.detailUrut} />
              {metode === 'SAW' && (
                <div className="mt-4">
                  <h3 className="font-bold text-sm mb-2">Grafik Sumbangan Kriteria (SAW)</h3>
                  <GrafikBertumpukSAW detailUrut={hasil.detailUrut} kriteria={kriteria} />
                </div>
              )}
            </section>

            {/* 12: Tabel Peringkat Akhir (tampil di layar & cetak) */}
            <section className="bg-white dark:bg-[#1E293B] rounded-2xl p-6 shadow-card border border-slate-100 dark:border-slate-700">
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-1">
                Tabel Peringkat Akhir ({infoMetode.nama})
              </h2>
              {hasil.ratingRelatifJuara && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Catatan: Rating bintang pada metode WP dihitung relatif terhadap juara (V / V tertinggi × 5).
                </p>
              )}
              <div className="table-scroll mt-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-700">
                      <th className="text-left py-2.5 pr-4">Peringkat</th>
                      <th className="text-left py-2.5 pr-4">Kode</th>
                      <th className="text-left py-2.5 pr-4">Nama Hunian</th>
                      <th className="text-right py-2.5 pr-4">Nilai V</th>
                      <th className="text-right py-2.5">Rating</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hasil.detailUrut.map((d) => (
                      <tr key={d.kode} className="border-b border-slate-50 dark:border-slate-800">
                        <td className="py-3 pr-4 font-extrabold text-primary-700 dark:text-primary-400">#{d.peringkat}</td>
                        <td className="py-3 pr-4 font-bold">{d.kode}</td>
                        <td className="py-3 pr-4 font-medium">{d.nama}</td>
                        <td className="py-3 pr-4 text-right font-mono font-bold">{formatDesimal(d.v, 4)}</td>
                        <td className="py-3 text-right">
                          <span className="inline-flex items-center gap-2">
                            <span className="no-print"><StarRating nilai={d.ratingBintang} ukuran="sm" /></span>
                            <span className="font-semibold">{formatDesimal2(d.ratingBintang)} / 5</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 13: Kesimpulan */}
            {juara && (
              <section className="hidden print:block border border-slate-300 rounded-lg p-4">
                <h2 className="font-bold text-base mb-1">9. Kesimpulan</h2>
                <p className="text-xs leading-relaxed">
                  Berdasarkan perhitungan menggunakan metode <strong>{infoMetode.namaLengkap}</strong> terhadap{' '}
                  {alternatif.length} alternatif hunian dan {kriteria.length} kriteria penilaian, hunian yang paling
                  direkomendasikan adalah <strong>{juara.kode} — {juara.nama}</strong> dengan nilai preferensi{' '}
                  <strong>V = {formatDesimal(juara.v, 4)}</strong> (peringkat #1).
                </p>
              </section>
            )}
          </div>
        </>
      )}
    </div>
  )
}
