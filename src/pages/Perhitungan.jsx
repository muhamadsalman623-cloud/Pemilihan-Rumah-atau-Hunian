// src/pages/Perhitungan.jsx
// Stepper perhitungan dinamis sesuai metode terpilih (SAW 4 langkah, WP 5 langkah, TOPSIS 7 langkah)

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, Play, Pause, Info, AlertTriangle } from 'lucide-react'
import { useData } from '../App.jsx'
import { getNilaiAlternatif } from '../data/kriteria.js'
import { getMinMax } from '../lib/saw.js'
import { kalimatKeamanan } from '../lib/keamanan.js'
import { getInfoMetode } from '../lib/spk.js'
import { formatDesimal, formatDesimal2, formatPersen, formatNilaiKriteria } from '../lib/format.js'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import PilihMetode from '../components/PilihMetode.jsx'
import BannerDataKosong from '../components/BannerDataKosong.jsx'

function KotakArtinya({ children }) {
  return (
    <div className="bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800 rounded-xl p-4 mt-3 flex gap-3 text-sm text-primary-900 dark:text-primary-200">
      <Info size={18} className="text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold block mb-0.5">Artinya apa?</span>
        <span className="leading-relaxed">{children}</span>
      </div>
    </div>
  )
}

function KalimatContoh({ children }) {
  return (
    <div className="mt-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-900 dark:text-amber-200">
      <strong className="block mb-1">Contoh dari data:</strong>
      {children}
    </div>
  )
}

