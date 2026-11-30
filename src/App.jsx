// src/App.jsx
// Root aplikasi: dark mode context, routing, dan data context (kriteria, alternatif, metode)

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import PageTransition from './components/PageTransition.jsx'
import KursorKamboja from './components/KursorKamboja.jsx'

import Beranda from './pages/Beranda.jsx'
import DaftarRumah from './pages/DaftarRumah.jsx'
import DetailRumah from './pages/DetailRumah.jsx'
import Kriteria from './pages/Kriteria.jsx'
import Perhitungan from './pages/Perhitungan.jsx'
import HasilPeringkat from './pages/HasilPeringkat.jsx'
import KelolaData from './pages/KelolaData.jsx'

import {
  getState,
  setAlternatif as simpanAlternatifStorage,
  setKriteria as simpanKriteriaStorage,
  setMetode as simpanMetodeStorage,
  cekDataKosong,
} from './lib/storage.js'
import { hitungSPK } from './lib/spk.js'

// ─── Dark Mode Context ───────────────────────────────────────────────────────
export const DarkModeContext = createContext({
  gelap: false,
  toggleGelap: () => {},
})

export function useDarkMode() {
  return useContext(DarkModeContext)
}

// ─── Data Context ────────────────────────────────────────────────────────────
export const DataContext = createContext({
  alternatif: [],
  kriteria: [],
  metode: 'SAW',
  dataKosong: [],
  hasil: null,
  hasilSAW: null,
  simpan: () => ({ sukses: false, pesan: '' }),
  simpanKriteria: () => ({ sukses: false, pesan: '' }),
  ubahMetode: () => ({ sukses: false, pesan: '' }),
  muat: () => {},
})

export function useData() {
  return useContext(DataContext)
}

// ─── Komponen dalam Router ───────────────────────────────────────────────────
function AppRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Beranda /></PageTransition>} />
        <Route path="/daftar" element={<PageTransition><DaftarRumah /></PageTransition>} />
        <Route path="/detail/:kode" element={<PageTransition><DetailRumah /></PageTransition>} />
        <Route path="/kriteria" element={<PageTransition><Kriteria /></PageTransition>} />
        <Route path="/perhitungan" element={<PageTransition><Perhitungan /></PageTransition>} />
        <Route path="/hasil" element={<PageTransition><HasilPeringkat /></PageTransition>} />
        <Route path="/kelola" element={<PageTransition><KelolaData /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  )
}

// ─── App Utama ────────────────────────────────────────────────────────────────
export default function App() {
  const [gelap, setGelap] = useState(() => {
    try {
      const tersimpan = localStorage.getItem('spk-dark-mode')
      if (tersimpan !== null) return tersimpan === 'true'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', gelap)
    try {
      localStorage.setItem('spk-dark-mode', gelap)
    } catch {
      // Abaikan error penyimpanan
    }
  }, [gelap])

  const toggleGelap = useCallback(() => setGelap((prev) => !prev), [])

  const [awal] = useState(() => getState())
  const [alternatif, setAlternatifState] = useState(awal.alternatif)
  const [kriteria, setKriteriaState] = useState(awal.kriteria)
  const [metode, setMetodeState] = useState(awal.metode)

  const dataKosong = useMemo(
    () => cekDataKosong(alternatif, kriteria),
    [alternatif, kriteria]
  )

  const hasil = useMemo(() => {
    if (dataKosong.length > 0) return null
    return hitungSPK(metode, alternatif, kriteria)
  }, [metode, alternatif, kriteria, dataKosong])

  const hasilSAW = useMemo(() => {
    if (dataKosong.length > 0) return null
    return hitungSPK('SAW', alternatif, kriteria)
  }, [alternatif, kriteria, dataKosong])

  const simpan = useCallback((data) => {
    const res = simpanAlternatifStorage(data)
    if (res.sukses) setAlternatifState(data)
    return res
  }, [])

  const simpanKriteria = useCallback((dataKriteria) => {
    const res = simpanKriteriaStorage(dataKriteria)
    if (res.sukses) setKriteriaState(dataKriteria)
    return res
  }, [])

  const ubahMetode = useCallback((metodeBaru) => {
    const res = simpanMetodeStorage(metodeBaru)
    if (res.sukses) setMetodeState(metodeBaru)
    return res
  }, [])

  const muat = useCallback(() => {
    const st = getState()
    setAlternatifState(st.alternatif)
    setKriteriaState(st.kriteria)
    setMetodeState(st.metode)
    return st
  }, [])

  return (
    <DarkModeContext.Provider value={{ gelap, toggleGelap }}>
      <DataContext.Provider
        value={{
          alternatif,
          kriteria,
          metode,
          dataKosong,
          hasil,
          hasilSAW,
          simpan,
          simpanKriteria,
          ubahMetode,
          muat,
        }}
      >
        <HashRouter>
          <div className="min-h-screen flex flex-col bg-[#F5F5F3] dark:bg-[#121414] text-[#161616] dark:text-[#F5F5F3] overflow-x-hidden transition-colors duration-300">
            <KursorKamboja />
            <Navbar />
            <main className="flex-1">
              <AppRoutes />
            </main>
            <Footer />
          </div>
        </HashRouter>
      </DataContext.Provider>
    </DarkModeContext.Provider>
  )
}
