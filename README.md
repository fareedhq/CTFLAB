# CyberLab — Platform Pembelajaran Keamanan Siber & Capture The Flag

Prototype platform pembelajaran keamanan siber berbasis materi dan **Capture The Flag (CTF)** Jeopardy-style untuk mata kuliah *Workshop Pengembangan Perangkat Lunak* (Kelompok 10 — Dark Army, Politeknik Negeri Lhokseumawe).

## Fitur Utama

- **Autentikasi & Otorisasi (RBAC):** Register, login, logout, password ter-hash (`bcryptjs`), session cookie `HttpOnly` bertanda tangan HMAC-SHA256, serta pemisahan peran `USER` dan `ADMIN`.
- **5 Kategori CTF Standar:** Web Security, Cryptography, Forensics, Linux, dan General Skills (12 challenge siap dikerjakan lengkap dengan hint, file lampiran/target lab, dan pembahasan write-up setelah solve).
- **CTF Engine Server-Side:** Flag disimpan sebagai hash SHA-256 (`flagHash`), divalidasi di sisi server, mencegah skor ganda per challenge, mencatat seluruh riwayat submission, dan dilengkapi rate limiting.
- **Gamifikasi:** Total XP, Level, progress per kategori, 7 Achievement otomatis, profil peserta, serta Leaderboard live.
- **Dashboard Administrator:** `/admin`, `/admin/challenges`, dan `/admin/content` untuk CRUD kategori, challenge, materi pembelajaran, serta monitoring pengguna dan submission.
- **Container Lab Opsional:** `docker-compose.yml` dan `lab/Dockerfile` untuk menjalankan layanan challenge terisolasi tanpa akses ke database utama.

## Cara Menjalankan Lokal

1. **Install dependency:**
   ```bash
   npm install
   ```
2. **Siapkan database & data awal (SQLite lokal via Prisma):**
   ```bash
   npm run db:push
   npm run db:seed
   ```
3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
4. Buka `http://127.0.0.1:3000` di browser.

### Akun Demo Bawaan
- **Admin:** `admin@cyberlab.local` / `admin123`
- **Peserta:** `mahasiswa@cyberlab.local` / `user123`

## Berpindah ke PostgreSQL

Untuk menggunakan PostgreSQL (lokal, Docker, Neon, atau Supabase):
1. Ubah `provider = "sqlite"` menjadi `provider = "postgresql"` di `prisma/schema.prisma`.
2. Sesuaikan `DATABASE_URL` di file `.env`.
3. Jalankan `npm run db:push` dan `npm run db:seed`.

## Pengujian & Verifikasi

```bash
npm run typecheck
npm run test
npm run build
```
