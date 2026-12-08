import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function hashFlag(flag: string): string {
  return crypto.createHash('sha256').update(flag.trim()).digest('hex');
}

async function main() {
  console.log('Menyiapkan data awal CyberLab...');

  // 1. Default Admin & Demo Users
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const demoPasswordHash = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@cyberlab.local' },
    update: {},
    create: {
      name: 'Admin CyberLab',
      email: 'admin@cyberlab.local',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'mahasiswa@cyberlab.local' },
    update: {},
    create: {
      name: 'Farid Haiqal',
      email: 'mahasiswa@cyberlab.local',
      passwordHash: demoPasswordHash,
      role: 'USER',
    },
  });

  const peerUser1 = await prisma.user.upsert({
    where: { email: 'janrico@cyberlab.local' },
    update: {},
    create: {
      name: 'Janrico Maulana',
      email: 'janrico@cyberlab.local',
      passwordHash: demoPasswordHash,
      role: 'USER',
    },
  });

  const peerUser2 = await prisma.user.upsert({
    where: { email: 'muliadi@cyberlab.local' },
    update: {},
    create: {
      name: 'Muliadi Tumangger',
      email: 'muliadi@cyberlab.local',
      passwordHash: demoPasswordHash,
      role: 'USER',
    },
  });

  // 2. Categories (5 kategori standar sesuai Bab 1.5 proposal)
  const categoryData = [
    {
      name: 'Web Security',
      slug: 'web-security',
      description:
        'Pelajari cara kerja HTTP, kontrol akses, sesi browser, serta validasi input pada aplikasi web.',
      icon: 'globe',
      order: 1,
    },
    {
      name: 'Cryptography',
      slug: 'cryptography',
      description:
        'Pahami dasar penyandian klasik, encoding berlapis, serta konsep fungsi hash untuk keamanan data.',
      icon: 'lock',
      order: 2,
    },
    {
      name: 'Forensics',
      slug: 'forensics',
      description:
        'Latih ketelitian analisis log server, metadata, dan pemeriksaan isi berkas digital.',
      icon: 'search',
      order: 3,
    },
    {
      name: 'Linux',
      slug: 'linux',
      description:
        'Kuasai sistem berkas Linux, file tersembunyi (dotfile), hak akses, dan audit konfigurasi.',
      icon: 'terminal',
      order: 4,
    },
    {
      name: 'General Skills',
      slug: 'general-skills',
      description:
        'Fondasi penting CTF seperti konversi biner/ASCII, inspeksi header HTTP, dan utilitas CLI.',
      icon: 'cpu',
      order: 5,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        order: cat.order,
      },
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  // 3. Learning Modules
  const moduleData = [
    {
      categorySlug: 'web-security',
      slug: 'dasar-kontrol-akses-web',
      title: 'Dasar Kontrol Akses Web & IDOR',
      summary:
        'Memahami bagaimana aplikasi web memverifikasi kepemilikan data pada setiap permintaan endpoint.',
      order: 1,
      content: `## Apa itu Kontrol Akses?

Kontrol akses memastikan pengguna hanya dapat melihat atau mengubah data miliknya sendiri. Salah satu kesalahan umum dalam pengembangan aplikasi web adalah **Insecure Direct Object Reference (IDOR)**, yaitu ketika server menerima parameter ID langsung (misalnya \`?id=10\`) tanpa memeriksa apakah pengguna yang sedang login berhak atas data tersebut.

### Cara Mencegahnya
1. Selalu ambil identitas pengguna dari **sesi server**, bukan dari parameter client.
2. Lakukan pemeriksaan kepemilikan data di query database, misalnya \`WHERE id = $1 AND userId = $2\`.
3. Gunakan pengidentifikasi acak (UUID/CUID) sebagai lapisan tambahan, bukan pengganti otorisasi.`,
    },
    {
      categorySlug: 'web-security',
      slug: 'cookie-dan-sesi-aman',
      title: 'Manajemen Cookie & Sesi yang Aman',
      summary:
        'Mengapa data peran pengguna tidak boleh disimpan begitu saja di cookie tanpa tanda tangan kriptografi.',
      order: 2,
      content: `## Keamanan Cookie Browser

Cookie sering digunakan untuk menyimpan status login. Namun, jika aplikasi menyimpan informasi peran (seperti \`role=guest\`) dalam format teks biasa atau Base64 tanpa tanda tangan HMAC, sisi client dapat mengubah nilainya dengan mudah melalui DevTools.

### Praktik Terbaik
- Gunakan atribut **HttpOnly**, **SameSite=Lax**, dan **Secure**.
- Tandatangani token sesi menggunakan kunci rahasia server (HMAC-SHA256) atau simpan session ID acak di database.`,
    },
    {
      categorySlug: 'cryptography',
      slug: 'encoding-vs-enkripsi-vs-hash',
      title: 'Perbedaan Encoding, Enkripsi, dan Hashing',
      summary:
        'Membedakan Base64/Hex, sandi substitusi klasik, dan fungsi hash satu arah.',
      order: 1,
      content: `## Tiga Konsep Dasar Kriptografi

1. **Encoding (Base64, Hex, ASCII):** Bertujuan mengubah representasi data agar aman dikirim, **bukan** untuk menyembunyikan rahasia karena siapa saja dapat mendekodenya tanpa kunci.
2. **Enkripsi (Caesar, AES):** Mengubah plaintext menjadi ciphertext menggunakan kunci.
3. **Hashing (SHA-256, bcrypt):** Proses satu arah untuk verifikasi integritas dan penyimpanan kata sandi/flag secara aman.`,
    },
    {
      categorySlug: 'forensics',
      slug: 'analisis-log-dan-berkas',
      title: 'Pengantar Analisis Log & Berkas Digital',
      summary:
        'Teknik dasar membaca access log web server dan mencari pola string penting pada file mentah.',
      order: 1,
      content: `## Investigasi Log Server

Log akses web server mencatat alamat IP, waktu, metode HTTP, path URL, kode status, dan User-Agent. Saat melakukan audit, perhatikan:
- Permintaan ke endpoint sensitif seperti \`/admin\` atau \`/backup\`.
- Parameter URL yang berisi teks ter-encode (Base64/Hex).
- Kode status yang tidak biasa atau akses dari alamat IP internal yang mencurigakan.`,
    },
    {
      categorySlug: 'linux',
      slug: 'sistem-file-dan-permission-linux',
      title: 'Sistem File, Dotfile, dan Permission Linux',
      summary:
        'Mengenal perintah dasar audit direktori, file tersembunyi, serta risiko permission 777.',
      order: 1,
      content: `## Audit Dasar Lingkungan Linux

- File yang diawali tanda titik (seperti \`.env\` atau \`.secret_flag\`) tidak tampil pada perintah \`ls\` biasa; gunakan \`ls -la\`.
- Permission \`rwxrwxrwx\` (777) berarti semua pengguna di sistem dapat membaca, mengubah, dan menjalankan berkas tersebut. Jika skrip dengan permission 777 dijalankan oleh cron milik \`root\`, hal itu menjadi celah konfigurasi serius.`,
    },
    {
      categorySlug: 'general-skills',
      slug: 'dasar-ctf-dan-http-header',
      title: 'Pengenalan CTF, Biner/ASCII, & HTTP Header',
      summary:
        'Langkah awal mengikuti Capture The Flag: format flag, konversi teks, dan memeriksa respons HTTP.',
      order: 1,
      content: `## Memulai Latihan CTF

Pada platform CyberLab, format flag standar adalah \`CYBERLAB{...}\`.

### Keterampilan Awal yang Wajib Dikuasai
- **Konversi Biner & Hex ke ASCII:** Setiap 8 bit biner merepresentasikan 1 karakter ASCII.
- **Inspeksi HTTP Header:** Gunakan tab **Network** di Browser DevTools atau perintah \`curl -I <url>\` untuk melihat header respons yang tidak tampil di halaman web.`,
    },
  ];

  for (const mod of moduleData) {
    await prisma.learningModule.upsert({
      where: { slug: mod.slug },
      update: {
        title: mod.title,
        summary: mod.summary,
        content: mod.content,
        order: mod.order,
        categoryId: categories[mod.categorySlug],
      },
      create: {
        slug: mod.slug,
        title: mod.title,
        summary: mod.summary,
        content: mod.content,
        order: mod.order,
        isPublished: true,
        categoryId: categories[mod.categorySlug],
      },
    });
  }

  // 4. CTF Challenges (10 challenge CTF klasik lintas 5 kategori)
  const challengeData = [
    {
      categorySlug: 'web-security',
      slug: 'web-idor-notes',
      title: 'Catatan yang Bocor (IDOR)',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{id0r_b4s1c_acc3ss_c0ntr0l}',
      labUrl: '/api/ctf-lab/idor?id=1',
      description:
        'Layanan catatan internal memiliki endpoint API `/api/ctf-lab/idor?id=1` yang menampilkan catatan milik pengguna biasa. Periksa apakah endpoint tersebut memverifikasi hak akses ketika parameter `id` diubah (coba telusuri ID catatan admin di rentang 1–50).',
      hints: [
        'Buka URL lab `/api/ctf-lab/idor?id=1` di browser atau menggunakan curl.',
        'Coba ganti angka parameter `id` menuju nomor catatan rahasia (petunjuk: angka terkenal di dunia geek, 42).',
      ],
      writeup:
        'Endpoint `/api/ctf-lab/idor?id=42` langsung mengembalikan catatan milik admin tanpa memeriksa sesi pengguna. Perbaikannya adalah selalu memvalidasi kepemilikan data di sisi server.',
    },
    {
      categorySlug: 'web-security',
      slug: 'web-cookie-role',
      title: 'Inspeksi Cookie Role',
      difficulty: 'MEDIUM',
      points: 150,
      flag: 'CYBERLAB{c00k13_t4mp3r1ng_1s_34sy}',
      labUrl: '/api/ctf-lab/cookie',
      description:
        'Endpoint `/api/ctf-lab/cookie` membaca cookie bernama `lab_role` (dalam format Base64) untuk menentukan apakah pengunjung adalah `guest` atau `admin`. Analisis respons endpoint tersebut dan kirim permintaan dengan nilai cookie yang sesuai agar status admin terbaca.',
      hints: [
        'Akses `/api/ctf-lab/cookie` terlebih dahulu untuk melihat cookie default yang disetel server.',
        'Encode kata `admin` ke Base64 (`YWRtaW4=`), lalu kirim dengan header `Cookie: lab_role=YWRtaW4=` via curl atau DevTools Application > Cookies.',
      ],
      writeup:
        'Menyimpan peran pengguna hanya dengan encoding Base64 di cookie tidak aman karena mudah diubah oleh client. Gunakan session token bertanda tangan HMAC atau database session.',
    },
    {
      categorySlug: 'web-security',
      slug: 'web-robots-secret',
      title: 'Jejak di Robots & Metadata Web',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{r0b0ts_txt_1s_publ1c}',
      labUrl: '/api/ctf-lab/robots',
      description:
        'Tim pengembang menambahkan catatan direktori tersembunyi di endpoint `/api/ctf-lab/robots` agar tidak terindeks mesin pencari. Periksa daftar path yang tercantum di sana untuk menemukan flag.',
      hints: [
        'Buka `/api/ctf-lab/robots` dan baca baris `Disallow:`.',
        'Kunjungi path yang disebutkan di bagian `Disallow` tersebut.',
      ],
      writeup:
        'File `robots.txt` bersifat publik dan tidak boleh dijadikan mekanisme pengamanan halaman sensitif.',
    },
    {
      categorySlug: 'cryptography',
      slug: 'crypto-caesar-rot13',
      title: 'Sandi Caesar Klasik (ROT13)',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{c43s4r_shift_13_c1pher}',
      description:
        'Kami menemukan pesan terenkripsi menggunakan pergeseran huruf klasik:\n\n`PLOREYNO{p43f4e_fuvsg_13_p1cure}`\n\nDekripsikan pesan tersebut untuk mendapatkan flag asli.',
      hints: [
        'Perhatikan awalan `PLOREYNO` yang terdiri dari 8 huruf — bandingkan dengan `CYBERLAB`.',
        'Setiap huruf digeser sebanyak 13 posisi (ROT13).',
      ],
      writeup:
        'Dengan menerapkan ROT13 pada `PLOREYNO{p43f4e_fuvsg_13_p1cure}`, diperoleh `CYBERLAB{c43s4r_shift_13_c1pher}`.',
    },
    {
      categorySlug: 'cryptography',
      slug: 'crypto-layered-encoding',
      title: 'Lapisan Encoding: Hex + Base64',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{b4s364_h3x_l4y3rs}',
      description:
        'Data rahasia berikut telah melalui dua tahap encoding (Base64 terlebih dahulu, lalu diubah ke Hexadecimal):\n\n`51316c4352564a4d51554a37596a527a4d7a59305832677a654639734e486b7a636e4e39`\n\nKembalikan ke teks asli untuk menemukan flag.',
      hints: [
        'Decode terlebih dahulu string hexadecimal tersebut menjadi teks ASCII.',
        'Hasilnya adalah string Base64 (`Q1lCRVJMQUJ7...`), lalu decode dari Base64.',
      ],
      writeup:
        'Hex decode menghasilkan `Q1lCRVJMQUJ7YjRzMzY0X2gzeF9sNHkzcnN9`, dan Base64 decode menghasilkan `CYBERLAB{b4s364_h3x_l4y3rs}`.',
    },
    {
      categorySlug: 'cryptography',
      slug: 'crypto-weak-hash',
      title: 'Identifikasi Hash SHA-256 Lemah',
      difficulty: 'MEDIUM',
      points: 150,
      flag: 'CYBERLAB{pnl2026}',
      description:
        'Sebuah sistem menyimpan kode akses 7 karakter (gabungan singkatan kampus `pnl` diikuti 4 digit tahun) menggunakan hash SHA-256 tanpa salt:\n\n`7f0c78349d03f91b976b7c8633e79b21c56d9be9f5443484819964f0bc937f92`\n\nTemukan kata aslinya, lalu bungkus dalam format `CYBERLAB{kata_asli}`.',
      hints: [
        'Polanya sangat sederhana: `pnl` + tahun sekarang (`2020`–`2026`).',
        'Coba hitung SHA-256 dari `pnl2026` menggunakan Python, Node.js, atau alat hash online.',
      ],
      writeup:
        'SHA-256 dari `pnl2026` cocok dengan hash target. Oleh karena itu, kata sandi harus selalu di-hash dengan algoritma lambat dan salt seperti bcrypt atau Argon2.',
    },
    {
      categorySlug: 'forensics',
      slug: 'forensics-access-log',
      title: 'Investigasi Access Log Server',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{l0g_4n4lys1s_f0r3ns1cs!}',
      attachmentUrl: '/challenges/server-access.log',
      description:
        'Unduh berkas log server `server-access.log` dan periksa baris permintaan yang mencurigakan. Terdapat token ter-encode pada parameter query yang menyimpan flag.',
      hints: [
        'Cari baris yang mengakses `/admin/backup` di dalam file log.',
        'Ambil nilai parameter `token=...` lalu decode menggunakan Base64.',
      ],
      writeup:
        'Pada baris IP `10.0.99.44`, parameter `token=Q1lCRVJMQUJ7bDBnXzRuNGx5czFzX2YwcjNuczFjcyF9` jika di-decode Base64 menghasilkan `CYBERLAB{l0g_4n4lys1s_f0r3ns1cs!}`.',
    },
    {
      categorySlug: 'forensics',
      slug: 'forensics-hidden-strings',
      title: 'String Tersembunyi dalam Berkas Dump',
      difficulty: 'MEDIUM',
      points: 150,
      flag: 'CYBERLAB{str1ngs_r3v34l_s3cr3ts}',
      attachmentUrl: '/challenges/backup-dump.bin',
      description:
        'Sebuah berkas dump memori (`backup-dump.bin`) ditemukan saat audit insiden. Gunakan perintah `strings`, `grep`, atau text editor untuk mengekstrak flag yang tertinggal di dalamnya.',
      hints: [
        'Unduh `backup-dump.bin` dan buka dengan editor teks atau jalankan `grep CYBERLAB backup-dump.bin`.',
        'Perhatikan baris `note_debug:` di dalam berkas tersebut.',
      ],
      writeup:
        'Informasi debug yang tertinggal pada dump memori atau binary dapat dibaca langsung menggunakan utilitas `strings`.',
    },
    {
      categorySlug: 'linux',
      slug: 'linux-hidden-dotfile',
      title: 'Berkas Tersembunyi (Dotfile) Linux',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{l1nux_d0tf1l3_h1dd3n}',
      attachmentUrl: '/challenges/linux-home-snapshot.txt',
      description:
        'Unduh snapshot terminal `linux-home-snapshot.txt` dari direktori `/home/student`. Baca petunjuk pada `readme.txt` dan pulihkan flag dari file tersembunyi `.secret_flag`.',
      hints: [
        'Isi `.secret_flag` ditulis secara terbalik (reversed string).',
        'Balikkan urutan karakter `}n3dd1h_3l1ft0d_xun1l{BALREBYC` dari kanan ke kiri.',
      ],
      writeup:
        'Membalik string menghasilkan `CYBERLAB{l1nux_d0tf1l3_h1dd3n}`.',
    },
    {
      categorySlug: 'linux',
      slug: 'linux-cron-permission',
      title: 'Audit Permission & Cron Job',
      difficulty: 'MEDIUM',
      points: 150,
      flag: 'CYBERLAB{pr1v3sc_cr0n_p3rm1ss10n}',
      attachmentUrl: '/challenges/cron-audit.txt',
      description:
        'Periksa hasil audit konfigurasi cron pada `cron-audit.txt`. Identifikasi skrip yang memiliki izin `777` (world-writable) dan temukan token audit di dalam berkas tersebut.',
      hints: [
        'Buka `cron-audit.txt` dan lihat skrip yang dijalankan oleh `root` setiap 5 menit.',
        'Flag tercantum pada baris komentar `Audit Token:` di `/opt/scripts/cleanup.sh`.',
      ],
      writeup:
        'Skrip yang dijalankan oleh cron `root` tidak boleh memiliki permission `777`; atur minimal menjadi `700` milik `root:root`.',
    },
    {
      categorySlug: 'general-skills',
      slug: 'general-binary-ascii',
      title: 'Konversi Biner ke ASCII',
      difficulty: 'EASY',
      points: 75,
      flag: 'CYBERLAB{b1n4ry_t0_4sc11}',
      description:
        'Terjemahkan rangkaian 8-bit biner berikut ke dalam teks ASCII untuk memperoleh flag:\n\n`01000011 01011001 01000010 01000101 01010010 01001100 01000001 01000010 01111011 01100010 00110001 01101110 00110100 01110010 01111001 01011111 01110100 00110000 01011111 00110100 01110011 01100011 00110001 00110001 01111101`',
      hints: [
        'Setiap blok 8 bit mewakili satu huruf ASCII (contoh: `01000011` = 67 = `C`).',
        'Kamu bisa memakai CyberChef atau satu baris kode Python/JavaScript untuk mengonversinya.',
      ],
      writeup:
        'Konversi 8-bit biner ke karakter ASCII menghasilkan `CYBERLAB{b1n4ry_t0_4sc11}`.',
    },
    {
      categorySlug: 'general-skills',
      slug: 'general-http-header',
      title: 'Inspeksi HTTP Response Header',
      difficulty: 'EASY',
      points: 100,
      flag: 'CYBERLAB{h77p_h34d3r_1nsp3ct0r}',
      labUrl: '/api/ctf-lab/header',
      description:
        'Terkadang informasi penting tidak muncul di body HTML, melainkan di HTTP Response Header. Kunjungi endpoint `/api/ctf-lab/header` dan periksa header responsnya menggunakan Browser DevTools (tab Network) atau `curl -I`.',
      hints: [
        'Buka DevTools (F12) → tab Network → muat ulang `/api/ctf-lab/header` → klik request tersebut → lihat Response Headers.',
        'Cari header khusus bernama `X-CyberLab-Flag`.',
      ],
      writeup:
        'Server menyertakan header `X-CyberLab-Flag: CYBERLAB{h77p_h34d3r_1nsp3ct0r}` pada respons HTTP.',
    },
  ];

  // Make sure the SHA-256 hash in crypto-weak-hash actually matches 'pnl2026'
  const pnlHash = crypto.createHash('sha256').update('pnl2026').digest('hex');
  const weakHashChallenge = challengeData.find(
    (c) => c.slug === 'crypto-weak-hash'
  );
  if (weakHashChallenge) {
    weakHashChallenge.description = weakHashChallenge.description.replace(
      '7f0c78349d03f91b976b7c8633e79b21c56d9be9f5443484819964f0bc937f92',
      pnlHash
    );
  }

  const savedChallenges: Record<string, { id: string; points: number }> = {};
  for (const ch of challengeData) {
    const saved = await prisma.challenge.upsert({
      where: { slug: ch.slug },
      update: {
        title: ch.title,
        description: ch.description,
        difficulty: ch.difficulty,
        points: ch.points,
        flagHash: hashFlag(ch.flag),
        hints: JSON.stringify(ch.hints),
        attachmentUrl: ch.attachmentUrl ?? null,
        labUrl: ch.labUrl ?? null,
        writeup: ch.writeup,
        categoryId: categories[ch.categorySlug],
      },
      create: {
        slug: ch.slug,
        title: ch.title,
        description: ch.description,
        difficulty: ch.difficulty,
        points: ch.points,
        flagHash: hashFlag(ch.flag),
        isActive: true,
        hints: JSON.stringify(ch.hints),
        attachmentUrl: ch.attachmentUrl ?? null,
        labUrl: ch.labUrl ?? null,
        writeup: ch.writeup,
        categoryId: categories[ch.categorySlug],
      },
    });
    savedChallenges[ch.slug] = { id: saved.id, points: saved.points };
  }

  // 5. Achievements
  const achievementData = [
    {
      code: 'FIRST_BLOOD',
      name: 'First Flag',
      description: 'Berhasil menyelesaikan challenge CTF pertama kamu.',
      requirement: 'Selesaikan minimal 1 challenge',
      icon: 'flag',
    },
    {
      code: 'SOLVER_3',
      name: 'Junior Analyst',
      description: 'Menunjukkan konsistensi dengan menyelesaikan 3 challenge.',
      requirement: 'Selesaikan minimal 3 challenge',
      icon: 'award',
    },
    {
      code: 'SOLVER_5',
      name: 'CTF Practitioner',
      description: 'Berhasil menaklukkan 5 challenge di CyberLab.',
      requirement: 'Selesaikan minimal 5 challenge',
      icon: 'trophy',
    },
    {
      code: 'ALL_ROUNDER',
      name: 'All-Rounder',
      description: 'Menyelesaikan challenge dari minimal 3 kategori berbeda.',
      requirement: 'Solve di 3+ kategori berbeda',
      icon: 'compass',
    },
    {
      code: 'XP_500',
      name: '500 XP Club',
      description: 'Mengumpulkan total 500 poin atau lebih.',
      requirement: 'Kumpulkan minimal 500 XP',
      icon: 'zap',
    },
    {
      code: 'WEB_BREAKER',
      name: 'Web Investigator',
      description: 'Menyelesaikan challenge pertama pada kategori Web Security.',
      requirement: 'Selesaikan 1 challenge Web Security',
      icon: 'globe',
    },
    {
      code: 'CRYPTO_DECODER',
      name: 'Cipher Breaker',
      description: 'Menyelesaikan challenge pertama pada kategori Cryptography.',
      requirement: 'Selesaikan 1 challenge Cryptography',
      icon: 'lock',
    },
  ];

  const savedAchievements: Record<string, string> = {};
  for (const ach of achievementData) {
    const saved = await prisma.achievement.upsert({
      where: { code: ach.code },
      update: {
        name: ach.name,
        description: ach.description,
        requirement: ach.requirement,
        icon: ach.icon,
      },
      create: ach,
    });
    savedAchievements[ach.code] = saved.id;
  }

  // 6. Sample initial solves for peer users so leaderboard looks alive on first demo
  const seedSolves: Array<{ userId: string; slug: string }> = [
    { userId: peerUser1.id, slug: 'general-binary-ascii' },
    { userId: peerUser1.id, slug: 'crypto-caesar-rot13' },
    { userId: peerUser1.id, slug: 'web-idor-notes' },
    { userId: peerUser2.id, slug: 'general-http-header' },
    { userId: peerUser2.id, slug: 'forensics-access-log' },
  ];

  for (const item of seedSolves) {
    const ch = savedChallenges[item.slug];
    if (!ch) continue;
    const existing = await prisma.solvedChallenge.findUnique({
      where: {
        userId_challengeId: {
          userId: item.userId,
          challengeId: ch.id,
        },
      },
    });
    if (!existing) {
      await prisma.solvedChallenge.create({
        data: {
          userId: item.userId,
          challengeId: ch.id,
          earnedPoints: ch.points,
        },
      });
      await prisma.submission.create({
        data: {
          userId: item.userId,
          challengeId: ch.id,
          status: 'CORRECT',
        },
      });
    }
  }

  if (savedAchievements['FIRST_BLOOD']) {
    for (const uid of [peerUser1.id, peerUser2.id]) {
      await prisma.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId: uid,
            achievementId: savedAchievements['FIRST_BLOOD'],
          },
        },
        update: {},
        create: {
          userId: uid,
          achievementId: savedAchievements['FIRST_BLOOD'],
        },
      });
    }
  }

  console.log(
    `Seed selesai! Admin: ${admin.email} (admin123) | Demo User: ${demoUser.email} (user123)`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
