import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

import { buildRooms, LEGACY_SLUGS, PATHS } from './rooms-data';

const prisma = new PrismaClient();

function hashFlag(flag: string): string {
  return crypto.createHash('sha256').update(flag.trim()).digest('hex');
}

// Harus sama dengan normalizeAnswer() di lib/flag.ts
function hashAnswer(answer: string): string {
  const normalized = answer.trim().replace(/\s+/g, ' ').toLowerCase();
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

// Format jawaban ala TryHackMe: huruf/angka diganti bintang
function maskAnswer(answer: string): string {
  return answer.replace(/[A-Za-z0-9]/g, '*');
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

  // Hapus akun dummy leaderboard lama jika sebelumnya sempat di-seed
  await prisma.user.deleteMany({
    where: {
      email: { in: ['janrico@cyberlab.local', 'muliadi@cyberlab.local'] },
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
      name: 'Networking',
      slug: 'networking',
      description:
        'Dasar jaringan komputer: IP address, port, model OSI, dan protokol internet.',
      icon: 'network',
      order: 6,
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

  // 4. Room bergaya TryHackMe (room -> task -> pertanyaan)
  const pnlHash = crypto.createHash('sha256').update('pnl2026').digest('hex');
  const rooms = buildRooms(pnlHash);

  // Hapus challenge lama (versi flag tunggal) agar tidak duplikat
  await prisma.challenge.deleteMany({ where: { slug: { in: LEGACY_SLUGS } } });

  const savedChallenges: Record<string, { id: string; questionIds: string[] }> = {};
  for (const room of rooms) {
    const totalPoints = room.tasks
      .flatMap((t) => t.questions)
      .reduce((sum, q) => sum + (q.points ?? 10), 0);
    const roomData = {
      title: room.title,
      description: room.description,
      summary: room.summary,
      minutes: room.minutes,
      machine: room.machine ?? null,
      difficulty: room.difficulty,
      points: totalPoints,
      // Room bertask tidak memakai flag tunggal; hash acak agar tidak bisa ditebak
      flagHash: hashFlag(crypto.randomBytes(16).toString('hex')),
      hints: '[]',
      attachmentUrl: room.attachmentUrl ?? null,
      labUrl: room.labUrl ?? null,
      writeup: room.writeup,
      categoryId: categories[room.categorySlug],
    };
    const saved = await prisma.challenge.upsert({
      where: { slug: room.slug },
      update: roomData,
      create: { slug: room.slug, isActive: true, ...roomData },
    });

    const taskIds: string[] = [];
    const questionIds: string[] = [];
    for (const [ti, task] of room.tasks.entries()) {
      const taskId = `${room.slug}--t${ti + 1}`;
      taskIds.push(taskId);
      await prisma.roomTask.upsert({
        where: { id: taskId },
        update: { title: task.title, content: task.content, order: ti + 1, challengeId: saved.id },
        create: { id: taskId, title: task.title, content: task.content, order: ti + 1, challengeId: saved.id },
      });
      for (const [qi, q] of task.questions.entries()) {
        const questionId = `${taskId}--q${qi + 1}`;
        questionIds.push(questionId);
        const qData = {
          prompt: q.prompt,
          order: qi + 1,
          answerHash: q.answer === null ? null : hashAnswer(q.answer),
          answerFormat: q.answer === null ? null : maskAnswer(q.answer),
          hint: q.hint ?? null,
          points: q.points ?? 10,
          taskId,
        };
        await prisma.question.upsert({
          where: { id: questionId },
          update: qData,
          create: { id: questionId, ...qData },
        });
      }
      await prisma.question.deleteMany({
        where: { taskId, id: { notIn: questionIds } },
      });
    }
    await prisma.roomTask.deleteMany({
      where: { challengeId: saved.id, id: { notIn: taskIds } },
    });
    savedChallenges[room.slug] = { id: saved.id, questionIds };
  }

  // Learning Paths
  for (const [pi, path] of PATHS.entries()) {
    const savedPath = await prisma.learningPath.upsert({
      where: { slug: path.slug },
      update: { title: path.title, description: path.description, difficulty: path.difficulty, icon: path.icon, color: path.color, order: pi + 1 },
      create: { slug: path.slug, title: path.title, description: path.description, difficulty: path.difficulty, icon: path.icon, color: path.color, order: pi + 1 },
    });
    await prisma.pathRoom.deleteMany({ where: { pathId: savedPath.id } });
    for (const [ri, slug] of path.rooms.entries()) {
      const ch = savedChallenges[slug];
      if (!ch) continue;
      await prisma.pathRoom.create({
        data: { pathId: savedPath.id, challengeId: ch.id, order: ri + 1 },
      });
    }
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
    {
      code: 'FIRST_ANSWER',
      name: 'Hello World',
      description: 'Menjawab pertanyaan pertama di sebuah room.',
      requirement: 'Jawab 1 pertanyaan',
      icon: 'zap',
    },
    {
      code: 'STREAK_3',
      name: 'On Fire',
      description: 'Belajar 3 hari berturut-turut tanpa putus.',
      requirement: 'Streak 3 hari',
      icon: 'flame',
    },
    {
      code: 'LINUX_ROOKIE',
      name: 'Terminal Rookie',
      description: 'Menyelesaikan room pertama pada kategori Linux.',
      requirement: 'Selesaikan 1 room Linux',
      icon: 'terminal',
    },
  ];

  for (const ach of achievementData) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: {
        name: ach.name,
        description: ach.description,
        requirement: ach.requirement,
        icon: ach.icon,
      },
      create: ach,
    });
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
