# Panduan edit CyberLab

## Halaman

| URL                         | File halaman                | Komponen utama                       |
| --------------------------- | --------------------------- | ------------------------------------ |
| `/`                         | `app/page.tsx`              | `components/landing/LandingPage.tsx` |
| `/dashboard`                | `app/dashboard/page.tsx`    | `components/Dashboard.tsx`           |
| `/rooms/catatan-yang-bocor` | `app/rooms/[slug]/page.tsx` | `components/Room.tsx`                |

## Mau mengubah apa?

- **Judul dan pengantar beranda:** `components/landing/LandingHero.tsx`.
- **Navigasi dan bagian tentang:** `components/landing/LandingPage.tsx`.
- **Urutan/metode belajar:** `components/landing/LearningMethod.tsx`.
- **Nama, kategori, deskripsi, poin room:** `lib/rooms.ts`.
- **Daftar room dashboard dan filter:** `components/dashboard/RoomCatalog.tsx`.
- **Materi room:** `components/room/LessonPanel.tsx`.
- **Langkah dan hint lab:** `components/room/LabPanel.tsx`.
- **Pembahasan:** `components/room/SolutionPanel.tsx`.
- **Tampilan form flag:** `components/room/FlagForm.tsx`.
- **Request sesi, peluncuran lab, submit:** `hooks/useRoomSession.ts`.
- **Aturan validasi flag/poin server:** `app/api/submit/route.ts`.
- **Aplikasi latihan Papertrail:** `lab/server.mjs` (sengaja rentan; jangan digunakan sebagai contoh otorisasi platform utama).

`Room.tsx` merangkai komponen dan mengatur tab. Logika jaringan dipisahkan dari tampilan. Komponen menggunakan nama Props agar data dan callback yang diterima terlihat jelas.

## CSS

- `app/globals.css`: font, warna dasar, dan focus state.
- `styles/landing.css`: landing page; selector diawali `landing-` atau nama bagian beranda.
- `styles/workspace.css`: sidebar, dashboard, dan tampilan dasar room.
- `styles/room.css`: tab dan penyesuaian halaman room.

CSS ditulis biasa supaya dapat diedit langsung tanpa mempelajari framework styling tambahan. Perubahan JSX tidak perlu menyentuh logika API.

## Merapikan kode

```sh
pnpm format
pnpm format:check
pnpm typecheck
```

Prettier memakai indentasi 2 spasi dan lebar target 90 karakter. Untuk VS Code, extension **Prettier – Code formatter** dapat memakai `.prettierrc.json` yang sudah tersedia. Gunakan **Format Document** saat selesai mengedit.

## Menambah room

`lib/rooms.ts` saat ini adalah katalog, bukan sistem pembuat lab otomatis. Menambah item hanya menambah tampilan katalog. Room aktif tambahan juga membutuhkan materi, route yang mengenal slug-nya, lab, dan validasi server. Jangan mengubah `available` menjadi `true` sebelum alurnya dibuat.

## Jalankan

Terminal pertama: `pnpm dev`. Terminal kedua: `pnpm lab`. Buka `http://127.0.0.1:3000` untuk beranda, lalu **Masuk ruang latihan** untuk dashboard. Tahap ini masih sesi demo lokal, belum autentikasi akun atau sertifikasi.
