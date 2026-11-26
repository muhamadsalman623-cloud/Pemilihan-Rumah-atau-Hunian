// src/components/Navbar.jsx
// Navbar sticky atas: menu navigasi, dark mode toggle, hamburger di mobile

import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Sun, Moon, Home } from 'lucide-react'
import { useDarkMode } from '../App.jsx'

const MENU = [
  { ke: '/',            label: 'Beranda' },
  { ke: '/daftar',      label: 'Daftar Rumah' },
  { ke: '/kriteria',    label: 'Kriteria' },
  { ke: '/perhitungan', label: 'Perhitungan' },
  { ke: '/hasil',       label: 'Hasil Peringkat' },
  { ke: '/kelola',      label: 'Kelola Data' },
]

export default function Navbar() {
  const { gelap, toggleGelap } = useDarkMode()
  const [menuTerbuka, setMenuTerbuka] = useState(false)
  const [tergulung, setTergulung] = useState(false)
  const lokasi = useLocation()

  // Tutup menu hamburger saat halaman berubah
  useEffect(() => setMenuTerbuka(false), [lokasi])

  // Tambah bayangan saat halaman digulir ke bawah
  useEffect(() => {
    const onScroll = () => setTergulung(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300
        bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md
        ${tergulung ? 'shadow-md' : 'shadow-none'}
        border-b border-slate-200 dark:border-slate-800`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Logo & Judul */}
        <NavLink
          to="/"
          className="flex items-center gap-2 font-bold text-lg text-primary-700 dark:text-primary-400 shrink-0"
          aria-label="Beranda SPK Rumah"
        >
          <span className="w-8 h-8 rounded-lg bg-primary-700 dark:bg-primary-500 flex items-center justify-center">
            <Home size={16} className="text-white" />
          </span>
          <span className="hidden sm:block">SPK Rumah</span>
        </NavLink>

        {/* Menu desktop */}
        <ul className="hidden lg:flex items-center gap-1" role="menubar">
          {MENU.map((item) => (
            <li key={item.ke} role="none">
              <NavLink
                to={item.ke}
                role="menuitem"
                end={item.ke === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200
                   ${isActive
                     ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400'
                     : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                   }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Tombol kanan: dark mode + hamburger */}
        <div className="flex items-center gap-2">
          {/* Toggle dark mode */}
          <button
            onClick={toggleGelap}
            aria-label={gelap ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400
              hover:bg-slate-100 dark:hover:bg-slate-800
              transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary-500"
          >
            {gelap ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Hamburger (mobile) */}
          <button
            onClick={() => setMenuTerbuka((v) => !v)}
            aria-label={menuTerbuka ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuTerbuka}
            className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400
              hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
          >
            {menuTerbuka ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Menu mobile (dropdown) */}
      {menuTerbuka && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3">
          <ul className="flex flex-col gap-1" role="menu">
            {MENU.map((item) => (
              <li key={item.ke} role="none">
                <NavLink
                  to={item.ke}
                  role="menuitem"
                  end={item.ke === '/'}
                  className={({ isActive }) =>
                    `block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200
                     ${isActive
                       ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400'
                       : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                     }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  )
}
