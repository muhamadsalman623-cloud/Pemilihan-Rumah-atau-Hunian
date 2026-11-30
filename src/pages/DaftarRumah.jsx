// src/pages/DaftarRumah.jsx
// Daftar semua rumah bergaya kartu perangko dengan pencarian dan urutan dinamis

import { useState, useMemo } from 'react'
import { Search, SlidersHorizontal, AlertCircle } from 'lucide-react'
import { useData } from '../App.jsx'
import { getNilaiAlternatif } from '../data/kriteria.js'
import { getInfoMetode } from '../lib/spk.js'
import StampCard from '../components/StampCard.jsx'
import BannerDataKosong from '../components/BannerDataKosong.jsx'
import { adalahDataContoh } from '../lib/storage.js'

export default function DaftarRumah() {
  const { alternatif, kriteria, metode, hasil, dataKosong } = useData()
  const isContoh = adalahDataContoh(alternatif)
  const infoMetode = getInfoMetode(metode)

  const [cari, setCari] = useState('')
  const [urutan, setUrutan] = useState('peringkat')

  const dataGabung = useMemo(() => {
    return alternatif.map((a) => ({
      rumah: a,
      detail: hasil?.detail?.find((d) => d.kode === a.kode),
    }))
  }, [alternatif, hasil])

  const terfilter = useMemo(() => {
    const kata = cari.toLowerCase()
    return dataGabung.filter(({ rumah }) =>
      rumah.nama.toLowerCase().includes(kata) ||
      rumah.kode.toLowerCase().includes(kata)
    )
  }, [dataGabung, cari])

  const terurut = useMemo(() => {
    return [...terfilter].sort((a, b) => {
      if (urutan === 'peringkat') {
        return (a.detail?.peringkat || 999) - (b.detail?.peringkat || 999)
      }
      const k = kriteria.find((item) => item.kode === urutan)
      if (!k) return 0
      const va = getNilaiAlternatif(a.rumah, k.kode) ?? 0
      const vb = getNilaiAlternatif(b.rumah, k.kode) ?? 0
      return k.jenis === 'cost' ? va - vb : vb - va
    })
  }, [terfilter, urutan, kriteria])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Pola judul bagian */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#161616] dark:text-[#F5F5F3] mb-2">
            Daftar Hunian
          </h1>
          {isContoh && (
            <div className="inline-flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300
              bg-amber-100/80 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700
              rounded-full px-3.5 py-1">
              <AlertCircle size={14} />
              Data contoh, bukan hasil survei
            </div>
          )}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
          {alternatif.length} hunian dievaluasi dengan metode {infoMetode.nama} berdasarkan {kriteria.length} kriteria.
        </p>
      </div>

      <BannerDataKosong dataKosong={dataKosong} />

      <div className="flex flex-col sm:flex-row gap-3 mb-10">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama hunian..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-black/10 dark:border-white/10
              bg-white dark:bg-[#1C2020] text-[#161616] dark:text-[#F5F5F3]
              placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
            aria-label="Cari hunian"
          />
        </div>

        <div className="relative flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-slate-400 shrink-0" />
          <select
            value={urutan}
            onChange={(e) => setUrutan(e.target.value)}
            className="pl-4 pr-8 py-2.5 rounded-full border border-black/10 dark:border-white/10
              bg-white dark:bg-[#1C2020] text-[#161616] dark:text-[#F5F5F3]
              focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm cursor-pointer"
            aria-label="Urutan tampilan"
          >
            <option value="peringkat">Peringkat Terbaik ({infoMetode.nama})</option>
            {kriteria.map((k) => (
              <option key={k.kode} value={k.kode}>
                {k.kode} {k.nama} ({k.jenis === 'cost' ? 'Terkecil' : 'Terbesar'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {terurut.length === 0 ? (
        <div className="text-center py-16 text-slate-400 dark:text-slate-500">
          <Search size={48} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg font-medium">Tidak ada hunian ditemukan</p>
          <p className="text-sm">Coba kata kunci lain</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {terurut.map(({ rumah, detail }, idx) => (
            <StampCard key={rumah.kode} rumah={rumah} detail={detail} index={idx} tampilLengkap />
          ))}
        </div>
      )}
    </div>
  )
}
