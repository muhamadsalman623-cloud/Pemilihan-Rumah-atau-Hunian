// src/components/HouseCard.jsx
// Kartu rumah untuk halaman Daftar Rumah

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { MapPin, Ruler, Car, TreePine, Shield, TrendingUp } from 'lucide-react'
import RumahGambar from './RumahGambar.jsx'
import StarRating from './StarRating.jsx'
import { formatRupiah, formatM2, formatKm, formatDesimal2, formatDesimal } from '../lib/format.js'
import { getKeamanan } from '../lib/keamanan.js'

const WARNA_PERINGKAT = {
  1: 'bg-amber-500 text-white',
  2: 'bg-slate-400 text-white',
  3: 'bg-amber-700 text-white',
}

export default function HouseCard({ rumah, detail, index = 0 }) {
  const infoKeamanan = getKeamanan(rumah.b6)
  const peringkat = detail?.peringkat
  const v         = detail?.v
  const bintang   = detail?.ratingBintang

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      className="group bg-white dark:bg-[#1E293B] rounded-2xl shadow-card hover:shadow-card-hover
        border border-slate-100 dark:border-slate-700 overflow-hidden
        transition-shadow duration-300 cursor-pointer"
    >
      <Link to={`/detail/${rumah.kode}`} className="block" aria-label={`Lihat detail ${rumah.nama}`}>
        {/* Gambar */}
        <div className="relative overflow-hidden h-48">
          <RumahGambar
            src={rumah.foto1}
            kode={rumah.kode}
            namaRumah={rumah.nama}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            alt={`Foto ${rumah.nama}`}
          />
          {/* Badge kode */}
          <span className="absolute top-3 left-3 bg-primary-700 text-white text-xs font-bold px-2 py-1 rounded-lg">
            {rumah.kode}
          </span>
          {/* Badge peringkat */}
          {peringkat && (
            <span className={`absolute top-3 right-3 text-xs font-bold px-2 py-1 rounded-lg
              ${WARNA_PERINGKAT[peringkat] || 'bg-slate-700 text-white'}`}>
              #{peringkat}
            </span>
          )}
        </div>

        {/* Konten */}
        <div className="p-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1 leading-tight">
            {rumah.nama}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs mb-3 line-clamp-2">
            {rumah.keterangan}
          </p>

          {/* Harga */}
          <p className="text-primary-700 dark:text-primary-400 font-bold text-lg mb-3">
            {formatRupiah(rumah.b1)}<span className="text-xs font-normal text-slate-500">/bln</span>
          </p>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-600 dark:text-slate-400 mb-3">
            <span className="flex items-center gap-1">
              <Ruler size={12} className="text-primary-600 shrink-0" />
              {formatM2(rumah.b2)} bangunan
            </span>
            <span className="flex items-center gap-1">
              <TreePine size={12} className="text-green-600 shrink-0" />
              {formatM2(rumah.b5)} lahan
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={12} className="text-red-500 shrink-0" />
              {formatKm(rumah.b3)} dari kampus
            </span>
            <span className="flex items-center gap-1">
              <Car size={12} className="text-slate-500 shrink-0" />
              {formatM2(rumah.b4)} parkir
            </span>
          </div>

          {/* Keamanan & rating */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
            <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Shield size={12} className="text-primary-600" />
              {infoKeamanan.label}
            </span>
            {v !== undefined && (
              <div className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <TrendingUp size={11} /> V = {formatDesimal(v, 4)}
                </span>
                {bintang !== undefined && (
                  <StarRating nilai={bintang} ukuran="sm" label={`Rating hasil ${formatDesimal2(bintang)}`} />
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
