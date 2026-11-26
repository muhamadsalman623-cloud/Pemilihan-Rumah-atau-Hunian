// src/components/Footer.jsx
// Footer sederhana

export default function Footer() {
  const tahun = new Date().getFullYear()
  return (
    <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E293B] py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-slate-500 dark:text-slate-400">
        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
          SPK Pemilihan Rumah atau Hunian
        </p>
        <p>Kelompok 3 &mdash; Metode SAW (Simple Additive Weighting) &mdash; {tahun}</p>
      </div>
    </footer>
  )
}
