// src/components/RumahGambar.jsx
// Komponen gambar rumah: pakai foto asli jika ada, placeholder SVG jika tidak

import { useState, useEffect } from 'react'
import PlaceholderImage from './PlaceholderImage.jsx'

export default function RumahGambar({ src, kode, namaRumah, className = '', alt }) {
  const [gagal, setGagal] = useState(false)

  useEffect(() => {
    setGagal(false)
  }, [src])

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
