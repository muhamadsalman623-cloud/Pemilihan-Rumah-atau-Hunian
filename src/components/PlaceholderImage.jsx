// src/components/PlaceholderImage.jsx
// Gambar pengganti SVG jika foto rumah tidak tersedia
// Menampilkan nama rumah + warna unik per kode

const WARNA_PER_KODE = {
  A1: { bg: '#E0F2FE', fg: '#0369A1', accent: '#7DD3FC' }, // biru muda
  A2: { bg: '#F0FDF4', fg: '#15803D', accent: '#86EFAC' }, // hijau
  A3: { bg: '#FEF3C7', fg: '#B45309', accent: '#FCD34D' }, // amber
  A4: { bg: '#FEE2E2', fg: '#B91C1C', accent: '#FCA5A5' }, // merah muda
  A5: { bg: '#F5F3FF', fg: '#6D28D9', accent: '#C4B5FD' }, // ungu
}

const DEFAULT_WARNA = { bg: '#F1F5F9', fg: '#475569', accent: '#CBD5E1' }

/**
 * @param {string} kode       - kode alternatif (A1..A5)
 * @param {string} namaRumah  - nama untuk ditampilkan
 * @param {string} className  - kelas CSS tambahan
 * @param {string} label      - teks alternatif aksesibilitas
 */
export default function PlaceholderImage({ kode, namaRumah, className = '', label }) {
  const w = WARNA_PER_KODE[kode] || DEFAULT_WARNA
  const altText = label || `Ilustrasi pengganti untuk ${namaRumah}`

  return (
    <svg
      viewBox="0 0 400 300"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={altText}
    >
      {/* Latar */}
      <rect width="400" height="300" fill={w.bg} />

      {/* Langit sederhana */}
      <rect x="0" y="0" width="400" height="160" fill={w.accent} opacity="0.3" />

      {/* Badan rumah */}
      <rect x="100" y="130" width="200" height="130" rx="4" fill={w.fg} opacity="0.85" />

      {/* Atap */}
      <polygon points="80,130 200,60 320,130" fill={w.fg} />

      {/* Jendela kiri */}
      <rect x="125" y="165" width="55" height="45" rx="3" fill="white" opacity="0.7" />
      <line x1="152" y1="165" x2="152" y2="210" stroke={w.fg} strokeWidth="1.5" />
      <line x1="125" y1="187" x2="180" y2="187" stroke={w.fg} strokeWidth="1.5" />

      {/* Jendela kanan */}
      <rect x="220" y="165" width="55" height="45" rx="3" fill="white" opacity="0.7" />
      <line x1="247" y1="165" x2="247" y2="210" stroke={w.fg} strokeWidth="1.5" />
      <line x1="220" y1="187" x2="275" y2="187" stroke={w.fg} strokeWidth="1.5" />

      {/* Pintu */}
      <rect x="170" y="210" width="60" height="50" rx="3" fill="white" opacity="0.6" />

      {/* Tanah */}
      <rect x="0" y="260" width="400" height="40" fill={w.accent} opacity="0.5" />

      {/* Nama rumah */}
      <text
        x="200" y="284"
        textAnchor="middle"
        fontSize="13"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="600"
        fill={w.fg}
      >
        {namaRumah}
      </text>

      {/* Label ilustrasi AI (kecil di sudut) */}
      <text
        x="8" y="295"
        fontSize="8"
        fontFamily="sans-serif"
        fill={w.fg}
        opacity="0.5"
      >
        Ilustrasi pengganti
      </text>
    </svg>
  )
}
