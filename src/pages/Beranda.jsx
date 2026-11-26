// src/pages/Beranda.jsx
// Halaman utama: hero, kartu juara, galeri, alur SAW

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, BookOpen, Award, ChevronRight } from 'lucide-react'
import { useData } from '../App.jsx'
import RumahGambar from '../components/RumahGambar.jsx'
import StarRating from '../components/StarRating.jsx'
import HouseCard from '../components/HouseCard.jsx'
import CountUp from '../components/CountUp.jsx'
import { formatRupiah, formatDesimal, formatDesimal2 } from '../lib/format.js'
import { KRITERIA } from '../data/kriteria.js'

// Langkah SAW untuk tampilan alur
const LANGKAH_SAW = [
  {
    no: 1,
    judul: 'Kumpulkan Data',
    isi: 'Masukkan data setiap rumah: biaya, luas, jarak, dan keamanan.',
    warna: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  },
  {
    no: 2,
    judul: 'Normalisasi',
    isi: 'Ubah nilai berbeda satuan menjadi skala 0-1 agar bisa dibandingkan.',
    warna: 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300',
  },
  {
    no: 3,
    judul: 'Kalikan Bobot',
    isi: 'Setiap nilai dikalikan bobot kriteria, lalu dijumlahkan menjadi skor V.',
    warna: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  },
  {
    no: 4,
    judul: 'Tentukan Peringkat',
    isi: 'Rumah dengan skor V tertinggi menjadi rekomendasi terbaik.',
    warna: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300',
  },
]

export default function Beranda() {
  const { alternatif, hasil } = useData()

  // Juara: rumah dengan peringkat 1
  const juara = hasil?.detailUrut?.[0]
  const juaraRumah = juara ? alternatif.find((a) => a.kode === juara.kode) : null

  // Alasan juara: kriteria dengan r = 1 (atau r ≥ 0.999)
  const alasanJuara = juara?.komponenV
    ?.filter((k) => k.r >= 0.999)
    ?.map((k) => k.nama) || []

  return (
    <div>
      {/* ─── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900">
        {/* Foto latar hero */}
        {juaraRumah && (
          <div className="absolute inset-0 opacity-20">
            <RumahGambar
              src={juaraRumah.foto1}
              kode={juaraRumah.kode}
              namaRumah={juaraRumah.nama}
              className="w-full h-full object-cover"
              alt=""
            />
          </div>
        )}

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary-900/95 via-primary-900/80 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Teks hero */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block bg-amber-500/20 text-amber-400 text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-amber-500/30">
                Kelompok 3 &bull; Metode SAW
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4"
            >
              Temukan Rumah
              <span className="text-amber-400"> Terbaik</span> untuk Kamu
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-primary-200 text-lg mb-8 max-w-lg"
            >
              Sistem Pendukung Keputusan berbasis metode SAW membantu menentukan
              hunian yang paling sesuai berdasarkan biaya, luas, lokasi, dan keamanan.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap gap-4"
            >
              <Link
                to="/hasil"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400
                  text-white font-semibold px-6 py-3 rounded-xl transition-colors duration-200 shadow-lg"
              >
                Lihat Rekomendasi <ArrowRight size={18} />
              </Link>
              <Link
                to="/perhitungan"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20
                  text-white font-semibold px-6 py-3 rounded-xl transition-colors duration-200
                  border border-white/20"
              >
                Pelajari Perhitungan <BookOpen size={18} />
              </Link>
            </motion.div>
          </div>

          {/* Kartu juara di hero */}
          {juaraRumah && juara && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="hidden lg:block"
            >
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <Award size={20} className="text-amber-400" />
                  <span className="text-amber-400 font-semibold text-sm">Rekomendasi Terbaik</span>
                </div>
                <div className="rounded-xl overflow-hidden mb-4 h-48">
                  <RumahGambar
                    src={juaraRumah.foto1}
                    kode={juaraRumah.kode}
                    namaRumah={juaraRumah.nama}
                    className="w-full h-full object-cover"
                    alt={`Foto ${juaraRumah.nama}`}
                  />
                </div>
                <h3 className="text-white font-bold text-xl mb-1">{juaraRumah.nama}</h3>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-primary-200 text-sm">
                    Skor V: <strong className="text-white">
                      <CountUp nilai={juara.v} format={(n) => formatDesimal(n, 4)} />
                    </strong>
                  </span>
                  <StarRating nilai={juara.ratingBintang} ukuran="sm" animasi label={`Rating hasil ${formatDesimal2(juara.ratingBintang)}`} />
                </div>
                {alasanJuara.length > 0 && (
                  <p className="text-primary-200 text-xs">
                    ✨ Terbaik dalam: {alasanJuara.join(', ')}
                  </p>
                )}
                <Link
                  to={`/detail/${juaraRumah.kode}`}
                  className="mt-4 flex items-center justify-center gap-1 text-sm text-amber-400
                    hover:text-amber-300 font-medium transition-colors"
                >
                  Lihat detail <ChevronRight size={14} />
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ─── GALERI LIMA RUMAH ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100">
              Daftar Hunian
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Lima pilihan hunian yang dievaluasi
            </p>
          </div>
          <Link
            to="/daftar"
            className="hidden sm:flex items-center gap-1 text-primary-700 dark:text-primary-400
              hover:text-primary-800 font-medium text-sm transition-colors"
          >
            Lihat semua <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
          {alternatif.map((rumah, idx) => {
            const det = hasil?.detail?.find((d) => d.kode === rumah.kode)
            return (
              <HouseCard key={rumah.kode} rumah={rumah} detail={det} index={idx} />
            )
          })}
        </div>
      </section>

      {/* ─── ALUR SAW 4 LANGKAH ───────────────────────────────────────────── */}
      <section className="bg-white dark:bg-[#1E293B] py-16 border-t border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">
              Cara Kerja Metode SAW
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              Simple Additive Weighting menghitung skor tiap hunian berdasarkan bobot kriteria
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {LANGKAH_SAW.map((step, idx) => (
              <motion.div
                key={step.no}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className="relative"
              >
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-6 h-full border border-slate-100 dark:border-slate-700">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg mb-4 ${step.warna}`}>
                    {step.no}
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-2">{step.judul}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{step.isi}</p>
                </div>
                {/* Panah antar langkah */}
                {idx < LANGKAH_SAW.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10
                    w-6 h-6 items-center justify-center text-slate-400">
                    <ChevronRight size={20} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/perhitungan"
              className="inline-flex items-center gap-2 bg-primary-700 hover:bg-primary-600
                text-white font-semibold px-6 py-3 rounded-xl transition-colors duration-200"
            >
              Lihat Perhitungan Lengkap <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── STATISTIK SINGKAT ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            { label: 'Alternatif', nilai: alternatif.length, satuan: 'hunian' },
            { label: 'Kriteria', nilai: KRITERIA.length, satuan: 'faktor' },
            { label: 'Metode', nilai: 'SAW', satuan: 'Simple Additive Weighting', isText: true },
            { label: 'Kelompok', nilai: '3', satuan: 'PBL 2024', isText: true },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-[#1E293B] rounded-2xl p-5 shadow-card text-center border border-slate-100 dark:border-slate-700">
              <div className="text-3xl font-extrabold text-primary-700 dark:text-primary-400 mb-1">
                {s.isText ? s.nilai : <CountUp nilai={s.nilai} format={(n) => Math.round(n).toString()} />}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{s.label}</div>
              <div className="text-xs text-slate-400 dark:text-slate-500">{s.satuan}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
