// src/components/StarRating.jsx
// Bintang yang bisa terisi sebagian (untuk rating hasil V×5 dan skala keamanan)
// Bintang terisi penuh, sebagian, atau kosong

import { motion } from 'motion/react'

/**
 * @param {number} nilai       - rating 0 sampai 5 (bisa desimal)
 * @param {number} maks        - jumlah bintang total (default 5)
 * @param {string} ukuran      - ukuran bintang: 'sm' | 'md' | 'lg'
 * @param {boolean} animasi    - apakah bintang terisi satu per satu
 * @param {string} label       - label aksesibilitas
 */
export default function StarRating({
  nilai = 0,
  maks = 5,
  ukuran = 'md',
  animasi = false,
  label,
}) {
  const ukuranMap = { sm: 14, md: 18, lg: 24 }
  const px = ukuranMap[ukuran] || 18

  // Hitung berapa bintang penuh, sebagian, dan kosong
  const penuh   = Math.floor(nilai)
  const sisa    = nilai - penuh       // 0 sampai <1
  const kosong  = maks - penuh - (sisa > 0 ? 1 : 0)

  const idGrad = `grad-${Math.random().toString(36).slice(2, 7)}`

  const BintangItem = ({ idx, isi, persen = 100 }) => {
    const tampilan = (
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {persen < 100 && persen > 0 && (
          <defs>
            <linearGradient id={`${idGrad}-${idx}`} x1="0" x2="1" y1="0" y2="0">
              <stop offset={`${persen}%`} stopColor="#F59E0B" />
              <stop offset={`${persen}%`} stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
        )}
        <path
          d="M12 2l2.9 6.26 6.1.53-4.7 4.07 1.47 6.14L12 15.77l-5.77 3.23 1.47-6.14L3 8.79l6.1-.53L12 2z"
          fill={
            isi === 'penuh'
              ? '#F59E0B'
              : isi === 'sebagian'
              ? `url(#${idGrad}-${idx})`
              : '#E2E8F0'
          }
        />
      </svg>
    )

    if (animasi) {
      return (
        <motion.span
          key={idx}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: idx * 0.08, duration: 0.2, type: 'spring' }}
        >
          {tampilan}
        </motion.span>
      )
    }

    return <span>{tampilan}</span>
  }

  const bintangList = []

  // Bintang penuh
  for (let i = 0; i < penuh; i++) {
    bintangList.push(<BintangItem key={i} idx={i} isi="penuh" />)
  }

  // Bintang sebagian
  if (sisa > 0) {
    bintangList.push(
      <BintangItem key={penuh} idx={penuh} isi="sebagian" persen={Math.round(sisa * 100)} />
    )
  }

  // Bintang kosong
  for (let i = 0; i < kosong; i++) {
    const idx = penuh + (sisa > 0 ? 1 : 0) + i
    bintangList.push(<BintangItem key={idx} idx={idx} isi="kosong" />)
  }

  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={label || `Rating ${nilai.toFixed(1)} dari ${maks}`}
    >
      {bintangList}
    </span>
  )
}
