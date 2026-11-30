// src/components/KursorKamboja.jsx
// Kursor bunga kamboja SVG buatan sendiri yang berganti warna, hanya di atas judul hero dan footer pada perangkat bermouse

import { useState, useEffect } from 'react'
import { motion } from 'motion/react'

const WARNA_KELOPAK = ['#FFFFFF', '#FDE68A', '#99F6E4', '#FECDD3', '#FDBA74']

export default function KursorKamboja() {
  const [bolehTampil, setBolehTampil] = useState(false)
  const [posisi, setPosisi] = useState({ x: -100, y: -100 })
  const [aktif, setAktif] = useState(false)
  const [warnaIdx, setWarnaIdx] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const pointerFine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!pointerFine || reduced) return

    setBolehTampil(true)

    const onMove = (e) => {
      setPosisi({ x: e.clientX, y: e.clientY })
      const target = e.target?.closest?.('[data-kursor-kamboja]')
      setAktif(Boolean(target))
    }

    const onLeave = () => setAktif(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    const interval = setInterval(() => {
      setWarnaIdx((p) => (p + 1) % WARNA_KELOPAK.length)
    }, 1400)

    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      clearInterval(interval)
    }
  }, [])

  if (!bolehTampil || !aktif) return null

  const warna = WARNA_KELOPAK[warnaIdx]

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[100] no-print"
      animate={{ x: posisi.x - 18, y: posisi.y - 18, rotate: warnaIdx * 24 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.4 }}
    >
      <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
        {/* 5 kelopak bunga kamboja */}
        {[0, 72, 144, 216, 288].map((sudut) => (
          <g key={sudut} transform={`rotate(${sudut} 32 32)`}>
            <path
              d="M32 32 C24 22, 23 10, 32 6 C41 10, 40 22, 32 32 Z"
              fill={warna}
              fillOpacity="0.92"
              stroke="#161616"
              strokeOpacity="0.18"
              strokeWidth="1"
              style={{ transition: 'fill 0.6s ease' }}
            />
          </g>
        ))}
        {/* Pusat kuning kamboja */}
        <circle cx="32" cy="32" r="6" fill="#F59E0B" />
      </svg>
    </motion.div>
  )
}
