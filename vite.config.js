import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Pemilihan-Rumah-atau-Hunian/',
  plugins: [react()],
  test: {
    // Konfigurasi Vitest: jalankan di lingkungan jsdom (seperti browser)
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/lib/setupTests.js',
  },
})
