// src/components/RumahGambar.jsx
// Komponen gambar rumah: pakai foto asli jika ada, placeholder SVG jika tidak

import { useState } from 'react'
import PlaceholderImage from './PlaceholderImage.jsx'

/**
 * @param {string} src        - path foto (mis. /images/a1-kontrakan-1.jpg)
 * @param {string} kode       - kode alternatif (A1..A5)
 * @param {string} namaRumah  - nama untuk alt text
 * @param {string} className  - kelas CSS gambar
 * @param {string} alt        - teks alternatif custom
 */
export default function RumahGambar({ src, kode, namaRumah, className = '', alt }) {
  const [gagal, setGagal] = useState(false)

  if (gagal || !src) {
    return (
      <PlaceholderImage
        kode={kode}
        namaRumah={namaRumah}
        className={className}
        label={alt || namaRumah}
      />
    )
  }

  return (
    <img
      src={src}
      alt={alt || namaRumah}
      className={className}
      onError={() => setGagal(true)}
      loading="lazy"
    />
  )
}
