/**
 * Konten room bergaya TryHackMe untuk CyberLab.
 * Setiap room berisi beberapa task, dan setiap task berisi pertanyaan.
 * - answer: null  => "No answer needed" (cukup klik tombol Selesai)
 * - Jawaban tidak peka huruf besar/kecil.
 */

export interface SeedQuestion {
  prompt: string;
  answer: string | null;
  hint?: string;
  points?: number;
}

export interface SeedTask {
  title: string;
  content: string;
  questions: SeedQuestion[];
}

export interface SeedRoom {
  slug: string;
  title: string;
  categorySlug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  minutes: number;
  summary: string;
  description: string;
  labUrl?: string;
  attachmentUrl?: string;
  machine?: string;
  writeup: string;
  tasks: SeedTask[];
}

export function buildRooms(pnlHash: string): SeedRoom[] {
  return [
    // ------------------------------------------------------------------
    {
      slug: 'tutorial',
      title: 'Tutorial',
      categorySlug: 'general-skills',
      difficulty: 'EASY',
      minutes: 5,
      summary: 'Pelajari cara menggunakan room di CyberLab. Mulai dari sini!',
      description:
        'Room pertama untuk semua pemula. Kamu akan belajar cara membaca task, menjawab pertanyaan, dan mengirim flag pertama kamu.',
      writeup:
        'Selamat! Kamu sudah memahami alur dasar CyberLab: baca task → kerjakan → jawab pertanyaan → kumpulkan XP.',
      tasks: [
        {
          title: 'Selamat datang di CyberLab',
          content: `## Halo, calon hacker!

CyberLab adalah tempat belajar **cyber security** secara praktis dan terstruktur.

Setiap materi disajikan dalam bentuk **room**. Satu room berisi beberapa **task**, dan setiap task memiliki pertanyaan yang harus kamu jawab.

- Jawaban yang benar memberi kamu **XP**
- XP menaikkan **rank** kamu (Neophyte → Apprentice → ... → Legend)
- Kerjakan setiap hari untuk menjaga **streak** harian

> Klik tombol **Completed** di bawah untuk menandai task ini sudah dibaca.`,
          questions: [{ prompt: 'Saya siap memulai petualangan cyber security!', answer: null, points: 5 }],
        },
        {
          title: 'Menjawab pertanyaan',
          content: `## Cara menjawab

Setiap pertanyaan memiliki kotak jawaban dengan **format jawaban** berupa bintang. Contohnya, jawaban \`ls\` akan ditampilkan sebagai \`**\`.

Jika bingung, klik tombol **Hint** untuk melihat petunjuk.

Coba jawab pertanyaan ini: nama platform ini adalah **CyberLab**.`,
          questions: [
            { prompt: 'Apa nama platform belajar ini?', answer: 'CyberLab', hint: 'Lihat logo di pojok kiri atas.' },
            { prompt: 'Berapa jumlah huruf pada kata "hack"?', answer: '4', hint: 'h-a-c-k' },
          ],
        },
        {
          title: 'Flag pertama kamu',
          content: `## Apa itu flag?

Dalam dunia **CTF (Capture The Flag)**, *flag* adalah teks rahasia yang membuktikan kamu berhasil menyelesaikan tantangan.

Di CyberLab, format flag adalah:

\`\`\`
CYBERLAB{teks_rahasia}
\`\`\`

Ini flag pertama kamu, salin dan kirim di bawah:

\`\`\`
CYBERLAB{s3l4m4t_d4t4ng}
\`\`\``,
          questions: [{ prompt: 'Kirim flag pertama kamu.', answer: 'CYBERLAB{s3l4m4t_d4t4ng}', points: 20 }],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'intro-cyber-security',
      title: 'Pengenalan Cyber Security',
      categorySlug: 'general-skills',
      difficulty: 'EASY',
      minutes: 15,
      summary: 'Kenali dunia keamanan siber: CIA Triad, red team, dan blue team.',
      description:
        'Apa sebenarnya cyber security? Di room ini kamu akan mengenal konsep dasar, jenis karier, dan ancaman yang paling sering terjadi.',
      writeup:
        'Cyber security berfokus menjaga Confidentiality, Integrity, dan Availability. Red team menyerang secara etis, blue team bertahan.',
      tasks: [
        {
          title: 'Apa itu Cyber Security?',
          content: `## Cyber Security

**Cyber security** adalah praktik melindungi sistem, jaringan, dan data dari serangan digital.

Contoh sehari-hari:
- Mengunci HP dengan PIN
- Tidak mengklik link mencurigakan
- Menggunakan password yang kuat dan berbeda di setiap akun`,
          questions: [{ prompt: 'Saya sudah membaca pengantar ini.', answer: null, points: 5 }],
        },
        {
          title: 'CIA Triad',
          content: `## Tiga pilar keamanan

Semua hal dalam keamanan informasi berpusat pada **CIA Triad**:

1. **Confidentiality** — data hanya bisa dibaca oleh orang yang berhak
2. **Integrity** — data tidak diubah tanpa izin
3. **Availability** — data/sistem tersedia saat dibutuhkan

Contoh: serangan **DDoS** membuat website tidak bisa diakses, berarti menyerang *Availability*.`,
          questions: [
            { prompt: 'Huruf "C" pada CIA Triad adalah singkatan dari?', answer: 'Confidentiality' },
            { prompt: 'Huruf "I" pada CIA Triad adalah singkatan dari?', answer: 'Integrity' },
            { prompt: 'Serangan DDoS menyerang pilar apa?', answer: 'Availability' },
          ],
        },
        {
          title: 'Red Team vs Blue Team',
          content: `## Dua sisi keamanan

- **Red Team (Offensive)** — berperan sebagai penyerang *etis*. Mereka mencari celah sebelum hacker jahat menemukannya. Contoh profesi: *Penetration Tester*.
- **Blue Team (Defensive)** — bertugas mempertahankan sistem, memantau log, dan merespons insiden. Contoh profesi: *SOC Analyst*.`,
          questions: [
            { prompt: 'Tim yang menyerang sistem secara etis disebut?', answer: 'Red Team' },
            { prompt: 'Tim yang bertugas mempertahankan sistem disebut?', answer: 'Blue Team' },
            { prompt: 'Profesi yang menguji keamanan dengan cara menyerang disebut Penetration ...?', answer: 'Tester', hint: 'Sering disingkat "pentester".' },
          ],
        },
        {
          title: 'Ancaman yang umum',
          content: `## Phishing & Malware

- **Phishing** — menipu korban (biasanya lewat email/pesan palsu) agar memberikan password atau data penting.
- **Malware** — software jahat, contohnya virus, trojan, dan *ransomware*.
- **Ransomware** — mengenkripsi file korban lalu meminta tebusan.`,
          questions: [
            { prompt: 'Penipuan lewat email palsu untuk mencuri password disebut?', answer: 'Phishing' },
            { prompt: 'Malware yang mengunci file lalu meminta tebusan disebut?', answer: 'Ransomware' },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'intro-networking',
      title: 'Dasar Jaringan Komputer',
      categorySlug: 'networking',
      difficulty: 'EASY',
      minutes: 20,
      summary: 'Belajar IP address, port, model OSI, dan protokol dasar internet.',
      description:
        'Sebelum meretas atau mengamankan sesuatu, kamu perlu memahami bagaimana komputer saling berkomunikasi. Room ini membahas fondasi jaringan.',
      writeup:
        'Komputer berkomunikasi melalui IP address dan port. Model OSI memiliki 7 layer, dan protokol seperti DNS, ICMP, HTTP bekerja di atasnya.',
      tasks: [
        {
          title: 'IP Address',
          content: `## Alamat setiap perangkat

Setiap perangkat di jaringan memiliki **IP address**, seperti alamat rumah. Contoh IPv4: \`192.168.1.10\`.

Ada satu alamat spesial yang selalu menunjuk ke **komputer kamu sendiri**, yaitu **localhost**: \`127.0.0.1\`.`,
          questions: [
            { prompt: 'Alamat IP localhost adalah?', answer: '127.0.0.1' },
            { prompt: 'Berapa jumlah angka (oktet) dalam alamat IPv4?', answer: '4', hint: '192 . 168 . 1 . 10' },
          ],
        },
        {
          title: 'Port & Layanan',
          content: `## Pintu masuk layanan

Jika IP adalah alamat rumah, **port** adalah pintunya. Setiap layanan biasanya memakai port standar:

| Layanan | Port |
|---|---|
| SSH | 22 |
| HTTP | 80 |
| HTTPS | 443 |
| DNS | 53 |`,
          questions: [
            { prompt: 'Port standar HTTP?', answer: '80' },
            { prompt: 'Port standar HTTPS?', answer: '443' },
            { prompt: 'Port standar SSH?', answer: '22' },
          ],
        },
        {
          title: 'Model OSI',
          content: `## 7 Layer OSI

Model **OSI** membagi komunikasi jaringan menjadi 7 layer:

1. Physical
2. Data Link
3. **Network** (IP address bekerja di sini)
4. Transport (TCP/UDP)
5. Session
6. Presentation
7. Application (HTTP, DNS)`,
          questions: [
            { prompt: 'Ada berapa layer pada model OSI?', answer: '7' },
            { prompt: 'Layer nomor berapa tempat IP address bekerja?', answer: '3' },
            { prompt: 'Apa nama layer ke-7?', answer: 'Application' },
          ],
        },
        {
          title: 'Protokol penting',
          content: `## DNS & Ping

- **DNS** menerjemahkan nama domain (\`google.com\`) menjadi IP address.
- Perintah **ping** mengecek apakah sebuah host hidup, menggunakan protokol **ICMP**.
- **TCP** menjamin data sampai dengan urutan benar, sedangkan **UDP** lebih cepat tetapi tanpa jaminan.`,
          questions: [
            { prompt: 'Protokol yang mengubah nama domain menjadi IP address?', answer: 'DNS' },
            { prompt: 'Perintah ping menggunakan protokol apa?', answer: 'ICMP' },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'how-websites-work',
      title: 'Cara Kerja Website',
      categorySlug: 'web-security',
      difficulty: 'EASY',
      minutes: 20,
      summary: 'Pahami HTTP request, status code, header, dan robots.txt.',
      description:
        'Setiap kali membuka website, browser kamu berbicara dengan server menggunakan HTTP. Pelajari bahasanya dan temukan flag tersembunyi di dalamnya.',
      labUrl: '/api/ctf-lab/header',
      writeup:
        'Informasi sensitif tidak boleh disimpan di header respons atau disembunyikan hanya lewat robots.txt, karena keduanya bisa dibaca siapa saja.',
      tasks: [
        {
          title: 'HTTP Request & Method',
          content: `## Browser ↔ Server

Saat kamu membuka sebuah halaman, browser mengirim **HTTP request** ke server, lalu server membalas dengan **HTTP response**.

Method yang paling sering dipakai:
- **GET** — mengambil data (membuka halaman)
- **POST** — mengirim data (misalnya form login)
- **PUT / DELETE** — mengubah / menghapus data`,
          questions: [
            { prompt: 'Method HTTP untuk mengambil/membuka halaman?', answer: 'GET' },
            { prompt: 'Method HTTP untuk mengirim data form login?', answer: 'POST' },
          ],
        },
        {
          title: 'Status Code',
          content: `## Kode status respons

- **200** OK — berhasil
- **301/302** — redirect
- **403** Forbidden — tidak punya izin
- **404** Not Found — halaman tidak ditemukan
- **500** Internal Server Error — server error`,
          questions: [
            { prompt: 'Status code jika halaman tidak ditemukan?', answer: '404' },
            { prompt: 'Status code jika request berhasil?', answer: '200' },
            { prompt: 'Status code jika akses ditolak (Forbidden)?', answer: '403' },
          ],
        },
        {
          title: 'Inspeksi HTTP Header',
          content: `## Informasi yang tidak terlihat

Respons HTTP berisi **header** yang tidak tampil di halaman. Kamu bisa melihatnya lewat:

- Browser **DevTools** (F12) → tab **Network** → klik request → **Response Headers**
- Terminal: \`curl -I http://127.0.0.1:3000/api/ctf-lab/header\`

Buka target lab \`/api/ctf-lab/header\` dan cari header bernama \`X-CyberLab-Flag\`.`,
          questions: [
            { prompt: 'Apa isi header X-CyberLab-Flag?', answer: 'CYBERLAB{h77p_h34d3r_1nsp3ct0r}', hint: 'F12 → Network → refresh halaman lab → klik request.', points: 30 },
            { prompt: 'Apa nilai header X-Powered-By?', answer: 'CyberLab-CTF-Engine' },
          ],
        },
        {
          title: 'robots.txt',
          content: `## Halaman yang "disembunyikan"

File **robots.txt** memberi tahu mesin pencari halaman mana yang tidak boleh diindeks. Masalahnya, file ini **publik** — siapa pun bisa membacanya!

Buka \`/api/ctf-lab/robots\`, lihat baris \`Disallow:\`, lalu kunjungi path tersebut.`,
          questions: [
            { prompt: 'Nama file yang mengatur halaman mana yang boleh diindeks mesin pencari?', answer: 'robots.txt' },
            { prompt: 'Flag di panel internal?', answer: 'CYBERLAB{r0b0ts_txt_1s_publ1c}', hint: 'Kunjungi /api/ctf-lab/robots/internal-notes-panel', points: 30 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'linux-fundamentals',
      title: 'Linux Fundamentals',
      categorySlug: 'linux',
      difficulty: 'EASY',
      minutes: 30,
      summary: 'Latihan perintah dasar Linux langsung di terminal browser.',
      description:
        'Mayoritas server di dunia menggunakan Linux. Klik **Start Machine** untuk membuka terminal virtual, lalu jalankan perintah-perintah dasar untuk menemukan flag.',
      machine: 'linux-basic',
      writeup:
        'Perintah whoami, ls, cd, cat, ls -a, dan grep adalah senjata dasar setiap hacker dan sysadmin.',
      tasks: [
        {
          title: 'Start Machine',
          content: `## Menyalakan mesin

Klik tombol hijau **Start Machine** di bagian atas halaman. Sebuah terminal Linux virtual akan muncul.

Ketik \`help\` untuk melihat daftar perintah yang tersedia.`,
          questions: [{ prompt: 'Saya sudah menyalakan mesin.', answer: null, points: 5 }],
        },
        {
          title: 'Perintah pertama',
          content: `## echo & whoami

- \`echo Halo\` — menampilkan teks ke layar
- \`whoami\` — menampilkan nama user yang sedang login
- \`pwd\` — menampilkan direktori saat ini

Coba jalankan ketiga perintah di atas pada terminal.`,
          questions: [
            { prompt: 'Siapa nama user yang sedang login?', answer: 'student', hint: 'Jalankan perintah whoami' },
            { prompt: 'Apa direktori kerja awal kamu? (output pwd)', answer: '/home/student' },
          ],
        },
        {
          title: 'Navigasi file',
          content: `## ls, cd, cat

- \`ls\` — melihat isi direktori
- \`cd nama_folder\` — masuk ke folder (\`cd ..\` untuk kembali)
- \`cat nama_file\` — membaca isi file`,
          questions: [
            { prompt: 'Perintah untuk melihat isi direktori?', answer: 'ls' },
            { prompt: 'Apa flag di dalam file readme.txt?', answer: 'CYBERLAB{h3ll0_l1nux}', hint: 'cat readme.txt', points: 20 },
            { prompt: 'Berapa jumlah file di dalam folder notes?', answer: '2', hint: 'cd notes lalu ls' },
          ],
        },
        {
          title: 'File tersembunyi',
          content: `## Dotfile

File yang namanya diawali titik (\`.\`) disebut **dotfile** dan **tidak muncul** pada \`ls\` biasa.

Gunakan \`ls -a\` untuk menampilkan semua file, termasuk yang tersembunyi.`,
          questions: [
            { prompt: 'Opsi ls untuk menampilkan file tersembunyi?', answer: '-a' },
            { prompt: 'Apa flag di dalam file tersembunyi di home directory?', answer: 'CYBERLAB{d0tf1l3s_4r3_h1dd3n}', hint: 'ls -a lalu cat .secret_flag', points: 25 },
          ],
        },
        {
          title: 'Mencari dengan grep',
          content: `## grep

\`grep kata file\` mencari baris yang mengandung *kata* di dalam sebuah file. Sangat berguna untuk membaca log yang panjang!

Contoh: \`grep ERROR /var/log/app.log\`

File log aplikasi berada di \`/var/log/app.log\`. Cari baris yang mengandung kata \`CYBERLAB\`.`,
          questions: [
            { prompt: 'Perintah untuk mencari teks di dalam file?', answer: 'grep' },
            { prompt: 'Apa flag yang ada di /var/log/app.log?', answer: 'CYBERLAB{gr3p_1s_y0ur_fr13nd}', hint: 'grep CYBERLAB /var/log/app.log', points: 25 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'encoding-basics',
      title: 'Encoding & Sandi Klasik',
      categorySlug: 'cryptography',
      difficulty: 'EASY',
      minutes: 25,
      summary: 'Decode Base64, biner, hex, dan pecahkan sandi ROT13.',
      description:
        'Banyak data di CTF disamarkan dengan encoding sederhana. Pelajari cara mengenali dan mengembalikannya ke teks asli. Tips: gunakan CyberChef!',
      writeup:
        'Encoding (Base64, Hex, Biner) bukan enkripsi — siapa pun bisa mendekodenya tanpa kunci. ROT13 hanyalah pergeseran 13 huruf.',
      tasks: [
        {
          title: 'Encoding bukan enkripsi',
          content: `## Perbedaan penting

- **Encoding** (Base64, Hex) mengubah format data. Tidak butuh kunci untuk mengembalikannya.
- **Enkripsi** (AES, RSA) membutuhkan **kunci** untuk membuka data.

Alat favorit: [CyberChef](https://gchq.github.io/CyberChef/) — "pisau Swiss" untuk encoding.`,
          questions: [
            { prompt: 'Apakah Base64 membutuhkan kunci untuk didekode? (ya/tidak)', answer: 'tidak' },
          ],
        },
        {
          title: 'Base64',
          content: `## Mengenali Base64

Base64 terdiri dari huruf A–Z, a–z, angka, \`+\`, \`/\`, dan sering diakhiri \`=\`.

Decode di terminal:
\`\`\`
echo aGFja2Vy | base64 -d
\`\`\``,
          questions: [
            { prompt: 'Decode Base64 berikut: aGFja2Vy', answer: 'hacker' },
            { prompt: 'Karakter yang sering muncul di akhir string Base64 sebagai padding?', answer: '=' },
          ],
        },
        {
          title: 'Biner ke ASCII',
          content: `## 8 bit = 1 huruf

Setiap 8 digit biner mewakili satu karakter ASCII. Contoh: \`01000001\` = 65 = \`A\`.

Pesan rahasia:
\`\`\`
01000011 01011001 01000010 01000101 01010010 01001100 01000001 01000010 01111011 01100010 00110001 01101110 00110100 01110010 01111001 01011111 01110100 00110000 01011111 00110100 01110011 01100011 00110001 00110001 01111101
\`\`\``,
          questions: [
            { prompt: 'Decode biner: 01101000 01101001', answer: 'hi' },
            { prompt: 'Apa flag dari pesan biner di atas?', answer: 'CYBERLAB{b1n4ry_t0_4sc11}', hint: 'CyberChef → From Binary', points: 25 },
          ],
        },
        {
          title: 'Sandi Caesar (ROT13)',
          content: `## Menggeser huruf

Sandi Caesar menggeser setiap huruf sebanyak N posisi. **ROT13** menggeser 13 huruf (A→N, B→O, ...).

Pesan terenkripsi:
\`\`\`
PLOREYNO{p43f4e_fuvsg_13_p1cure}
\`\`\``,
          questions: [
            { prompt: 'ROT13 menggeser huruf sebanyak berapa posisi?', answer: '13' },
            { prompt: 'Apa flag hasil dekripsi?', answer: 'CYBERLAB{c43s4r_shift_13_c1pher}', hint: 'CyberChef → ROT13', points: 25 },
          ],
        },
        {
          title: 'Encoding berlapis',
          content: `## Hex + Base64

Data berikut di-encode **Base64**, lalu diubah ke **Hex**. Kembalikan secara berurutan (Hex dulu, lalu Base64):

\`\`\`
51316c4352564a4d51554a37596a527a4d7a59305832677a654639734e486b7a636e4e39
\`\`\``,
          questions: [
            { prompt: 'Apa flag tersembunyi?', answer: 'CYBERLAB{b4s364_h3x_l4y3rs}', hint: 'CyberChef: From Hex → From Base64', points: 30 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'hashing-basics',
      title: 'Dasar Hashing',
      categorySlug: 'cryptography',
      difficulty: 'EASY',
      minutes: 20,
      summary: 'Kenali MD5, SHA-256, dan kenapa password lemah mudah ditebak.',
      description:
        'Hash adalah sidik jari digital. Pelajari cara mengenali jenis hash dan mengapa hash tanpa salt untuk password lemah itu berbahaya.',
      writeup:
        'Hash bersifat satu arah, namun password yang lemah tetap bisa ditebak. Gunakan bcrypt/Argon2 dengan salt untuk menyimpan password.',
      tasks: [
        {
          title: 'Apa itu hash?',
          content: `## Fungsi satu arah

Fungsi **hash** mengubah data apa pun menjadi string dengan panjang tetap. Hash **tidak bisa dibalik**.

| Algoritma | Panjang (karakter hex) |
|---|---|
| MD5 | 32 |
| SHA-1 | 40 |
| SHA-256 | 64 |`,
          questions: [
            { prompt: 'Berapa panjang hash MD5 dalam karakter hex?', answer: '32' },
            { prompt: 'Berapa panjang hash SHA-256 dalam karakter hex?', answer: '64' },
            { prompt: 'Apakah hash bisa dibalik langsung menjadi teks asli? (ya/tidak)', answer: 'tidak' },
          ],
        },
        {
          title: 'Menebak password lemah',
          content: `## Brute force sederhana

Meski hash tidak bisa dibalik, kita bisa **menebak** input lalu membandingkan hasilnya.

Sebuah sistem menyimpan kode akses: \`pnl\` + 4 digit tahun (2020–2026), di-hash dengan SHA-256 tanpa salt:

\`\`\`
${pnlHash}
\`\`\`

Contoh menghitung hash di terminal:
\`\`\`
echo -n pnl2020 | sha256sum
\`\`\``,
          questions: [
            { prompt: 'Apa kode akses aslinya?', answer: 'pnl2026', hint: 'Coba tahun yang paling baru.', points: 30 },
            { prompt: 'Algoritma yang direkomendasikan untuk menyimpan password? (b....t)', answer: 'bcrypt' },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'owasp-access-control',
      title: 'OWASP: Broken Access Control',
      categorySlug: 'web-security',
      difficulty: 'EASY',
      minutes: 25,
      summary: 'Eksploitasi IDOR dan manipulasi cookie pada aplikasi web.',
      description:
        'Broken Access Control adalah celah nomor 1 di OWASP Top 10. Di room ini kamu akan mengubah parameter URL dan cookie untuk mengakses data yang bukan milikmu.',
      labUrl: '/api/ctf-lab/idor?id=1',
      writeup:
        'Server harus selalu memeriksa kepemilikan data dan tidak boleh mempercayai nilai role yang disimpan di cookie tanpa tanda tangan.',
      tasks: [
        {
          title: 'OWASP Top 10',
          content: `## Daftar celah web paling kritis

**OWASP Top 10** adalah daftar risiko keamanan aplikasi web paling umum. Peringkat pertama saat ini adalah **Broken Access Control** — ketika pengguna bisa mengakses data atau fungsi yang seharusnya tidak boleh.`,
          questions: [
            { prompt: 'Celah peringkat #1 di OWASP Top 10 adalah Broken ... Control?', answer: 'Access' },
          ],
        },
        {
          title: 'IDOR',
          content: `## Insecure Direct Object Reference

IDOR terjadi saat server menerima ID langsung dari user (misal \`?id=1\`) **tanpa memeriksa** apakah user tersebut berhak.

Buka target lab: \`/api/ctf-lab/idor?id=1\`. Itu catatan milik *student*. Coba ganti nilai \`id\` — catatan admin ada di angka terkenal dari novel *The Hitchhiker's Guide to the Galaxy*.`,
          questions: [
            { prompt: 'Kepanjangan dari IDOR?', answer: 'Insecure Direct Object Reference' },
            { prompt: 'Berapa id catatan milik administrator?', answer: '42', hint: 'The Hitchhiker\'s Guide to the Galaxy' },
            { prompt: 'Apa flag di catatan administrator?', answer: 'CYBERLAB{id0r_b4s1c_acc3ss_c0ntr0l}', points: 30 },
          ],
        },
        {
          title: 'Manipulasi Cookie',
          content: `## Cookie yang bisa diubah

Buka \`/api/ctf-lab/cookie\`. Server menyimpan role kamu di cookie dalam format **Base64** (\`Z3Vlc3Q=\` = \`guest\`).

Karena tidak ditandatangani, kamu bisa mengubahnya!
1. Encode kata \`admin\` ke Base64
2. Buka DevTools → **Application** → **Cookies**, ubah nilai cookie
3. Refresh halaman

Atau pakai curl:
\`\`\`
curl -b "lab_role=<base64_admin>" http://127.0.0.1:3000/api/ctf-lab/cookie
\`\`\``,
          questions: [
            { prompt: 'Apa nama cookie yang menyimpan role?', answer: 'lab_role' },
            { prompt: 'Apa hasil Base64 dari kata "admin"?', answer: 'YWRtaW4=' },
            { prompt: 'Apa flag yang muncul sebagai admin?', answer: 'CYBERLAB{c00k13_t4mp3r1ng_1s_34sy}', points: 30 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'intro-forensics',
      title: 'Dasar Digital Forensics',
      categorySlug: 'forensics',
      difficulty: 'EASY',
      minutes: 20,
      summary: 'Investigasi access log dan ekstrak string dari berkas dump.',
      description:
        'Jadilah detektif digital! Analisis log server dan berkas memori untuk menemukan jejak penyerang.',
      attachmentUrl: '/challenges/server-access.log',
      writeup:
        'Log server merekam setiap request, dan berkas biner sering menyimpan teks yang bisa dibaca dengan perintah strings.',
      tasks: [
        {
          title: 'Membaca access log',
          content: `## Format log web server

Setiap baris log berisi: **IP**, waktu, method, path, status code, ukuran, dan User-Agent.

\`\`\`
192.168.10.5 - - [03/Dec/2026:08:11:02] "GET / HTTP/1.1" 200 4120 "-" "Mozilla/5.0"
\`\`\`

Unduh berkas tugas **server-access.log** (tombol *Download Task Files* di atas) dan cari request yang mencurigakan.`,
          questions: [
            { prompt: 'IP address mana yang mengakses /admin/backup?', answer: '10.0.99.44' },
            { prompt: 'Tool apa yang dipakai penyerang (lihat User-Agent)?', answer: 'curl', hint: 'Bagian paling akhir dari baris log, sebelum "/8.4.0".' },
            { prompt: 'Decode parameter token (Base64). Apa flagnya?', answer: 'CYBERLAB{l0g_4n4lys1s_f0r3ns1cs!}', points: 30 },
          ],
        },
        {
          title: 'Strings dalam berkas biner',
          content: `## Perintah strings

Berkas biner (dump memori, program) kadang menyimpan teks yang bisa dibaca. Perintah \`strings\` mengekstrak semua teks tersebut:

\`\`\`
strings backup-dump.bin | grep CYBERLAB
\`\`\`

Unduh berkas: [backup-dump.bin](/challenges/backup-dump.bin)`,
          questions: [
            { prompt: 'Perintah Linux untuk mengekstrak teks yang dapat dibaca dari berkas biner?', answer: 'strings' },
            { prompt: 'Apa flag di dalam backup-dump.bin?', answer: 'CYBERLAB{str1ngs_r3v34l_s3cr3ts}', hint: 'Cari baris note_debug', points: 30 },
          ],
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      slug: 'linux-permissions',
      title: 'Linux Permissions & Cron',
      categorySlug: 'linux',
      difficulty: 'MEDIUM',
      minutes: 25,
      summary: 'Pahami rwx, chmod, dan bahaya file 777 pada cron job root.',
      description:
        'Permission yang salah adalah jalan pintas favorit untuk privilege escalation. Pelajari cara membaca permission dan audit cron job.',
      attachmentUrl: '/challenges/cron-audit.txt',
      writeup:
        'Skrip yang dijalankan cron root tidak boleh world-writable (777). Atur menjadi 700 dan milik root:root.',
      tasks: [
        {
          title: 'Membaca permission',
          content: `## r, w, x

Output \`ls -l\`: \`-rwxr-xr--\`

- **r** = read (4), **w** = write (2), **x** = execute (1)
- Dibagi 3 kelompok: **owner**, **group**, **others**

Jadi \`rwx\` = 4+2+1 = **7**, \`r-x\` = 4+1 = **5**, \`r--\` = **4**.`,
          questions: [
            { prompt: 'Nilai angka untuk permission rwx?', answer: '7' },
            { prompt: 'Nilai angka untuk rwxr-xr-x?', answer: '755' },
            { prompt: 'Perintah untuk mengubah permission file?', answer: 'chmod' },
          ],
        },
        {
          title: 'Audit Cron Job',
          content: `## Tugas terjadwal

**Cron** menjalankan perintah secara otomatis. Jika skrip yang dijalankan oleh **root** bisa diubah semua user (\`777\`), penyerang bisa menyisipkan perintah jahat!

Unduh **cron-audit.txt** dan analisis isinya.`,
          questions: [
            { prompt: 'Skrip apa yang dijalankan cron? (path lengkap)', answer: '/opt/scripts/cleanup.sh' },
            { prompt: 'Setiap berapa menit skrip dijalankan?', answer: '5' },
            { prompt: 'Apa Audit Token (flag) di dalam skrip?', answer: 'CYBERLAB{pr1v3sc_cr0n_p3rm1ss10n}', points: 30 },
          ],
        },
      ],
    },
  ];
}

export const LEGACY_SLUGS = [
  'web-idor-notes',
  'web-cookie-role',
  'web-robots-secret',
  'crypto-caesar-rot13',
  'crypto-layered-encoding',
  'crypto-weak-hash',
  'forensics-access-log',
  'forensics-hidden-strings',
  'linux-hidden-dotfile',
  'linux-cron-permission',
  'general-binary-ascii',
  'general-http-header',
];

export const PATHS = [
  {
    slug: 'pre-security',
    title: 'Pre Security',
    description:
      'Belum pernah belajar cyber security? Mulai dari sini. Pelajari dasar jaringan, web, dan Linux sebelum masuk ke dunia hacking.',
    difficulty: 'EASY',
    icon: 'shield',
    color: '#88cc14',
    rooms: ['tutorial', 'intro-cyber-security', 'intro-networking', 'how-websites-work', 'linux-fundamentals'],
  },
  {
    slug: 'complete-beginner',
    title: 'Complete Beginner',
    description:
      'Kuasai keterampilan inti hacker: kriptografi dasar, eksploitasi web, forensik, dan Linux privilege escalation.',
    difficulty: 'EASY',
    icon: 'terminal',
    color: '#3b82f6',
    rooms: ['encoding-basics', 'hashing-basics', 'owasp-access-control', 'intro-forensics', 'linux-permissions'],
  },
  {
    slug: 'cyber-defense',
    title: 'Cyber Defense',
    description:
      'Belajar dari sisi Blue Team: memahami ancaman, menganalisis log, dan mengamankan konfigurasi sistem.',
    difficulty: 'EASY',
    icon: 'search',
    color: '#a855f7',
    rooms: ['intro-cyber-security', 'intro-forensics', 'hashing-basics', 'linux-permissions'],
  },
];
