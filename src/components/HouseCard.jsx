// src/components/HouseCard.jsx
// Kartu rumah dinamis mengikuti daftar kriteria dan metode SPK terpilih

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { TrendingUp } from 'lucide-react'
import { useData } from '../App.jsx'
import { getNilaiAlternatif } from '../data/kriteria.js'
import RumahGambar from './RumahGambar.jsx'
import StarRating from './StarRating.jsx'
import { formatDesimal2, formatDesimal, formatNilaiKriteria } from '../lib/format.js'

const WARNA_PERINGKAT = {
  1: 'bg-amber-500 text-white',
  2: 'bg-slate-400 text-white',
  3: 'bg-amber-700 text-white',
}

export default function HouseCard({ rumah, detail, index = 0 }) {
  const { kriteria, hasil } = useData()
  const peringkat = detail?.peringkat
  const v = detail?.v
  const bintang = detail?.ratingBintang

  const kriteriaUtama = kriteria[0]
  const nilaiUtama = kriteriaUtama ? getNilaiAlternatif(rumah, kriteriaUtama.kode) : undefined
  const kriteriaRingkas = kriteria.slice(1, 5)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      className="group bg-white dark:bg-[#1E293B] rounded-2xl shadow-card hover:shadow-card-hover
        border border-slate-100 dark:border-slate-700 overflow-hidden transition-shadow duration-300 cursor-pointer"
    >
      <Link to={`/detail/${rumah.kode}`} className="block" aria-label={`Lihat detail ${rumah.nama}`}>
        <div className="relative overflow-hidden h-48">
          <RumahGambar
            src={rumah.foto1}
            kode={rumah.kode}
            namaRumah={rumah.nama}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            alt={`Foto ${rumah.nama}`}
          />
          <span className="absolute top-3 left-3 bg-primary-700 text-white text-xs font-bold px-2 py-1 rounded-lg">
            {rumah.kode}
          </span>
          {peringkat && (
            <span className={`absolute top-3 right-3 text-xs font-bold px-2 py-1 rounded-lg ${WARNA_PERINGKAT[peringkat] || 'bg-slate-700 text-white'}`}>
              #{peringkat}
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base mb-1 leading-tight">
            {rumah.nama}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs mb-3 line-clamp-2">
            {rumah.keterangan}
          </p>

          {kriteriaUtama && (
            <p className="text-primary-700 dark:text-primary-400 font-bold text-lg mb-3">
              {nilaiUtama !== undefined ? formatNilaiKriteria(kriteriaUtama, nilaiUtama) : 'Belum diisi'}
            </p>
          )}

          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400 mb-3">
            {kriteriaRingkas.map((k) => {
              const val = getNilaiAlternatif(rumah, k.kode)
              return (
                <span key={k.kode} className="truncate" title={`${k.nama}: ${formatNilaiKriteria(k, val)}`}>
                  <strong className="text-slate-700 dark:text-slate-300">{k.kode}:</strong>{' '}
                  {val !== undefined ? formatNilaiKriteria(k, val) : '-'}
                </span>
              )
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {kriteria.length} kriteria
            </span>
            {v !== undefined && (
              <div className="flex flex-col items-end gap-0.5">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <TrendingUp size={11} /> V = {formatDesimal(v, 4)}
                </span>
                {bintang !== undefined && (
                  <StarRating
                    nilai={bintang}
                    ukuran="sm"
                    label={`Rating ${formatDesimal2(bintang)}${hasil?.ratingRelatifJuara ? ' relatif terhadap juara' : ''}`}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
