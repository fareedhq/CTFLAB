# Laporan singkat CyberLab

**Tanggal:** 1 Oktober 2026 · **Tahap:** prototype lokal pertama.

## Sudah dibuat

- Dashboard bertema gelap, daftar room, pencarian, filter kategori, dan progress.
- Room **Catatan yang Bocor**: materi IDOR, langkah latihan, dua hint, serta pembahasan setelah berhasil.
- Lab web **Papertrail** pada proses terpisah. Peserta mencoba akses catatan lewat browser, tanpa SSH/VPN.
- Validasi flag di server, flag per sesi, skor 100 poin sekali per room, dan rate limit sederhana.
- Sesi demo dengan cookie HttpOnly bertanda tangan. Dua room berikutnya ditandai **Segera hadir**.

## Teknologi

Next.js, React, TypeScript, CSS responsif, dan Node.js untuk lab. Tidak ada layanan berbayar yang dibuat.

## Pengujian

- Build produksi dan pemeriksaan TypeScript berhasil.
- Tes sesi/tiket: manipulasi signature dan tiket kedaluwarsa ditolak.
- Tes integrasi: penyiapan lab, akses catatan, flag salah/benar, submit ulang, progress, origin asing, dan rate limit.
- Dashboard dan halaman room diperiksa melalui browser; tombol penyiapan lab menghasilkan akses lab.

## Cara mencoba

Jalankan `pnpm dev` dan `pnpm lab` di dua terminal. Buka **http://127.0.0.1:3000**, pilih room pertama, klik **Siapkan lab → Buka lab**. Petunjuk lengkap ada di `README.md`.

## Berikutnya

Hubungkan Supabase Auth dan database melalui Prisma, simpan progress/submission secara permanen, lalu buat admin. Sebelum lab dibuka untuk publik, siapkan host dan isolasi jaringan/resource terpisah. Prototype saat ini belum memiliki akun nyata, database, leaderboard, atau lab pribadi berbasis container.

## Pembaruan tampilan

- Banner slogan dan ilustrasi terminal diganti ringkasan lab beserta target, topik, dan peralatan.
- Warna hijau lebih redup; kartu room, statistik, dan navigasi lebih sederhana.
- Teks dibuat lebih langsung dan navigasi diseragamkan dalam bahasa Indonesia.

## Landing page dan perapian kode

- Beranda publik baru di `/`; dashboard dipindahkan ke `/dashboard`.
- Beranda berisi pengantar, katalog kurikulum, metode belajar, dan informasi proyek.
- Halaman room memakai tab Materi, Lab, dan Pembahasan, termasuk navigasi keyboard.
- Materi, lab, pembahasan, dan form dipisah dalam `components/room/`; request sesi dipindah ke `hooks/useRoomSession.ts`.
- Bagian landing page dan dashboard juga dipisah menjadi komponen kecil. Source diformat dengan Prettier; CSS dekorasi lama yang tidak dipakai dibersihkan.
- Petunjuk mengedit tiap bagian ada di `docs/PANDUAN-KODE.md`. Tampilan mengambil nuansa pelatihan pentest tanpa menggunakan merek atau mengklaim sertifikasi pihak lain.
