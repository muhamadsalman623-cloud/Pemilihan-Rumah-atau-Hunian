// src/data/media.js
// Registri terpusat seluruh file media (video & foto) menggunakan import.meta.env.BASE_URL
// Cukup menaruh file bernama sesuai di public/videos/ atau public/images/, tanpa mengubah kode.

const BASE = import.meta.env.BASE_URL || '/'

function assetUrl(relatif) {
  const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`
  const cleanRel = String(relatif || '').replace(/^\/+/, '')
  return `${cleanBase}${cleanRel}`
}

export const MEDIA_HERO = {
  video: assetUrl('videos/hero.mp4'),
  foto: null, // Jika hero belum punya foto, tampilkan frame pertama video saat reduced-motion / print
}

export const MEDIA_FOOTER = {
  video: assetUrl('videos/footer.mp4'),
  foto: assetUrl('images/footer.jpg'),
}

export const MEDIA_RUMAH = {
  A1: {
    video: assetUrl('videos/a1-kontrakan.mp4'),
    foto1: assetUrl('images/a1-kontrakan-1.jpg'),
    foto2: assetUrl('images/a1-kontrakan-2.jpg'),
  },
  A2: {
    video: assetUrl('videos/a2-minimalis.mp4'),
    foto1: assetUrl('images/a2-minimalis-1.jpg'),
    foto2: assetUrl('images/a2-minimalis-2.jpg'),
  },
  A3: {
    video: assetUrl('videos/a3-kayu.mp4'),
    foto1: assetUrl('images/a3-kayu-1.jpg'),
    foto2: assetUrl('images/a3-kayu-2.jpg'),
  },
  A4: {
    video: assetUrl('videos/a4-subsidi.mp4'),
    foto1: assetUrl('images/a4-subsidi-1.jpg'),
    foto2: assetUrl('images/a4-subsidi-2.jpg'),
  },
  A5: {
    video: assetUrl('videos/a5-komplek.mp4'),
    foto1: assetUrl('images/a5-komplek-1.jpg'),
    foto2: assetUrl('images/a5-komplek-2.jpg'),
  },
}

/**
 * Ambil sumber media rumah (video, foto1, foto2) dengan dukungan rumah buatan pengguna
 * @param {object} rumah
 * @returns {{ video: string|null, foto1: string|null, foto2: string|null, adalahBawaan: boolean }}
 */
export function getMediaRumah(rumah) {
  if (!rumah) return { video: null, foto1: null, foto2: null, adalahBawaan: false }
  const bawaan = MEDIA_RUMAH[rumah.kode]
  if (bawaan && !rumah.buatanPengguna) {
    return {
      video: bawaan.video,
      foto1: rumah.foto1?.startsWith('data:') ? rumah.foto1 : bawaan.foto1,
      foto2: rumah.foto2?.startsWith('data:') ? rumah.foto2 : bawaan.foto2,
      adalahBawaan: true,
    }
  }
  return {
    video: null,
    foto1: rumah.foto1 || null,
    foto2: rumah.foto2 || null,
    adalahBawaan: false,
  }
}
