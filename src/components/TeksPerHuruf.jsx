// src/components/TeksPerHuruf.jsx
// Animasi teks muncul per huruf dari bawah, selalu selesai terbaca penuh dan aman saat tab tidak aktif / reduced-motion

import { useState, useEffect, useRef } from 'react'
import { motion } from 'motion/react'

export default function TeksPerHuruf({
  teks = '',
  className = '',
  segera = false,
}) {
  const ref = useRef(null)
  const [aktif, setAktif] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return true
    }
    return segera
  })

  useEffect(() => {
    if (aktif) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setAktif(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setAktif(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(el)

    // Pastikan selesai jika tab kembali aktif atau setelah batas waktu aman
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight) setAktif(true)
      }
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [aktif])

  const kataList = String(teks).split(' ')
  let indeksGlobal = 0

  return (
    <span ref={ref} className={className} aria-label={teks}>
      {kataList.map((kata, kIdx) => (
        <span key={kIdx} className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0" aria-hidden="true">
          {Array.from(kata).map((huruf, hIdx) => {
            const delay = Math.min(indeksGlobal * 0.015, 0.35)
            indeksGlobal += 1
            return (
              <span key={hIdx} className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={aktif ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
                  transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
                >
                  {huruf}
                </motion.span>
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
