# CyberLab

Prototype pembelajaran keamanan web berbahasa Indonesia. Satu room aktif dengan lab browser terpisah; dua room lain masih ditandai segera hadir.

## Jalankan lokal

Butuh Node.js 20.9+ dan pnpm. Dari folder proyek:

```sh
pnpm install
pnpm dev
```

Di terminal kedua:

```sh
pnpm lab
```

Buka http://127.0.0.1:3000. Klik **Masuk ruang latihan**, lalu masuk room **Catatan yang Bocor**, klik **Siapkan lab**, lalu **Buka lab**. Lab di port 3001, tanpa SSH atau VPN.

Untuk demo lokal, kedua proses memakai shared secret khusus development. Session secret dibuat acak saat proses platform mulai: restart dapat mengakhiri sesi lama. Jika memakai secret sendiri, ekspor `SESSION_SECRET` dan `LAB_SHARED_SECRET` (minimal 32 karakter); kedua proses harus mendapat nilai `LAB_SHARED_SECRET` yang sama. Next membaca `.env.local`; proses lab membaca environment shell, bukan file tersebut otomatis.

## Verifikasi

```sh
pnpm test
pnpm build
# Dengan kedua server aktif:
TEST_BASE_URL=http://127.0.0.1:3000 pnpm test
```

## Batas prototype

- Sesi demo bertanda tangan di cookie HttpOnly, berlaku 7 hari. Bukan akun login; progress dapat hilang jika cookie dihapus dan belum ada database/riwayat submission permanen.
- Validasi flag di server, flag berbeda per sesi, skor dihitung dari room unik. Rate limit masih memori satu proses, belum sesuai multi-instance.
- Papertrail adalah lab IDOR sengaja rentan, hanya data fiktif read-only dan tanpa akses database platform. Bind default localhost. Belum ada container/VM per pengguna, quota, orkestrasi, atau isolasi jaringan produksi.
- Supabase Auth, Prisma/PostgreSQL, admin dan leaderboard belum diimplementasikan; tahap berikutnya setelah alur demo disetujui.

## Deployment

Platform dapat dibuild sebagai Next.js. Jangan membuka server lab demo langsung ke internet. Di production, API peluncuran lab nonaktif secara default. Integrasi berikutnya membutuhkan host lab terisolasi, domain lab terpisah, secrets production, kontrol akses, pembatasan jaringan/resource, dan penyimpanan progress server-side. `ENABLE_DEMO_LAB=true` hanya mengaktifkan API; bukan bukti lab sudah aman untuk publik.

## Panduan mengedit

Lihat [Panduan kode](docs/PANDUAN-KODE.md) untuk pemetaan file, komponen, CSS, dan format otomatis. Beranda publik ada di `/`, dashboard di `/dashboard`.
# CTFLAB
