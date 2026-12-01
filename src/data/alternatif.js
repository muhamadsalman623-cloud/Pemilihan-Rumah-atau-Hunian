// src/data/alternatif.js
// Data contoh 5 rumah/hunian - sumber: data PBL Kelompok 3
// Label "Data contoh, bukan hasil survei" ditampilkan selama data belum diubah

export const DATA_CONTOH = [
  {
    kode: 'A1',
    nama: 'Rumah Kontrakan',
    keterangan: 'Hunian yang disewa dengan pembayaran berkala',
    foto1: import.meta.env.BASE_URL + 'images/a1-kontrakan-1.jpg',
    foto2: import.meta.env.BASE_URL + 'images/a1-kontrakan-2.jpg',
    b1: 1200000,  // Biaya (Rp/bulan)
    b2: 36,       // Luas bangunan (m²)
    b3: 2,        // Jarak (km)
    b4: 3,        // Luas parkir (m²)
    b5: 40,       // Luas lahan (m²)
    b6: 1,        // Keamanan (skala 1-5)
  },
  {
    kode: 'A2',
    nama: 'Rumah Minimalis',
    keterangan: 'Rumah dengan desain sederhana dan penggunaan ruang yang efisien',
    foto1: import.meta.env.BASE_URL + 'images/a2-minimalis-1.jpg',
    foto2: import.meta.env.BASE_URL + 'images/a2-minimalis-2.jpg',
    b1: 2500000,
    b2: 45,
    b3: 6,
    b4: 12,
    b5: 72,
    b6: 3,
  },
  {
    kode: 'A3',
    nama: 'Rumah Kayu',
    keterangan: 'Rumah yang sebagian besar konstruksi atau material bangunannya menggunakan kayu',
    foto1: import.meta.env.BASE_URL + 'images/a3-kayu-1.jpg',
    foto2: import.meta.env.BASE_URL + 'images/a3-kayu-2.jpg',
    b1: 900000,
    b2: 40,
    b3: 10,
    b4: 6,
    b5: 90,
    b6: 1,
  },
  {
    kode: 'A4',
    nama: 'Rumah Subsidi',
    keterangan: 'Rumah dengan program bantuan pembiayaan dari pemerintah',
    foto1: import.meta.env.BASE_URL + 'images/a4-subsidi-1.jpg',
    foto2: import.meta.env.BASE_URL + 'images/a4-subsidi-2.jpg',
    b1: 1100000,
    b2: 30,
    b3: 12,
    b4: 8,
    b5: 60,
    b6: 2,
  },
  {
    kode: 'A5',
    nama: 'Rumah Komplek',
    keterangan: 'Rumah yang berada di lingkungan perumahan atau kompleks',
    foto1: import.meta.env.BASE_URL + 'images/a5-komplek-1.jpg',
    foto2: import.meta.env.BASE_URL + 'images/a5-komplek-2.jpg',
    b1: 3500000,
    b2: 60,
    b3: 8,
    b4: 15,
    b5: 100,
    b6: 5,
  },
]
