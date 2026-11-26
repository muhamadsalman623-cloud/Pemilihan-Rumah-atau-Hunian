// src/App.jsx
// Root aplikasi: dark mode context, routing, dan layout utama

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import PageTransition from './components/PageTransition.jsx'

import Beranda        from './pages/Beranda.jsx'
import DaftarRumah    from './pages/DaftarRumah.jsx'
import DetailRumah    from './pages/DetailRumah.jsx'
import Kriteria       from './pages/Kriteria.jsx'
import Perhitungan    from './pages/Perhitungan.jsx'
import HasilPeringkat from './pages/HasilPeringkat.jsx'
import KelolaData     from './pages/KelolaData.jsx'

// ─── Dark Mode Context ───────────────────────────────────────────────────────
export const DarkModeContext = createContext({
  gelap: false,
  toggleGelap: () => {},
})

export function useDarkMode() {
  return useContext(DarkModeContext)
}

// ─── Data Context (agar semua halaman pakai data yang sama) ──────────────────
import { getAlternatif, setAlternatif as simpanAlternatif } from './lib/storage.js'
import { hitungSemua } from './lib/saw.js'

export const DataContext = createContext({
  alternatif: [],
  hasil: null,
  simpan: () => {},
  muat: () => {},
})

export function useData() {
  return useContext(DataContext)
}

// ─── Komponen dalam Router (agar bisa akses useLocation) ─────────────────────
function AppRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <PageTransition><Beranda /></PageTransition>
        } />
        <Route path="/daftar" element={
          <PageTransition><DaftarRumah /></PageTransition>
        } />
        <Route path="/detail/:kode" element={
          <PageTransition><DetailRumah /></PageTransition>
        } />
        <Route path="/kriteria" element={
          <PageTransition><Kriteria /></PageTransition>
        } />
        <Route path="/perhitungan" element={
          <PageTransition><Perhitungan /></PageTransition>
        } />
        <Route path="/hasil" element={
          <PageTransition><HasilPeringkat /></PageTransition>
        } />
        <Route path="/kelola" element={
          <PageTransition><KelolaData /></PageTransition>
        } />
      </Routes>
    </AnimatePresence>
  )
}

// ─── App Utama ────────────────────────────────────────────────────────────────
export default function App() {
  // Dark mode: ikuti preferensi sistem saat pertama buka
  const [gelap, setGelap] = useState(() => {
    try {
      const tersimpan = localStorage.getItem('spk-dark-mode')
      if (tersimpan !== null) return tersimpan === 'true'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })

  // Terapkan class 'dark' ke <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', gelap)
    try { localStorage.setItem('spk-dark-mode', gelap) } catch {}
  }, [gelap])

  const toggleGelap = useCallback(() => setGelap((prev) => !prev), [])

  // Data state
  const [alternatif, setAlternatifState] = useState(() => getAlternatif())
  const hasil = React.useMemo(() => hitungSemua(alternatif), [alternatif])

  const simpan = useCallback((data) => {
    const { sukses, pesan } = simpanAlternatif(data)
    if (sukses) setAlternatifState(data)
    return { sukses, pesan }
  }, [])

  const muat = useCallback(() => {
    const data = getAlternatif()
    setAlternatifState(data)
    return data
  }, [])

  return (
    <DarkModeContext.Provider value={{ gelap, toggleGelap }}>
      <DataContext.Provider value={{ alternatif, hasil, simpan, muat }}>
        <HashRouter>
          <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0F172A] transition-colors duration-300">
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
