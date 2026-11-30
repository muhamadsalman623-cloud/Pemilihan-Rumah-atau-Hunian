// src/pages/DetailRumah.jsx
// Halaman detail satu rumah: foto, data dinamis, keamanan, kelebihan/kekurangan (r SAW), rincian V

import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Shield, CheckCircle2, XCircle, TrendingUp, ChevronRight } from 'lucide-react'
import { useData } from '../App.jsx'
import { getMediaRumah } from '../data/media.js'
import MediaRumah from '../components/MediaRumah.jsx'
import StarRating from '../components/StarRating.jsx'
import { SEMUA_SARANA, getKeamanan } from '../lib/keamanan.js'
import { getNilaiAlternatif } from '../data/kriteria.js'
import { hitungKelebihanKekuranganSAW, getInfoMetode } from '../lib/spk.js'
import { formatDesimal, formatDesimal2, formatPersen, formatNilaiKriteria } from '../lib/format.js'

export default function DetailRumah() {
  const { kode } = useParams()
  const navigate = useNavigate()
  const { alternatif, kriteria, metode, hasil, hasilSAW } = useData()

  const rumah = alternatif.find((a) => a.kode === kode)
  const detail = hasil?.detail?.find((d) => d.kode === kode)
  const detailSAW = hasilSAW?.detail?.find((d) => d.kode === kode)
  const infoMetode = getInfoMetode(metode)
  const [tampilanMedia, setTampilanMedia] = useState('luar')
  const media = getMediaRumah(rumah)

  if (!rumah) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <p className="text-slate-500 text-lg mb-4">Hunian tidak ditemukan.</p>
        <Link to="/daftar" className="text-primary-700 hover:underline">Kembali ke daftar</Link>
      </div>
    )
  }

  const nilaiB6 = getNilaiAlternatif(rumah, 'B6')
  const adaB6 = kriteria.some((k) => k.kode === 'B6') && nilaiB6 !== undefined
  const infoKeamanan = adaB6 ? getKeamanan(nilaiB6) : null

  // Kelebihan (r >= 0,80) dan Kekurangan (r <= 0,40) selalu memakai r SAW
  const { kelebihan, kekurangan } = hasilSAW
    ? hitungKelebihanKekuranganSAW(alternatif, kriteria, rumah.kode)
    : { kelebihan: [], kekurangan: [] }

  // Kriteria luas (satuan m²) untuk bar perbandingan proporsional
  const kriteriaLuas = kriteria.filter((k) => String(k.satuan || '').trim() === 'm²')

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-primary-700 dark:hover:text-primary-400 transition-colors mb-6 text-sm font-medium"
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
            <div className="text-xs text-slate-500">Peringkat ({infoMetode.nama})</div>
          </div>
        )}
      </div>

      {/* Gambar besar di kiri, pilihan luar/interior, informasi di kanan */}
      <div className="grid lg:grid-cols-12 gap-8 items-start mb-10">
        <div className="lg:col-span-7">
          <div className="rounded-2xl overflow-hidden h-72 sm:h-96 shadow-card bg-slate-200 dark:bg-slate-800">
            <MediaRumah
              videoSrc={tampilanMedia === 'luar' ? media.video : null}
              fotoSrc={tampilanMedia === 'luar' ? media.foto1 : media.foto2}
              kode={rumah.kode}
              namaRumah={rumah.nama}
              alt={`${tampilanMedia === 'luar' ? 'Eksterior' : 'Interior'} ${rumah.nama}`}
              pakaiVideo={tampilanMedia === 'luar'}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <div className="inline-flex rounded-full bg-black/5 dark:bg-white/10 p-1 relative">
              {['luar', 'interior'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTampilanMedia(mode)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    tampilanMedia === mode
                      ? 'text-white dark:text-[#161616]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tampilanMedia === mode && (
                    <motion.span
                      layoutId="detail-galeri-aktif"
                      className="absolute inset-0 rounded-full bg-[#161616] dark:bg-[#F5F5F3]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{mode === 'luar' ? 'Tampak Luar' : 'Interior'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Informasi di kanan */}
        <div className="lg:col-span-5">
          {detail && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#1C2020] rounded-2xl p-6 border border-black/5 dark:border-white/10 shadow-card space-y-5"
            >
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
                  Skor V ({infoMetode.nama})
                </div>
                <div className="text-4xl font-extrabold text-primary-700 dark:text-primary-400 font-mono">
                  {formatDesimal(detail.v, 4)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium">
                  Rating Hasil {hasil.ratingRelatifJuara ? '(relatif terhadap juara)' : '(V × 5)'}
                </div>
                <div className="flex items-center gap-2">
                  <StarRating nilai={detail.ratingBintang} ukuran="lg" animasi
                    label={`Rating hasil ${formatDesimal2(detail.ratingBintang)}`} />
                  <span className="text-lg font-bold text-amber-500">{formatDesimal2(detail.ratingBintang)}</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Kelebihan & Kekurangan (selalu r SAW) */}
      {hasilSAW && (
        <div className="mb-8">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
            Analisis kelebihan dan kekurangan selalu dihitung menggunakan nilai normalisasi <strong>r metode SAW</strong> (kelebihan r ≥ 0,80; kekurangan r ≤ 0,40).
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5 border border-green-100 dark:border-green-800">
              <h3 className="font-bold text-green-700 dark:text-green-400 mb-3 flex items-center gap-2">
                <CheckCircle2 size={18} /> Kelebihan (r SAW ≥ 0,80)
              </h3>
              {kelebihan.length === 0 ? (
                <p className="text-sm text-slate-400">Tidak ada kriteria unggulan</p>
              ) : (
                <ul className="space-y-1">
                  {kelebihan.map((k) => (
                    <li key={k.kode} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 dark:text-slate-300">{k.kode} {k.nama}</span>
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
                <XCircle size={18} /> Kekurangan (r SAW ≤ 0,40)
              </h3>
              {kekurangan.length === 0 ? (
                <p className="text-sm text-slate-400">Tidak ada kriteria lemah</p>
              ) : (
                <ul className="space-y-1">
                  {kekurangan.map((k) => (
                    <li key={k.kode} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 dark:text-slate-300">{k.kode} {k.nama}</span>
                      <span className="font-semibold text-red-500 dark:text-red-400">
                        r = {formatDesimal(k.r, 4)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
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
                {detailSAW && <th className="text-left py-2 text-slate-500 font-medium">r (SAW)</th>}
              </tr>
            </thead>
            <tbody>
              {kriteria.map((k, j) => {
                const nilai = getNilaiAlternatif(rumah, k.kode)
                const labelSkala = k.kode === 'B6' && nilai !== undefined
                  ? `Tingkat ${nilai} — ${getKeamanan(nilai).label}`
                  : k.tipeIsian === 'skala' && nilai !== undefined
                    ? `Tingkat ${nilai}${k.skalaLabel?.[nilai - 1]?.label ? ` — ${k.skalaLabel[nilai - 1].label}` : ''}`
                    : formatNilaiKriteria(k, nilai)

                return (
                  <tr key={k.kode} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-4 font-medium text-slate-700 dark:text-slate-300">
                      <span className="text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded mr-2">
                        {k.kode}
                      </span>
                      {k.nama}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">{labelSkala}</td>
                    {detailSAW && (
                      <td className="py-2.5 font-mono text-primary-700 dark:text-primary-400">
                        {formatDesimal(detailSAW.r[j], 4)}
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
      {kriteriaLuas.length > 0 && (
        <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4">Perbandingan Luas</h2>
          {kriteriaLuas.map((k) => {
            const nilai = getNilaiAlternatif(rumah, k.kode) ?? 0
            const maks = Math.max(...alternatif.map((a) => getNilaiAlternatif(a, k.kode) ?? 0), 1)
            return (
              <div key={k.kode} className="mb-5 last:mb-0">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{k.nama}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{nilai} m²</span>
                </div>
                <div className="h-5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${(nilai / maks) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full bg-primary-500 rounded-full"
                  />
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Maks di semua hunian: {maks} m²
                </div>
              </div>
            )
          })}
        </section>
      )}

      {/* Kartu keamanan (jika B6 aktif) */}
      {adaB6 && infoKeamanan && (
        <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
            <Shield size={20} className="text-primary-600" /> Keamanan (B6)
          </h2>
          <div className="flex flex-wrap items-start gap-4">
            <div className="bg-primary-50 dark:bg-primary-900/30 rounded-xl px-5 py-4 border border-primary-100 dark:border-primary-800">
              <div className="text-3xl font-extrabold text-primary-700 dark:text-primary-400 mb-1">
                Tingkat {nilaiB6}
              </div>
              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-2">{infoKeamanan.label}</div>
              <StarRating nilai={nilaiB6} maks={5} ukuran="md" label={`Keamanan tingkat ${nilaiB6}`} />
            </div>

            <div className="flex-1 min-w-48">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 font-medium">Sarana keamanan:</p>
              <ul className="space-y-2">
                {SEMUA_SARANA.map((s) => {
                  const ada = infoKeamanan.sarana.includes(s)
                  return (
                    <li key={s} className={`flex items-center gap-2 text-sm ${ada ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-600 line-through'}`}>
                      {ada
                        ? <CheckCircle2 size={15} className="text-green-500 shrink-0" />
                        : <XCircle size={15} className="text-slate-300 shrink-0" />}
                      {s}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Rincian perhitungan V sesuai metode */}
      {detail && (
        <section className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6 mb-8">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 text-lg mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-600" /> Rincian Perhitungan V ({infoMetode.nama})
          </h2>

          {metode === 'SAW' && detail.komponenV && (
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
                      <td className="py-2.5 pr-3 text-right font-mono">{formatPersen(k.bobot)}</td>
                      <td className="py-2.5 pr-3 text-right font-mono text-primary-700 dark:text-primary-400">{formatDesimal(k.r, 4)}</td>
                      <td className="py-2.5 text-right font-mono">{formatDesimal(k.kontribusi, 4)}</td>
                    </tr>
                  ))}
                  <tr className="bg-primary-50 dark:bg-primary-900/30 font-bold">
                    <td colSpan={3} className="py-3 pr-3 text-right">Total V =</td>
                    <td className="py-3 text-right text-primary-700 dark:text-primary-400 font-mono text-base">{formatDesimal(detail.v, 4)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {metode === 'WP' && (
            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2">
              <p>Vektor S: <strong className="font-mono">{formatDesimal(detail.s, 4)}</strong></p>
              <p>Total ΣS: <strong className="font-mono">{formatDesimal(hasil.totalS, 4)}</strong></p>
              <p>Nilai V = S / ΣS = <strong className="font-mono text-primary-700 dark:text-primary-400">{formatDesimal(detail.v, 4)}</strong></p>
            </div>
          )}

          {metode === 'TOPSIS' && (
            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-2">
              <p>Jarak Solusi Ideal Positif (D+): <strong className="font-mono">{formatDesimal(detail.dPositif, 4)}</strong></p>
              <p>Jarak Solusi Ideal Negatif (D-): <strong className="font-mono">{formatDesimal(detail.dNegatif, 4)}</strong></p>
              <p>Nilai Preferensi V = D- / (D- + D+) = <strong className="font-mono text-primary-700 dark:text-primary-400">{formatDesimal(detail.v, 4)}</strong></p>
            </div>
          )}
        </section>
      )}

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
