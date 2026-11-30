// src/components/Navbar.jsx
// Navbar: transparan di atas hero Beranda lalu solid saat digulir; solid di halaman lain

import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon, Home } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useDarkMode } from '../App.jsx'

const MENU = [
  { ke: '/', label: 'Beranda' },
  { ke: '/daftar', label: 'Daftar Rumah' },
  { ke: '/kriteria', label: 'Kriteria' },
  { ke: '/perhitungan', label: 'Perhitungan' },
  { ke: '/hasil', label: 'Hasil Peringkat' },
  { ke: '/kelola', label: 'Kelola Data' },
]

export default function Navbar() {
  const { gelap, toggleGelap } = useDarkMode()
  const [menuTerbuka, setMenuTerbuka] = useState(false)
  const [tergulung, setTergulung] = useState(false)
  const lokasi = useLocation()
  const diBeranda = lokasi.pathname === '/'

  useEffect(() => setMenuTerbuka(false), [lokasi])

  useEffect(() => {
    const onScroll = () => setTergulung(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [lokasi.pathname])

  const transparan = diBeranda && !tergulung && !menuTerbuka

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={`no-print ${diBeranda ? 'fixed top-0 left-0 right-0' : 'sticky top-0'} z-50 w-full transition-all duration-300 ${
        transparan
          ? 'bg-transparent text-white border-b border-transparent'
          : 'bg-[#F5F5F3]/95 dark:bg-[#121414]/95 backdrop-blur-md text-[#161616] dark:text-[#F5F5F3] border-b border-black/10 dark:border-white/10 shadow-sm'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Nama di kiri */}
        <NavLink
          to="/"
          className={`flex items-center gap-2.5 font-bold text-base sm:text-lg shrink-0 transition-colors ${
            transparan ? 'text-white' : 'text-primary-700 dark:text-primary-400'
          }`}
          aria-label="Beranda SPK Rumah"
        >
          <span className={`w-8 h-8 rounded-full flex items-center justify-center ${
            transparan ? 'bg-white/20 backdrop-blur-sm text-white' : 'bg-primary-700 dark:bg-primary-500 text-white'
          }`}>
            <Home size={15} />
          </span>
          <span className="font-serif text-xl tracking-tight font-normal">SPK Hunian</span>
        </NavLink>

        {/* Menu di tengah */}
        <ul className="hidden lg:flex items-center gap-1" role="menubar">
          {MENU.map((item) => (
            <li key={item.ke} role="none">
              <NavLink
                to={item.ke}
                role="menuitem"
                end={item.ke === '/'}
                className={({ isActive }) => {
                  if (transparan) {
                    return `px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${
                      isActive ? 'bg-white text-[#161616]' : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`
                  }
                  return `px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-primary-700 text-white dark:bg-primary-500 dark:text-[#121414]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10'
                  }`
                }}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Mode gelap & hamburger di kanan */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleGelap}
            className={`p-2 rounded-full transition-colors ${
              transparan
                ? 'bg-white/15 hover:bg-white/25 text-white'
                : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200'
            }`}
            aria-label={gelap ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={gelap ? 'Mode Terang' : 'Mode Gelap'}
          >
            {gelap ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            onClick={() => setMenuTerbuka((p) => !p)}
            className={`lg:hidden p-2 rounded-full transition-colors ${
              transparan
                ? 'bg-white/15 hover:bg-white/25 text-white'
                : 'bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200'
            }`}
            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuTerbuka}
          >
            {menuTerbuka ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      <AnimatePresence>
        {menuTerbuka && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-[#F5F5F3] dark:bg-[#121414] border-t border-black/10 dark:border-white/10 px-4 py-3"
          >
            <ul className="space-y-1">
              {MENU.map((item) => (
                <li key={item.ke}>
                  <NavLink
                    to={item.ke}
                    end={item.ke === '/'}
                    className={({ isActive }) =>
                      `block px-4 py-2.5 rounded-full text-sm font-medium ${
                        isActive
                          ? 'bg-primary-700 text-white'
                          : 'text-[#161616] dark:text-[#F5F5F3] hover:bg-black/5 dark:hover:bg-white/10'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
