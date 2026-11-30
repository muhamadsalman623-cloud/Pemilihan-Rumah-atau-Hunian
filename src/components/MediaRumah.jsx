// src/components/MediaRumah.jsx
// Komponen media pintar: video (lazy-load saat terlihat) -> foto -> PlaceholderImage / cadangan kustom

import { useState, useEffect, useRef } from 'react'
import PlaceholderImage from './PlaceholderImage.jsx'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export default function MediaRumah({
  videoSrc = null,
  fotoSrc = null,
  kode = '',
  namaRumah = '',
  alt = '',
  className = '',
  pakaiVideo = true,
  fallbackNode = null,
}) {
  const containerRef = useRef(null)
  const [terlihat, setTerlihat] = useState(false)
  const [videoGagal, setVideoGagal] = useState(false)
  const [fotoGagal, setFotoGagal] = useState(false)
  const reducedMotion = useReducedMotion()

  // Reset status error saat sumber berubah
  useEffect(() => {
    setVideoGagal(false)
    setFotoGagal(false)
  }, [videoSrc, fotoSrc])

  // Muat video hanya saat terlihat di layar
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setTerlihat(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTerlihat(true)
          observer.disconnect()
        }
      },
      { rootMargin: '150px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const bolehVideo = pakaiVideo && Boolean(videoSrc) && !videoGagal
  const bolehFoto = Boolean(fotoSrc) && !fotoGagal

  // Saat reduced motion: tampilkan foto jika ada; jika tidak ada foto (mis. hero), tampilkan frame pertama video
  if (reducedMotion && bolehFoto) {
    return (
      <div ref={containerRef} className={`w-full h-full ${className}`}>
        <img
          src={fotoSrc}
          alt={alt || namaRumah}
          className="w-full h-full object-cover"
          onError={() => setFotoGagal(true)}
          loading="lazy"
        />
      </div>
    )
  }

  if (bolehVideo) {
    return (
      <div ref={containerRef} className={`relative w-full h-full ${className}`}>
        {terlihat ? (
          <video
            src={videoSrc}
            poster={bolehFoto ? fotoSrc : undefined}
            autoPlay={!reducedMotion}
            muted
            loop={!reducedMotion}
            playsInline
            preload={reducedMotion ? 'metadata' : 'auto'}
            onError={() => setVideoGagal(true)}
            className="w-full h-full object-cover print:hidden"
            aria-label={alt || namaRumah}
          />
        ) : bolehFoto ? (
          <img
            src={fotoSrc}
            alt={alt || namaRumah}
            className="w-full h-full object-cover"
            onError={() => setFotoGagal(true)}
          />
        ) : null}

        {/* Saat cetak, tampilkan foto (jika ada) karena video disembunyikan */}
        {bolehFoto && (
          <img
            src={fotoSrc}
            alt={alt || namaRumah}
            className="hidden print:block w-full h-full object-cover"
            onError={() => setFotoGagal(true)}
          />
        )}
      </div>
    )
  }

  if (bolehFoto) {
    return (
      <div ref={containerRef} className={`w-full h-full ${className}`}>
        <img
          src={fotoSrc}
          alt={alt || namaRumah}
          className="w-full h-full object-cover"
          onError={() => setFotoGagal(true)}
          loading="lazy"
        />
      </div>
    )
  }

  if (fallbackNode) {
    return (
      <div ref={containerRef} className={`w-full h-full ${className}`}>
        {fallbackNode}
      </div>
    )
  }

  return (
    <div ref={containerRef} className={`w-full h-full ${className}`}>
      <PlaceholderImage
        kode={kode}
        namaRumah={namaRumah}
        className="w-full h-full object-cover"
        label={alt || namaRumah}
      />
    </div>
  )
}
