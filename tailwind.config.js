/** @type {import('tailwindcss').Config} */
export default {
  // Aktifkan dark mode berdasarkan class 'dark' di <html>
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Warna utama teal (tombol, link aktif, aksen)
        primary: {
          50:  '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        // Aksen amber (bintang dan juara)
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
      },
      fontFamily: {
        // Font utama Plus Jakarta Sans
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
      },
      boxShadow: {
        card: '0 2px 12px 0 rgba(15,118,110,0.07)',
        'card-hover': '0 8px 32px 0 rgba(15,118,110,0.14)',
      },
    },
  },
  plugins: [],
}
