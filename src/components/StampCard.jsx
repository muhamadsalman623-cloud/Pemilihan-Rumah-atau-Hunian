// src/components/StampCard.jsx
// Kartu bergaya perangko: latar gradasi pastel buram, bingkai putih bergerigi, nama & keterangan di bawah

import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { TrendingUp } from 'lucide-react'
import { useData } from '../App.jsx'
import { getMediaRumah } from '../data/media.js'
import { getNilaiAlternatif } from '../data/kriteria.js'
import { formatDesimal, formatDesimal2, formatNilaiKriteria } from '../lib/format.js'
import MediaRumah from './MediaRumah.jsx'
import StarRating from './StarRating.jsx'

const PASTEL_GRADS = [
  'from-teal-200/70 via-emerald-100/70 to-amber-100/70 dark:from-teal-900/40 dark:via-emerald-900/30 dark:to-amber-900/30',
  'from-sky-200/70 via-indigo-100/70 to-rose-100/70 dark:from-sky-900/40 dark:via-indigo-900/30 dark:to-rose-900/30',
  'from-amber-200/70 via-orange-100/70 to-teal-100/70 dark:from-amber-900/40 dark:via-orange-900/30 dark:to-teal-900/30',
  'from-emerald-200/70 via-cyan-100/70 to-slate-200/70 dark:from-emerald-900/40 dark:via-cyan-900/30 dark:to-slate-800/40',
  'from-rose-200/70 via-amber-100/70 to-teal-100/70 dark:from-rose-900/40 dark:via-amber-900/30 dark:to-teal-900/30',
]

export default function StampCard({ rumah, detail, index = 0, tampilLengkap = false }) {
  const { kriteria, hasil } = useData()
  const media = getMediaRumah(rumah)
  const pastel = PASTEL_GRADS[index % PASTEL_GRADS.length]
  const peringkat = detail?.peringkat
  const v = detail?.v
  const bintang = detail?.ratingBintang

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="group relative rounded-2xl overflow-hidden bg-white/80 dark:bg-[#1C2020] border border-black/5 dark:border-white/10 shadow-card hover:shadow-card-hover transition-shadow duration-300"
    >
      <Link to={`/detail/${rumah.kode}`} className="block p-5">
        {/* Latar gradasi pastel buram */}
        <div className={`relative rounded-2xl p-5 sm:p-6 bg-gradient-to-br ${pastel} stamp-pastel-bg overflow-hidden`}>
          <div className="absolute -inset-4 blur-2xl opacity-60 pointer-events-none" aria-hidden="true" />

          {/* Badge kode & peringkat */}
          <div className="relative z-10 flex items-center justify-between mb-3">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#161616]/80 text-white">
              {rumah.kode}
            </span>
            {peringkat && (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                peringkat === 1 ? 'bg-amber-500 text-white' : 'bg-white/90 text-[#161616]'
              }`}>
                #{peringkat}
              </span>
            )}
          </div>

          {/* Bingkai perangko putih bergerigi */}
          <div className="relative z-10 mx-auto max-w-[220px] aspect-[3/4] stamp-frame transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-1.5deg] group-hover:scale-[1.02]">
            <div className="w-full h-full overflow-hidden bg-slate-200">
              <MediaRumah
                videoSrc={null}
                fotoSrc={media.foto1}
                kode={rumah.kode}
                namaRumah={rumah.nama}
                alt={`Foto ${rumah.nama}`}
                pakaiVideo={false}
              />
            </div>
          </div>
        </div>

        {/* Nama & keterangan di bawah */}
        <div className="pt-4">
          <h3 className="font-serif text-2xl text-[#161616] dark:text-[#F5F5F3] leading-snug mb-1">
            {rumah.nama}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
            {rumah.keterangan || 'Hunian alternatif evaluasi SPK.'}
          </p>

          {tampilLengkap && (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400 mb-3 pt-2 border-t border-black/5 dark:border-white/10">
              {kriteria.slice(0, 6).map((k) => {
                const val = getNilaiAlternatif(rumah, k.kode)
                return (
                  <span key={k.kode} className="truncate">
                    <strong className="text-[#161616] dark:text-[#F5F5F3]">{k.kode}:</strong>{' '}
                    {val !== undefined ? formatNilaiKriteria(k, val) : '-'}
                  </span>
                )
              })}
            </div>
          )}

          {v !== undefined && (
            <div className="flex items-center justify-between pt-3 border-t border-black/5 dark:border-white/10">
              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-primary-700 dark:text-primary-400">
                <TrendingUp size={12} /> V = {formatDesimal(v, 4)}
              </span>
              {bintang !== undefined && (
                <div className="flex items-center gap-1.5">
                  <StarRating
                    nilai={bintang}
                    ukuran="sm"
                    label={`Rating ${formatDesimal2(bintang)}${hasil?.ratingRelatifJuara ? ' relatif terhadap juara' : ''}`}
                  />
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    {formatDesimal2(bintang)}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.article>
  )
}
