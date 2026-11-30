// src/components/Footer.jsx
// Footer panorama hampir satu layar: judul serif putih, tombol kapsul, kaca buram, menu & Kelompok 3

import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useData } from '../App.jsx'
import { MEDIA_FOOTER } from '../data/media.js'
import { getInfoMetode } from '../lib/spk.js'
import MediaRumah from './MediaRumah.jsx'
import TeksPerHuruf from './TeksPerHuruf.jsx'

const MENU_FOOTER = [
  { ke: '/', label: 'Beranda' },
  { ke: '/daftar', label: 'Daftar Rumah' },
  { ke: '/kriteria', label: 'Kriteria & Bobot' },
  { ke: '/perhitungan', label: 'Perhitungan' },
  { ke: '/hasil', label: 'Hasil Peringkat' },
  { ke: '/kelola', label: 'Kelola Data' },
]

export default function Footer() {
  const { metode } = useData()
  const infoMetode = getInfoMetode(metode)
  const tahun = new Date().getFullYear()

  return (
    <footer className="no-print relative min-h-[75vh] flex flex-col justify-between overflow-hidden text-white mt-16">
      {/* Latar panorama video / foto / gradasi senja */}
      <div className="absolute inset-0 z-0">
        <MediaRumah
          videoSrc={MEDIA_FOOTER.video}
          fotoSrc={MEDIA_FOOTER.foto}
          alt="Panorama hunian senja"
          fallbackNode={
            <div className="w-full h-full bg-gradient-to-br from-[#162725] via-[#6B3B2B] to-[#D97706]" />
          }
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75" />
      </div>

      {/* Kiri atas: judul serif 2 baris + tombol putih kapsul */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24">
        <h2
          data-kursor-kamboja="footer"
          className="font-serif text-4xl sm:text-6xl lg:text-7xl leading-[1.05] max-w-2xl mb-8"
        >
          <TeksPerHuruf teks="Temukan Hunian Terbaik" />
          <br />
          <TeksPerHuruf teks="Dengan Keputusan Tepat" />
        </h2>
        <Link
          to="/hasil"
          className="inline-flex items-center gap-2 bg-white text-[#161616] hover:bg-[#F5F5F3] font-semibold text-sm px-6 py-3 rounded-full transition-colors shadow-lg"
        >
          Lihat Peringkat {infoMetode.nama} <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* Bawah: lapisan kaca buram */}
      <div className="relative z-10 mt-12 backdrop-blur-md bg-white/10 border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-2xl">SPK Pemilihan Rumah atau Hunian</p>
            <p className="text-xs text-white/75 mt-1">
              Metode aktif: {infoMetode.namaLengkap}
            </p>
          </div>

          <nav aria-label="Menu footer" className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 text-sm">
            {MENU_FOOTER.map((m, idx) => (
              <motion.div
                key={m.ke}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
              >
                <Link
                  to={m.ke}
                  className="text-white/85 hover:text-white transition-colors"
                >
                  {m.label}
                </Link>
              </motion.div>
            ))}
          </nav>
        </div>

        <div className="border-t border-white/15 py-4 text-center text-xs text-white/75 px-4">
          Kelompok 3 &mdash; Sistem Pendukung Keputusan &mdash; {tahun}
        </div>
      </div>
    </footer>
  )
}
