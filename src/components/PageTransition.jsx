// src/components/PageTransition.jsx
// Wrapper animasi transisi antar halaman (fade + slide ke atas)

import { motion } from 'motion/react'

const varianHalaman = {
  awal:  { opacity: 0, y: 12 },
  masuk: { opacity: 1, y: 0,  transition: { duration: 0.25, ease: 'easeOut' } },
  keluar:{ opacity: 0, y: -8, transition: { duration: 0.2,  ease: 'easeIn'  } },
}

export default function PageTransition({ children }) {
  return (
    <motion.div
      variants={varianHalaman}
      initial="awal"
      animate="masuk"
      exit="keluar"
    >
      {children}
    </motion.div>
  )
}
