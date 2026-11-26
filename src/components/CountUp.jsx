// src/components/CountUp.jsx
// Angka yang menghitung naik dari 0 ke nilai target saat muncul di layar

import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'

/**
 * @param {number}   nilai      - nilai akhir
 * @param {number}   durasi     - durasi animasi ms (default 700)
 * @param {Function} format     - fungsi format angka (opsional)
 */
export default function CountUp({ nilai = 0, durasi = 700, format }) {
  const ref = useRef(null)
  const terlihat = useInView(ref, { once: true })
  const [angka, setAngka] = useState(0)

  useEffect(() => {
    if (!terlihat) return

    const mulai = performance.now()

    const animasi = (waktu) => {
      const progres = Math.min((waktu - mulai) / durasi, 1)
      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progres, 3)
      setAngka(nilai * eased)

      if (progres < 1) requestAnimationFrame(animasi)
    }

    requestAnimationFrame(animasi)
  }, [terlihat, nilai, durasi])

  const tampil = format ? format(angka) : angka.toFixed(2)

  return <span ref={ref}>{tampil}</span>
}