// ─── Tabel Matriks Data X (Langkah 1 untuk semua metode) ───────────────────────
function LangkahData({ alternatif, kriteria }) {
  const adaB6 = kriteria.some((k) => k.kode === 'B6')
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah 1: Data Rumah (Matriks Keputusan X)
      </h2>
      <KotakArtinya>
        Kita kumpulkan semua nilai dari tiap hunian untuk {kriteria.length} kriteria. Nilai asli belum bisa dibandingkan langsung karena satuannya berbeda.
      </KotakArtinya>

      <div className="table-scroll mt-5">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800">
              <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400 rounded-tl-xl">Hunian</th>
              {kriteria.map((k) => (
                <th key={k.kode} className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400 min-w-28">
                  {k.kode}<br />
                  <span className="text-xs font-normal">{k.nama}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatif.map((a) => (
              <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                      <RumahGambar src={a.foto1} kode={a.kode} namaRumah={a.nama} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-primary-700 dark:text-primary-400">{a.kode}</span>
                      <div className="font-semibold text-slate-700 dark:text-slate-300 text-xs">{a.nama}</div>
                    </div>
                  </div>
                </td>
                {kriteria.map((k) => (
                  <td key={k.kode} className="p-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300">
                    {formatNilaiKriteria(k, getNilaiAlternatif(a, k.kode))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adaB6 && (
        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
            Penjelasan nilai keamanan (B6):
          </p>
          {alternatif.map((a) => (
            <div key={a.kode} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 py-2">
              <span className="font-bold text-primary-700 dark:text-primary-400 shrink-0">{a.kode}:</span>
              <span>{kalimatKeamanan(a.nama, getNilaiAlternatif(a, 'B6'))}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Langkah Peringkat (Langkah terakhir untuk semua metode) ──────────────────
function LangkahPeringkat({ hasil, metode, nomorLangkah }) {
  const juara = hasil.detailUrut[0]
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Langkah {nomorLangkah}: Peringkat Akhir ({metode})
      </h2>
      <KotakArtinya>
        Semua rumah diurutkan dari nilai <strong>V</strong> terbesar ke terkecil.
        {hasil.ratingRelatifJuara
          ? ' Pada metode WP, rating bintang dihitung relatif terhadap juara (V / V tertinggi × 5).'
          : ' Rating bintang dihitung dari V × 5.'}
      </KotakArtinya>

      <div className="mt-5 space-y-3">
        {hasil.detailUrut.map((d) => (
          <div
            key={d.kode}
            className={`flex flex-wrap items-center gap-4 p-4 rounded-2xl border ${
              d.peringkat === 1
                ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700'
                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0 ${
              d.peringkat === 1 ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}>
              #{d.peringkat}
            </span>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                {d.kode} — {d.nama}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                V = {formatDesimal(d.v, 4)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StarRating nilai={d.ratingBintang} ukuran="sm" />
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {formatDesimal2(d.ratingBintang)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {juara && (
        <KalimatContoh>
          Dengan metode <strong>{metode}</strong>, <strong>{juara.kode} ({juara.nama})</strong> meraih peringkat #1 dengan nilai V = <strong>{formatDesimal(juara.v, 4)}</strong>.
        </KalimatContoh>
      )}
    </div>
  )
}

// ─── Konten Langkah Khusus Metode ─────────────────────────────────────────────
function KontenSAW({ langkah, alternatif, kriteria, hasil }) {
  if (langkah === 0) return <LangkahData alternatif={alternatif} kriteria={kriteria} />
  if (langkah === 1) {
    const minMax = getMinMax(hasil.X, kriteria)
    const k0 = kriteria[0]
    const x0 = hasil.X[0][0]
    const r0 = hasil.R[0][0]
    const ref0 = k0.jenis === 'cost' ? minMax[0].min : minMax[0].max
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 2: Normalisasi (Matriks R)
        </h2>
        <KotakArtinya>
          Benefit memakai <strong>r = x / max</strong> (0 jika max = 0). Cost memakai <strong>r = min / x</strong>. Nilai tertinggi tiap kolom selalu 1,0000.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400">Hunian</th>
                {kriteria.map((k) => (
                  <th key={k.kode} className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">
                    {k.kode} ({k.jenis === 'cost' ? 'Cost' : 'Benefit'})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-primary-50/60 dark:bg-primary-900/20 text-xs">
                <td className="p-2.5 font-semibold text-primary-700 dark:text-primary-400">Patokan (min/max)</td>
                {minMax.map((m) => (
                  <td key={m.kode} className="p-2.5 text-center font-mono text-primary-700 dark:text-primary-400">
                    {m.jenis === 'cost' ? `min = ${m.min}` : `max = ${m.max}`}
                  </td>
                ))}
              </tr>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs text-slate-700 dark:text-slate-300">{a.kode} {a.nama}</td>
                  {hasil.R[i].map((r, j) => (
                    <td key={j} className="p-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300">
                      {formatDesimal(r, 4)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          Untuk <strong>{alternatif[0].kode}</strong> pada <strong>{k0.kode} ({k0.nama})</strong> ({k0.jenis}):{' '}
          {k0.jenis === 'cost' ? `${ref0} / ${x0}` : `${x0} / ${ref0}`} = <strong>{formatDesimal(r0, 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 2) {
    const a0 = hasil.detail[0]
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 3: Nilai Berbobot (w × r) dan V
        </h2>
        <KotakArtinya>
          Setiap nilai normalisasi <strong>r</strong> dikalikan bobot kriteria <strong>w</strong>, lalu dijumlahkan menjadi skor akhir <strong>V = Σ(w × r)</strong>.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3 font-semibold text-slate-600 dark:text-slate-400">Hunian</th>
                {kriteria.map((k) => (
                  <th key={k.kode} className="p-3 text-center font-semibold text-slate-600 dark:text-slate-400">
                    {k.kode} ({formatPersen(k.bobot)})
                  </th>
                ))}
                <th className="p-3 text-center font-bold text-primary-700 dark:text-primary-400">Total V</th>
              </tr>
            </thead>
            <tbody>
              {hasil.detail.map((d) => (
                <tr key={d.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs text-slate-700 dark:text-slate-300">{d.kode} {d.nama}</td>
                  {d.komponenV.map((k) => (
                    <td key={k.kode} className="p-3 text-center font-mono text-xs text-slate-700 dark:text-slate-300">
                      {formatDesimal(k.kontribusi, 4)}
                    </td>
                  ))}
                  <td className="p-3 text-center font-mono font-bold text-sm text-primary-700 dark:text-primary-400">
                    {formatDesimal(d.v, 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          V({a0.kode}) = {a0.komponenV.map((k) => `${formatDesimal(k.bobot, 3)}×${formatDesimal(k.r, 4)}`).join(' + ')} = <strong>{formatDesimal(a0.v, 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  return <LangkahPeringkat hasil={hasil} metode="SAW" nomorLangkah={4} />
}

function KontenWP({ langkah, alternatif, kriteria, hasil }) {
  if (langkah === 0) return <LangkahData alternatif={alternatif} kriteria={kriteria} />
  if (langkah === 1) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 2: Bobot sebagai Pangkat
        </h2>
        <KotakArtinya>
          Pada metode WP, bobot desimal <strong>w</strong> dijadikan pangkat. Kriteria <strong>Benefit</strong> berpangkat positif (+w), sedangkan <strong>Cost</strong> berpangkat negatif (-w).
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Kode</th>
                <th className="text-left p-3">Kriteria</th>
                <th className="text-center p-3">Jenis</th>
                <th className="text-center p-3">Bobot (w)</th>
                <th className="text-center p-3">Pangkat WP</th>
              </tr>
            </thead>
            <tbody>
              {hasil.bobotPangkat.map((b) => (
                <tr key={b.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-bold text-primary-700 dark:text-primary-400">{b.kode}</td>
                  <td className="p-3">{b.nama}</td>
                  <td className="p-3 text-center capitalize">{b.jenis}</td>
                  <td className="p-3 text-center font-mono">{formatDesimal(b.bobot, 4)}</td>
                  <td className="p-3 text-center font-mono font-bold">
                    {b.pangkat > 0 ? `+${formatDesimal(b.pangkat, 4)}` : formatDesimal(b.pangkat, 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          {hasil.bobotPangkat[0].kode} ({hasil.bobotPangkat[0].nama}) berjenis {hasil.bobotPangkat[0].jenis}, sehingga pangkatnya adalah <strong>{formatDesimal(hasil.bobotPangkat[0].pangkat, 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 2) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 3: Menghitung Vektor S
        </h2>
        <KotakArtinya>
          Setiap nilai kriteria dipangkatkan dengan pangkat bobotnya lalu dikalikan semua: <strong>S = Π x^w</strong>.
        </KotakArtinya>
        {hasil.adaBenefitNol && (
          <div className="mt-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-xl p-4 flex gap-3 text-sm text-amber-900 dark:text-amber-200">
            <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Peringatan nilai 0 pada WP:</strong>{' '}
              {hasil.rumahBenefitNol.map((r) => `${r.kode} (${r.nama}) bernilai 0 pada ${r.kriteriaNol.join(', ')} sehingga S = 0`).join('; ')}.
            </div>
          </div>
        )}
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                {kriteria.map((k) => (
                  <th key={k.kode} className="p-3 text-center">{k.kode}^w</th>
                ))}
                <th className="p-3 text-center font-bold text-primary-700 dark:text-primary-400">Vektor S</th>
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  {hasil.faktor[i].map((f, j) => (
                    <td key={j} className="p-3 text-center font-mono text-xs">{formatDesimal(f, 4)}</td>
                  ))}
                  <td className="p-3 text-center font-mono font-bold text-primary-700 dark:text-primary-400">
                    {formatDesimal(hasil.S[i], 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          Vektor S untuk <strong>{alternatif[0].kode}</strong> = <strong>{formatDesimal(hasil.S[0], 4)}</strong>. Total ΣS = <strong>{formatDesimal(hasil.totalS, 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 3) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 4: Menghitung Vektor V
        </h2>
        <KotakArtinya>
          Vektor <strong>V</strong> diperoleh dengan membagi nilai <strong>S</strong> masing-masing rumah terhadap total semua S (<strong>V = S / ΣS</strong>). Jika ΣS = 0, semua V bernilai 0.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                <th className="p-3 text-center">Vektor S</th>
                <th className="p-3 text-center">ΣS</th>
                <th className="p-3 text-center font-bold text-primary-700 dark:text-primary-400">V = S / ΣS</th>
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.S[i], 4)}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.totalS, 4)}</td>
                  <td className="p-3 text-center font-mono font-bold text-primary-700 dark:text-primary-400">
                    {formatDesimal(hasil.V[i], 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          V({alternatif[0].kode}) = {formatDesimal(hasil.S[0], 4)} / {formatDesimal(hasil.totalS, 4)} = <strong>{formatDesimal(hasil.V[0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  return <LangkahPeringkat hasil={hasil} metode="WP" nomorLangkah={5} />
}

function KontenTOPSIS({ langkah, alternatif, kriteria, hasil }) {
  if (langkah === 0) return <LangkahData alternatif={alternatif} kriteria={kriteria} />
  if (langkah === 1) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 2: Normalisasi (Matriks R)
        </h2>
        <KotakArtinya>
          Setiap nilai dibagi akar jumlah kuadrat kolomnya: <strong>r = x / √Σx²</strong> (0 jika penyebut 0).
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                {kriteria.map((k) => (
                  <th key={k.kode} className="p-3 text-center">{k.kode}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-primary-50/60 dark:bg-primary-900/20 text-xs">
                <td className="p-2.5 font-semibold text-primary-700 dark:text-primary-400">Pembagi √Σx²</td>
                {hasil.pembagi.map((p, j) => (
                  <td key={j} className="p-2.5 text-center font-mono text-primary-700 dark:text-primary-400">
                    {formatDesimal(p, 2)}
                  </td>
                ))}
              </tr>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  {hasil.R[i].map((r, j) => (
                    <td key={j} className="p-3 text-center font-mono text-xs">{formatDesimal(r, 4)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          Pada {kriteria[0].kode}, {alternatif[0].kode} bernilai {hasil.X[0][0]} dengan pembagi {formatDesimal(hasil.pembagi[0], 2)}, sehingga r = <strong>{formatDesimal(hasil.R[0][0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 2) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 3: Matriks Terbobot (Y)
        </h2>
        <KotakArtinya>
          Setiap nilai normalisasi <strong>r</strong> dikalikan bobot kriteria <strong>w</strong>: <strong>y = w × r</strong>.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                {kriteria.map((k) => (
                  <th key={k.kode} className="p-3 text-center">{k.kode} ({formatPersen(k.bobot)})</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  {hasil.Y[i].map((y, j) => (
                    <td key={j} className="p-3 text-center font-mono text-xs">{formatDesimal(y, 4)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          y({alternatif[0].kode}, {kriteria[0].kode}) = {formatDesimal(kriteria[0].bobot, 3)} × {formatDesimal(hasil.R[0][0], 4)} = <strong>{formatDesimal(hasil.Y[0][0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 3) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 4: Solusi Ideal Positif (A+) &amp; Negatif (A-)
        </h2>
        <KotakArtinya>
          Untuk Benefit, <strong>A+</strong> mengambil nilai y terbesar dan <strong>A-</strong> nilai terkecil. Untuk Cost, sebaliknya.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Kriteria</th>
                <th className="p-3 text-center">Jenis</th>
                <th className="p-3 text-center text-green-600 dark:text-green-400">Solusi Ideal Positif (A+)</th>
                <th className="p-3 text-center text-red-600 dark:text-red-400">Solusi Ideal Negatif (A-)</th>
              </tr>
            </thead>
            <tbody>
              {kriteria.map((k, j) => (
                <tr key={k.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{k.kode} {k.nama}</td>
                  <td className="p-3 text-center capitalize text-xs">{k.jenis}</td>
                  <td className="p-3 text-center font-mono text-xs font-bold text-green-600 dark:text-green-400">
                    {formatDesimal(hasil.idealPositif[j], 4)}
                  </td>
                  <td className="p-3 text-center font-mono text-xs font-bold text-red-600 dark:text-red-400">
                    {formatDesimal(hasil.idealNegatif[j], 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          Pada {kriteria[0].kode} ({kriteria[0].jenis}), A+ = <strong>{formatDesimal(hasil.idealPositif[0], 4)}</strong> dan A- = <strong>{formatDesimal(hasil.idealNegatif[0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 4) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 5: Jarak ke Solusi Ideal (D+ &amp; D-)
        </h2>
        <KotakArtinya>
          <strong>D+ = √Σ(y − A+)²</strong> adalah jarak ke kondisi terbaik (semakin kecil semakin baik). <strong>D- = √Σ(y − A-)²</strong> adalah jarak dari kondisi terburuk (semakin besar semakin baik).
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                <th className="p-3 text-center">Jarak Positif (D+)</th>
                <th className="p-3 text-center">Jarak Negatif (D-)</th>
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.dPositif[i], 4)}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.dNegatif[i], 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          {alternatif[0].kode} memiliki D+ = <strong>{formatDesimal(hasil.dPositif[0], 4)}</strong> dan D- = <strong>{formatDesimal(hasil.dNegatif[0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  if (langkah === 5) {
    return (
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
          Langkah 6: Nilai Preferensi (V)
        </h2>
        <KotakArtinya>
          Nilai preferensi dihitung dengan <strong>V = D- / (D- + D+)</strong> (0 jika penyebut 0). Semakin dekat ke 1, semakin dekat dengan solusi ideal positif.
        </KotakArtinya>
        <div className="table-scroll mt-5">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800">
                <th className="text-left p-3">Hunian</th>
                <th className="p-3 text-center">D-</th>
                <th className="p-3 text-center">D- + D+</th>
                <th className="p-3 text-center font-bold text-primary-700 dark:text-primary-400">V = D- / (D- + D+)</th>
              </tr>
            </thead>
            <tbody>
              {alternatif.map((a, i) => (
                <tr key={a.kode} className="border-b border-slate-100 dark:border-slate-700">
                  <td className="p-3 font-semibold text-xs">{a.kode} {a.nama}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.dNegatif[i], 4)}</td>
                  <td className="p-3 text-center font-mono text-xs">{formatDesimal(hasil.dNegatif[i] + hasil.dPositif[i], 4)}</td>
                  <td className="p-3 text-center font-mono font-bold text-primary-700 dark:text-primary-400">
                    {formatDesimal(hasil.V[i], 4)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <KalimatContoh>
          V({alternatif[0].kode}) = {formatDesimal(hasil.dNegatif[0], 4)} / {formatDesimal(hasil.dNegatif[0] + hasil.dPositif[0], 4)} = <strong>{formatDesimal(hasil.V[0], 4)}</strong>.
        </KalimatContoh>
      </div>
    )
  }
  return <LangkahPeringkat hasil={hasil} metode="TOPSIS" nomorLangkah={7} />
}

const DAFTAR_LANGKAH_METODE = {
  SAW: ['Data (X)', 'Normalisasi (R)', 'Nilai Berbobot & V', 'Peringkat'],
  WP: ['Data (X)', 'Bobot Pangkat', 'Vektor S', 'Vektor V', 'Peringkat'],
  TOPSIS: ['Data (X)', 'Normalisasi (R)', 'Matriks Y', 'Solusi Ideal', 'Jarak D+/D-', 'Preferensi (V)', 'Peringkat'],
}

// ─── Halaman Utama ─────────────────────────────────────────────────────────────
export default function Perhitungan() {
  const { alternatif, kriteria, metode, hasil, dataKosong } = useData()
  const [langkah, setLangkah] = useState(0)
  const [putarOtomatis, setPutarOtomatis] = useState(false)
  const timerRef = useRef(null)

  const labelLangkah = DAFTAR_LANGKAH_METODE[metode] || DAFTAR_LANGKAH_METODE.SAW
  const totalLangkah = labelLangkah.length
  const infoMetode = getInfoMetode(metode)

  useEffect(() => {
    setLangkah(0)
    setPutarOtomatis(false)
  }, [metode])

  useEffect(() => {
    if (!putarOtomatis) {
      clearInterval(timerRef.current)
      return
    }
    timerRef.current = setInterval(() => {
      setLangkah((prev) => {
        if (prev >= totalLangkah - 1) {
          setPutarOtomatis(false)
          return prev
        }
        return prev + 1
      })
    }, 3500)
    return () => clearInterval(timerRef.current)
  }, [putarOtomatis, totalLangkah])

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-1">
            Perhitungan Metode {infoMetode.nama}
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {infoMetode.ringkasan}
          </p>
        </div>
        <PilihMetode />
      </div>

      <BannerDataKosong dataKosong={dataKosong} />

      {hasil && (
        <>
          {/* Indikator langkah */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {labelLangkah.map((judul, idx) => (
              <button
                key={judul}
                type="button"
                onClick={() => { setPutarOtomatis(false); setLangkah(idx) }}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                  langkah === idx
                    ? 'bg-primary-700 text-white shadow-sm'
                    : idx < langkah
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {idx + 1}. {judul}
              </button>
            ))}
          </div>

          {/* Kontrol stepper */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setPutarOtomatis(false); setLangkah((p) => Math.max(0, p - 1)) }}
                disabled={langkah === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 dark:border-slate-700
                  text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => { setPutarOtomatis(false); setLangkah((p) => Math.min(totalLangkah - 1, p + 1)) }}
                disabled={langkah === totalLangkah - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary-700 hover:bg-primary-800
                  text-sm font-semibold text-white disabled:opacity-40 transition-colors"
              >
                Selanjutnya <ChevronRight size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (langkah >= totalLangkah - 1) setLangkah(0)
                setPutarOtomatis((p) => !p)
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary-300 dark:border-primary-700
                text-primary-700 dark:text-primary-300 text-sm font-semibold hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
            >
              {putarOtomatis ? <Pause size={15} /> : <Play size={15} />}
              {putarOtomatis ? 'Hentikan' : 'Putar Otomatis'}
            </button>
          </div>

          {/* Konten langkah aktif */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${metode}-${langkah}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-card border border-slate-100 dark:border-slate-700 p-6"
            >
              {metode === 'SAW' && (
                <KontenSAW langkah={langkah} alternatif={alternatif} kriteria={kriteria} hasil={hasil} />
              )}
              {metode === 'WP' && (
                <KontenWP langkah={langkah} alternatif={alternatif} kriteria={kriteria} hasil={hasil} />
              )}
              {metode === 'TOPSIS' && (
                <KontenTOPSIS langkah={langkah} alternatif={alternatif} kriteria={kriteria} hasil={hasil} />
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </div>
  )
}
