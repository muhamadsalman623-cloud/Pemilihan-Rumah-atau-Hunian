// src/pages/Beranda.jsx
// Halaman utama bergaya editorial: Hero layar penuh, Perangko rumah, Juara saat ini, Slider alur metode

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowRight, ArrowLeft, BookOpen, Award, ChevronRight } from 'lucide-react'
import { useData } from '../App.jsx'
import { MEDIA_HERO, getMediaRumah } from '../data/media.js'
import { getInfoMetode } from '../lib/spk.js'
import { formatDesimal, formatDesimal2 } from '../lib/format.js'
import MediaRumah from '../components/MediaRumah.jsx'
import StampCard from '../components/StampCard.jsx'
import StarRating from '../components/StarRating.jsx'
import CountUp from '../components/CountUp.jsx'
import BannerDataKosong from '../components/BannerDataKosong.jsx'
import TeksPerHuruf from '../components/TeksPerHuruf.jsx'

const ALUR_PER_METODE = {
  SAW: [
    { judul: 'Kumpulkan Data', isi: 'Semua nilai kriteria setiap rumah disusun menjadi Matriks Keputusan (X).' },
    { judul: 'Normalisasi Nilai', isi: 'Benefit dibagi nilai maksimum, Cost dibagi nilai minimum ke skala 0–1.' },
    { judul: 'Kalikan Bobot', isi: 'Tiap nilai normalisasi dikalikan bobot kriteria lalu dijumlahkan menjadi V.' },
    { judul: 'Tentukan Peringkat', isi: 'Rumah dengan nilai V terbesar menjadi rekomendasi terbaik.' },
  ],
  WP: [
    { judul: 'Kumpulkan Data', isi: 'Nilai tiap alternatif dikumpulkan menjadi Matriks Keputusan (X).' },
    { judul: 'Bobot Jadi Pangkat', isi: 'Bobot Benefit bernilai positif (+w) dan bobot Cost bernilai negatif (-w).' },
    { judul: 'Hitung Vektor S', isi: 'Kalikan seluruh nilai yang sudah dipangkatkan bobotnya (Π x^w).' },
    { judul: 'Hitung Vektor V', isi: 'Bagikan vektor S masing-masing rumah terhadap total jumlah S (S / ΣS).' },
    { judul: 'Tentukan Peringkat', isi: 'Rumah dengan vektor V tertinggi menjadi juara.' },
  ],
  TOPSIS: [
    { judul: 'Kumpulkan Data', isi: 'Susun seluruh alternatif dan kriteria ke dalam Matriks Keputusan (X).' },
    { judul: 'Normalisasi Euclidean', isi: 'Bagi tiap nilai dengan akar jumlah kuadrat kolomnya (x / √Σx²).' },
    { judul: 'Matriks Terbobot (Y)', isi: 'Kalikan matriks normalisasi dengan bobot kriteria (w × r).' },
    { judul: 'Solusi Ideal A+ & A-', isi: 'Tentukan titik ideal positif (A+) dan titik ideal negatif (A-).' },
    { judul: 'Hitung Jarak D+ & D-', isi: 'Ukur jarak tiap rumah ke A+ (D+) dan ke A- (D-).' },
    { judul: 'Nilai Preferensi (V)', isi: 'Hitung kedekatan relatif terhadap solusi ideal: D- / (D- + D+).' },
    { judul: 'Tentukan Peringkat', isi: 'Rumah dengan nilai preferensi V terbesar menempati peringkat pertama.' },
  ],
}

