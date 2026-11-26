// src/lib/keamanan.test.js
// Unit test untuk tabel skala keamanan

import { describe, it, expect } from 'vitest'
import { SKALA_KEAMANAN, SEMUA_SARANA, getKeamanan, kalimatKeamanan } from './keamanan.js'

describe('Tabel Skala Keamanan', () => {
  it('memiliki tepat 5 tingkat', () => {
    expect(SKALA_KEAMANAN).toHaveLength(5)
  })

  it('tingkat 1 hanya punya Satpam', () => {
    expect(SKALA_KEAMANAN[0].sarana).toEqual(['Satpam'])
  })

  it('tingkat 5 memiliki semua 5 sarana', () => {
    expect(SKALA_KEAMANAN[4].sarana).toHaveLength(5)
  })

  it('setiap tingkat mencakup semua sarana tingkat di bawahnya (kumulatif)', () => {
    for (let i = 1; i < SKALA_KEAMANAN.length; i++) {
      const sebelumnya = SKALA_KEAMANAN[i - 1].sarana
      const sekarang   = SKALA_KEAMANAN[i].sarana
      sebelumnya.forEach((s) => {
        expect(sekarang).toContain(s)
      })
    }
  })

  it('SEMUA_SARANA memiliki 5 item', () => {
    expect(SEMUA_SARANA).toHaveLength(5)
  })
})

describe('getKeamanan', () => {
  it('mengembalikan data tingkat 3', () => {
    const k = getKeamanan(3)
    expect(k.tingkat).toBe(3)
    expect(k.label).toBe('Baik')
  })

  it('mengembalikan tingkat 1 jika input tidak valid', () => {
    const k = getKeamanan(99)
    expect(k.tingkat).toBe(1)
  })
})

describe('kalimatKeamanan', () => {
  it('menghasilkan kalimat yang benar untuk A5 tingkat 5', () => {
    const kalimat = kalimatKeamanan('A5', 5)
    expect(kalimat).toContain('A5')
    expect(kalimat).toContain('tingkat 5')
    expect(kalimat).toContain('Pos keamanan')
  })
})
