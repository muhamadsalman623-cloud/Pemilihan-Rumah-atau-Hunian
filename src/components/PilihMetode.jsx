// src/components/PilihMetode.jsx
// Pemilih metode SPK (SAW, WP, TOPSIS) yang tersinkronisasi antar halaman

import { useData } from '../App.jsx'
import { METODE_SPK } from '../lib/spk.js'

const DAFTAR_METODE = ['SAW', 'WP', 'TOPSIS']

export default function PilihMetode({ className = '' }) {
  const { metode, ubahMetode } = useData()

  return (
    <div className={`no-print flex flex-wrap items-center gap-3 ${className}`}>
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Metode SPK:
      </span>
      <div
        className="inline-flex rounded-full bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700"
        role="group"
        aria-label="Pilih metode SPK"
      >
        {DAFTAR_METODE.map((m) => {
          const aktif = metode === m
          return (
            <button
              key={m}
              type="button"
              onClick={() => ubahMetode(m)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                aktif
                  ? 'bg-primary-700 dark:bg-primary-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title={METODE_SPK[m].namaLengkap}
              aria-pressed={aktif}
            >
              {m}
            </button>
          )
        })}
      </div>
      <span className="text-xs text-slate-500 dark:text-slate-400 hidden md:inline">
        {METODE_SPK[metode]?.namaLengkap}
      </span>
    </div>
  )
}