export default function Beranda() {
  const { alternatif, kriteria, metode, hasil, dataKosong } = useData()
  const infoMetode = getInfoMetode(metode)
  const langkahAlur = ALUR_PER_METODE[metode] || ALUR_PER_METODE.SAW

  const [slideIdx, setSlideIdx] = useState(0)
  useEffect(() => {
    setSlideIdx(0)
  }, [metode])

  const juara = hasil?.detailUrut?.[0]
  const juaraRumah = juara ? alternatif.find((a) => a.kode === juara.kode) : null
  const mediaJuara = getMediaRumah(juaraRumah)

  const alasanJuara = juara?.komponenV
    ?.filter((k) => k.r >= 0.999)
    ?.map((k) => k.nama) || []

  const langkahAktif = langkahAlur[slideIdx] || langkahAlur[0]
  const nextSlideIdx = (slideIdx + 1) % langkahAlur.length
  const rumahSlide = alternatif[slideIdx % alternatif.length]
  const rumahNext = alternatif[nextSlideIdx % alternatif.length]
  const mediaSlide = getMediaRumah(rumahSlide)
  const mediaNext = getMediaRumah(rumahNext)

  const formatNomor = (n) => String(n + 1).padStart(2, '0')
  const totalStr = String(langkahAlur.length).padStart(2, '0')

  return (
    <div>
      {/* ─── 1. HERO LAYAR PENUH ───────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-end overflow-hidden bg-[#121414]">
        <div className="absolute inset-0 z-0">
          <MediaRumah
            videoSrc={MEDIA_HERO.video}
            fotoSrc={MEDIA_HERO.foto}
            alt="Video latar hunian"
            fallbackNode={
              <div className="w-full h-full bg-gradient-to-br from-[#0F766E] via-[#134E4A] to-[#121414]" />
            }
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />
        </div>

        {/* Kiri bawah: judul, tujuan, dan tombol */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 pt-32">
          <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3.5 py-1.5 rounded-full mb-5 border border-white/25">
            Kelompok 3 &bull; Metode {infoMetode.nama} &bull; {kriteria.length} Kriteria
          </span>

          <h1
            data-kursor-kamboja="hero"
            className="font-serif text-5xl sm:text-7xl lg:text-8xl text-white leading-[0.98] max-w-3xl mb-5"
          >
            <TeksPerHuruf teks="Temukan Hunian Terbaik Untuk Kamu" segera />
          </h1>

          <p className="text-white/85 text-base sm:text-lg max-w-xl mb-8 leading-relaxed">
            Sistem Pendukung Keputusan berbasis {infoMetode.namaLengkap} untuk membandingkan alternatif hunian secara objektif dan transparan.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/hasil"
              className="inline-flex items-center gap-2 bg-white text-[#161616] hover:bg-[#F5F5F3] font-semibold px-6 py-3 rounded-full text-sm transition-colors shadow-lg"
            >
              Lihat Rekomendasi <ArrowRight size={16} />
            </Link>
            <Link
              to="/perhitungan"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors border border-white/30"
            >
              Pelajari Perhitungan <BookOpen size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 2. LIMA RUMAH BERGAYA PERANGKO ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <BannerDataKosong dataKosong={dataKosong} />

        {/* Pola judul bagian: serif besar di kiri, deskripsi singkat di kanan */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#161616] dark:text-[#F5F5F3] leading-none">
            <TeksPerHuruf teks="Pilihan Hunian" />
          </h2>
          <div className="max-w-sm">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
              {alternatif.length} alternatif hunian yang dievaluasi dengan {kriteria.length} kriteria dan metode {infoMetode.nama}.
            </p>
            <Link
              to="/daftar"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 dark:text-primary-400 hover:underline"
            >
              Lihat semua hunian <ChevronRight size={15} />
            </Link>
          </div>
        </div>

        {/* Desktop 3 + 2 rata tengah, tablet 2 kolom, ponsel 1 */}
        <div className="flex flex-wrap justify-center gap-6">
          {alternatif.map((rumah, idx) => {
            const det = hasil?.detail?.find((d) => d.kode === rumah.kode)
            return (
              <div
                key={rumah.kode}
                className="w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
              >
                <StampCard rumah={rumah} detail={det} index={idx} />
              </div>
            )
          })}
        </div>
      </section>

      {/* ─── 3. JUARA SAAT INI ─────────────────────────────────────────────── */}
      {juaraRumah && juara && (
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.45 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20"
        >
          <div className="bg-white dark:bg-[#1C2020] rounded-2xl border border-black/5 dark:border-white/10 shadow-card overflow-hidden grid lg:grid-cols-12">
            {/* Kiri: gambar atau video besar */}
            <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[420px]">
              <MediaRumah
                videoSrc={mediaJuara.video}
                fotoSrc={mediaJuara.foto1}
                kode={juaraRumah.kode}
                namaRumah={juaraRumah.nama}
                alt={`Juara ${juaraRumah.nama}`}
              />
            </div>

            {/* Kanan: informasi juara */}
            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-semibold px-3 py-1 rounded-full mb-4">
                  <Award size={14} /> Juara Saat Ini &bull; Metode {infoMetode.nama}
                </span>

                <h2 className="font-serif text-4xl sm:text-5xl text-[#161616] dark:text-[#F5F5F3] leading-tight mb-3">
                  <TeksPerHuruf teks={juaraRumah.nama} />
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                  {juaraRumah.keterangan}
                </p>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F5F5F3] dark:bg-[#121414] mb-6">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Nilai Preferensi V</span>
                    <span className="text-2xl font-extrabold font-mono text-primary-700 dark:text-primary-400">
                      <CountUp nilai={juara.v} format={(n) => formatDesimal(n, 4)} />
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">
                      Rating {hasil.ratingRelatifJuara ? '(relatif juara)' : '(V × 5)'}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <StarRating nilai={juara.ratingBintang} ukuran="sm" animasi />
                      <span className="font-bold text-sm text-amber-600 dark:text-amber-400">
                        {formatDesimal2(juara.ratingBintang)}
                      </span>
                    </div>
                  </div>
                </div>

                {alasanJuara.length > 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                    Unggul pada: <strong className="text-[#161616] dark:text-[#F5F5F3]">{alasanJuara.join(', ')}</strong>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/detail/${juaraRumah.kode}`}
                  className="inline-flex items-center gap-2 bg-[#161616] dark:bg-[#F5F5F3] text-white dark:text-[#161616] font-semibold text-sm px-6 py-3 rounded-full transition-opacity hover:opacity-90"
                >
                  Lihat Detail Rumah <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* ─── 4. SLIDER ALUR METODE ─────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
      >
        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Kiri: gambar tegak besar */}
          <div className="lg:col-span-6">
            <div className="relative h-[420px] sm:h-[520px] rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 shadow-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${metode}-${slideIdx}`}
                  layoutId={`alur-slide-media-${slideIdx}`}
                  initial={{ opacity: 0.45, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.45 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-full"
                >
                  <MediaRumah
                    videoSrc={null}
                    fotoSrc={mediaSlide.foto1}
                    kode={rumahSlide?.kode || ''}
                    namaRumah={rumahSlide?.nama || ''}
                    pakaiVideo={false}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Kanan: atas (label, judul serif, tombol bergaris) & bawah (counter, penjelasan, panah, thumbnail berikutnya) */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            {/* Kanan atas */}
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-primary-700 dark:text-primary-400 block mb-3">
                Alur Metode {infoMetode.nama}
              </span>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={`judul-${metode}-${slideIdx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="font-serif text-4xl sm:text-5xl text-[#161616] dark:text-[#F5F5F3] leading-tight mb-6"
                >
                  {langkahAktif.judul}
                </motion.h2>
              </AnimatePresence>
              <Link
                to="/perhitungan"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#161616]/30 dark:border-white/30 text-sm font-semibold text-[#161616] dark:text-[#F5F5F3] hover:bg-[#161616] hover:text-white dark:hover:bg-white dark:hover:text-[#161616] transition-colors"
              >
                Buka Halaman Perhitungan <ArrowRight size={15} />
              </Link>
            </div>

            {/* Kanan bawah */}
            <div className="mt-10 pt-8 border-t border-black/10 dark:border-white/10">
              <div className="flex items-end justify-between gap-4">
                <div className="flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`angka-${metode}-${slideIdx}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="font-mono text-2xl font-bold text-[#161616] dark:text-[#F5F5F3] mb-2"
                    >
                      {formatNomor(slideIdx)}/{totalStr}
                    </motion.div>
                  </AnimatePresence>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-6 max-w-md">
                    {langkahAktif.isi}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSlideIdx((p) => (p - 1 + langkahAlur.length) % langkahAlur.length)}
                      className="w-11 h-11 rounded-full border border-[#161616]/25 dark:border-white/25 flex items-center justify-center hover:bg-[#161616] hover:text-white dark:hover:bg-white dark:hover:text-[#161616] transition-colors"
                      aria-label="Langkah sebelumnya"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((p) => (p + 1) % langkahAlur.length)}
                      className="w-11 h-11 rounded-full border border-[#161616]/25 dark:border-white/25 flex items-center justify-center hover:bg-[#161616] hover:text-white dark:hover:bg-white dark:hover:text-[#161616] transition-colors"
                      aria-label="Langkah berikutnya"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Gambar kecil berikutnya */}
                <motion.button
                  type="button"
                  layoutId={`alur-slide-media-${nextSlideIdx}`}
                  onClick={() => setSlideIdx(nextSlideIdx)}
                  className="hidden sm:block w-24 h-32 rounded-xl overflow-hidden shrink-0 border border-black/10 dark:border-white/10 shadow-sm hover:opacity-90 transition-opacity"
                  title={`Berikutnya: ${langkahAlur[nextSlideIdx].judul}`}
                  aria-label={`Lihat langkah berikutnya: ${langkahAlur[nextSlideIdx].judul}`}
                >
                  <MediaRumah
                    videoSrc={null}
                    fotoSrc={mediaNext.foto1}
                    kode={rumahNext?.kode || ''}
                    namaRumah={rumahNext?.nama || ''}
                    pakaiVideo={false}
                  />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
