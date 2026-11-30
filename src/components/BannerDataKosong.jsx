// src/components/BannerDataKosong.jsx
// Peringatan jika ada rumah yang belum mengisi nilai kriteria baru

import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight } from 'lucide-react'

export default function BannerDataKosong({ dataKosong = [], tampilkanTombol = true }) {
  if (!dataKosong || dataKosong.length === 0) return null

  return (
    <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 rounded-2xl p-5 mb-6">
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-bold text-amber-900 dark:text-amber-200 text-sm sm:text-base mb-1">
            Peringkat belum dapat dihitung — ada nilai kriteria yang masih kosong
          </h3>
          <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300 mb-3">
            Lengkapi nilai untuk semua rumah di bawah ini terlebih dahulu:
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200 mb-3">
            {dataKosong.map((item) => (
              <li key={item.kode} className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold">{item.kode} ({item.nama}):</span>
                <span>
                  belum diisi{' '}
                  {item.kriteriaKosong.map((k) => `${k.kode} (${k.nama})`).join(', ')}
                </span>
              </li>
            ))}
          </ul>
          {tampilkanTombol && (
            <Link
              to="/kelola"
              className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-colors"
            >
              Lengkapi di Kelola Data <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
