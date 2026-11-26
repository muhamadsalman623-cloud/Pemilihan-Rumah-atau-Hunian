// src/pages/DaftarRumah.jsx
// Daftar semua rumah dengan pencarian dan urutan

import { useState, useMemo } from 'react'
import { motion } from 'motion/react'
import { Search, SlidersHorizontal, AlertCircle } from 'lucide-react'
import { useData } from '../App.jsx'
import HouseCard from '../components/HouseCard.jsx'
import { adalahDataContoh } from '../lib/storage.js'

const OPSI_URUTAN = [
  { nilai: 'peringkat',  label: 'Peringkat Terbaik' },
  { nilai: 'biaya',      label: 'Biaya Termurah' },
  { nilai: 'jarak',      label: 'Jarak Terdekat' },
  { nilai: 'bangunan',   label: 'Bangunan Terluas' },
  { nilai: 'lahan',      label: 'Lahan Terluas' },
  { nilai: 'parkir',     label: 'Parkir Terluas' },
  { nilai: 'keamanan',   label: 'Keamanan Tertinggi' },
]

export default function DaftarRumah() {
  const { alternatif, hasil } = useData()
  const isContoh = adalahDataContoh(alternatif)

  const [cari, setCari] = useState('')
  const [urutan, setUrutan] = useState('peringkat')

  // Gabungkan data alternatif dengan hasil perhitungan
  const dataGabung = useMemo(() => {
    return alternatif.map((a) => ({
      rumah: a,
      detail: hasil?.detail?.find((d) => d.kode === a.kode),
    }))
  }, [alternatif, hasil])

  // Filter pencarian
  const terfilter = useMemo(() => {
    const kata = cari.toLowerCase()
    return dataGabung.filter(({ rumah }) =>
      rumah.nama.toLowerCase().includes(kata) ||
      rumah.kode.toLowerCase().includes(kata)
    )
  }, [dataGabung, cari])

  // Urutkan
  const terurut = useMemo(() => {
    return [...terfilter].sort((a, b) => {
      switch (urutan) {
        case 'peringkat': return (a.detail?.peringkat || 99) - (b.detail?.peringkat || 99)
        case 'biaya':     return a.rumah.b1 - b.rumah.b1
        case 'jarak':     return a.rumah.b3 - b.rumah.b3
        case 'bangunan':  return b.rumah.b2 - a.rumah.b2
        case 'lahan':     return b.rumah.b5 - a.rumah.b5
        case 'parkir':    return b.rumah.b4 - a.rumah.b4
        case 'keamanan':  return b.rumah.b6 - a.rumah.b6
        default: return 0
      }
    })
  }, [terfilter, urutan])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">
          Daftar Hunian
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          {alternatif.length} hunian dievaluasi dengan metode SAW
        </p>
        {/* Label data contoh */}
        {isContoh && (
          <div className="mt-3 flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400
            bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700
            rounded-xl px-4 py-2 w-fit">
            <AlertCircle size={15} />
            Data contoh, bukan hasil survei
          </div>
        )}
      </div>

      {/* Filter & urutan */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama hunian..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
              bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-100
              placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500
              text-sm transition-colors"
            aria-label="Cari hunian"
          />
        </div>

        {/* Urutan */}
        <div className="relative flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-slate-400 shrink-0" />
          <select
            value={urutan}
            onChange={(e) => setUrutan(e.target.value)}
            className="pl-3 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700
              bg-white dark:bg-[#1E293B] text-slate-800 dark:text-slate-100
              focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm appearance-none cursor-pointer"
            aria-label="Urutan tampilan"
          >
            {OPSI_URUTAN.map((o) => (
              <option key={o.nilai} value={o.nilai}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pesan jika < 2 alternatif */}
      {alternatif.length < 2 && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700
          rounded-2xl p-6 text-center mb-8">
          <AlertCircle size={40} className="text-amber-500 mx-auto mb-3" />
          <p className="text-amber-700 dark:text-amber-300 font-semibold">
            Peringkat memerlukan minimal 2 alternatif
          </p>
          <p className="text-amber-600 dark:text-amber-400 text-sm mt-1">
            Tambahkan hunian melalui menu Kelola Data.
          </p>
        </div>
      )}

      {/* Kartu hasil */}
      {terurut.length === 0 ? (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Tidak ada hunian ditemukan</p>
          <p className="text-sm">Coba kata kunci lain</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {terurut.map(({ rumah, detail }, idx) => (
            <HouseCard key={rumah.kode} rumah={rumah} detail={detail} index={idx} />
          ))}
        </div>
      )}
    </div>
  )
}
