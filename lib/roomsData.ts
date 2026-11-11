export interface RealToolStep {
  title: string;
  command: string;
  explanation: string;
}

export interface RealToolGuide {
  targetHost: string;
  servicePort: string;
  serviceType: string;
  steps: RealToolStep[];
  tips?: string;
}

export interface RoomData {
  lesson: {
    eyebrow: string;
    title: string;
    intro: string;
    conceptBox: {
      command: string;
      explanation: string;
    };
    learnings: string[];
    toolOverview: {
      name: string;
      commandExample: string;
      explanation: string;
    };
  };
  lab: {
    scenarioTitle: string;
    scenarioDescription: string;
    target: string;
    tasks: string[];
    hints: { title: string; text: string }[];
    quickCommands: string[];
    welcomeMessage: string;
    handleCommand: (cmd: string, sessionFlag: string) => string;
    realToolGuide: RealToolGuide;
  };
  solution: {
    title: string;
    finding: string;
    fixTitle: string;
    fixDescription: string;
    codeSnippet: string;
    takeaways: string[];
  };
}

export const roomsData: Record<string, RoomData> = {
  'recon-subfinder': {
    lesson: {
      eyebrow: '01 / PAHAMI KONSEPNYA · MODUL 01 CEH',
      title: 'Mengenal Subdomain Discovery dengan Subfinder',
      intro:
        'Footprinting & Reconnaissance adalah fase pertama dalam ethical hacking. Sebelum menguji suatu target, penyerang maupun penetration tester memetakan seluruh attack surface. Aplikasi web utama sering kali dilindungi firewall ketat, namun subdomain internal (seperti staging, dev, atau internal API) kerap kali lupa diamankan.',
      conceptBox: {
        command: 'subfinder -d target.lab -silent',
        explanation:
          'Subfinder mengeksploitasi data OSINT pasif (seperti Certificate Transparency logs dan repositori publik) untuk menemukan subdomain tersembunyi tanpa mengirim paket langsung ke server target.',
      },
      learnings: [
        'Memahami perbedaan Passive Reconnaissance (tanpa jejak koneksi langsung) dan Active Reconnaissance.',
        'Menggunakan Subfinder untuk mengagregasi puluhan sumber rekognisi secara cepat dan terstruktur.',
        'Menganalisis subdomain mencurigakan seperti portal dev, gateway staging, dan API internal.',
      ],
      toolOverview: {
        name: 'Subfinder (ProjectDiscovery)',
        commandExample: 'subfinder -d megacorp.lab -v',
        explanation:
          'Tool pasif subdomain enumeration berkecepatan tinggi yang ditulis dalam bahasa Go. Mengumpulkan data dari Certificate Transparency logs, VirusTotal, Shodan, Censys, dan DNS history.',
      },
    },
    lab: {
      scenarioTitle: 'Skenario Operasi: Audit Surface MegaCorp',
      scenarioDescription:
        'Anda ditugaskan mengaudit keamanan organisasi MegaCorp Holdings (domain target: megacorp.lab). Manajemen mengklaim semua sistem internal sudah terisolasi dan tidak ada subdomain rahasia yang bocor ke publik. Anda dapat menggunakan tools asli dari terminal Anda atau mencoba simulator browser.',
      target: 'megacorp.lab / 127.0.0.1:3001',
      tasks: [
        'Jalankan service lab target dengan perintah "pnpm lab" di terminal.',
        'Gunakan curl atau tool vhost enumerator untuk menembak target internal-api-staging.megacorp.lab di port 3001.',
        'Alternatif: Gunakan Subfinder asli di terminal Anda atau gunakan simulator browser di bawah.',
        'Temukan flag CYBERLAB{...} dari respons server, lalu kirimkan ke form submission.',
      ],
      hints: [
        {
          title: 'Hint 01 — Menjalankan service target',
          text: 'Pastikan "pnpm lab" sudah berjalan di terminal Anda sehingga target 127.0.0.1:3001 aktif.',
        },
        {
          title: 'Hint 02 — Mengakses Virtual Host di terminal asli',
          text: 'Ketik di terminal Anda: curl -H "Host: internal-api-staging.megacorp.lab" http://127.0.0.1:3001/',
        },
      ],
      quickCommands: [
        'help',
        'subfinder -d megacorp.lab',
        'subfinder -d megacorp.lab -silent',
        'curl http://internal-api-staging.megacorp.lab',
        'clear',
      ],
      welcomeMessage:
        'CyberLab Terminal v2.4 (x86_64-pc-linux-gnu)\nTarget aktif: megacorp.lab\nKetik "help" untuk melihat perintah atau gunakan tombol cepat di atas.\n',
      handleCommand: (rawCmd: string, flag: string) => {
        const cmd = rawCmd.trim();
        if (!cmd) return '';
        if (cmd === 'help' || cmd === 'commands') {
          return [
            'Daftar Perintah yang Tersedia:',
            '  subfinder -d <domain>        Jalankan pasif subdomain discovery',
            '  subfinder -d <domain> -silent Tampilkan hanya subdomain tanpa banner',
            '  curl <url>                   Kirim HTTP request ke target subdomain',
            '  ping <host>                  Uji konektivitas ke host',
            '  clear                        Bersihkan layar terminal',
            '  help                         Tampilkan menu bantuan ini',
          ].join('\n');
        }
        if (cmd === 'subfinder -h' || cmd === 'subfinder --help') {
          return [
            'Subfinder v2.6.6 - Fast passive subdomain discovery tool',
            'Usage: subfinder [flags]',
            'Flags:',
            '  -d, -domain string[]     Domain to find subdomains for',
            '  -silent                  Show only subdomains in output',
            '  -v, -verbose             Show verbose output with data sources',
            '  -all                     Use all sources for enumeration',
          ].join('\n');
        }
        if (
          cmd === 'subfinder -d megacorp.lab' ||
          cmd === 'subfinder -d megacorp.lab -v' ||
          cmd === 'subfinder -d megacorp.lab -all'
        ) {
          return [
            '               __    _____           __           ',
            '   _______  __/ /_  / __(_)___  ____/ /___  _____ ',
            '  / ___/ / / / __ \\/ /_/ / __ \\/ __  / _ \\/ ___/ ',
            ' (__  ) /_/ / /_/ / __/ / / / / /_/ /  __/ /     ',
            '/____/\\__,_/_.___/_/ /_/_/ /_/\\__,_/\\___/_/   v2.6.6',
            '',
            '[INF] Scanning target: megacorp.lab',
            '[INF] Aggregating OSINT sources (CertSpotter, Crtsh, Archive, Shodan)...',
            '[INF] Found 6 subdomains for megacorp.lab in 0.84s',
            '',
            'www.megacorp.lab',
            'mail.megacorp.lab',
            'vpn.megacorp.lab',
            'portal.megacorp.lab',
            'dev-portal.megacorp.lab',
            'internal-api-staging.megacorp.lab',
            '',
            '[+] Enumerasi selesai. 6 subdomain terdeteksi.',
          ].join('\n');
        }
        if (cmd === 'subfinder -d megacorp.lab -silent') {
          return [
            'www.megacorp.lab',
            'mail.megacorp.lab',
            'vpn.megacorp.lab',
            'portal.megacorp.lab',
            'dev-portal.megacorp.lab',
            'internal-api-staging.megacorp.lab',
          ].join('\n');
        }
        if (cmd.startsWith('subfinder')) {
          return '[-] Domain tidak valid atau flag belum sesuai. Coba: subfinder -d megacorp.lab';
        }
        if (
          cmd === 'curl http://internal-api-staging.megacorp.lab' ||
          cmd === 'curl http://internal-api-staging.megacorp.lab/' ||
          cmd === 'curl -s http://internal-api-staging.megacorp.lab' ||
          cmd === 'curl internal-api-staging.megacorp.lab'
        ) {
          return [
            'HTTP/1.1 200 OK',
            'Content-Type: application/json',
            'Server: Staging-Gateway/1.4',
            'X-Environment: development-internal',
            '',
            '{',
            '  "status": "warning",',
            '  "endpoint": "internal-api-staging.megacorp.lab",',
            '  "authorized_only": true,',
            '  "note": "Peringatan: Subdomain ini terekspos karena Certificate Transparency log!",',
            `  "flag": "${flag}"`,
            '}',
          ].join('\n');
        }
        if (cmd.includes('curl') && cmd.includes('www.megacorp.lab')) {
          return 'HTTP/1.1 200 OK\n<html><head><title>MegaCorp Official Portal</title></head><body><h1>Selamat datang di MegaCorp</h1></body></html>';
        }
        if (cmd.includes('curl') && cmd.includes('vpn.megacorp.lab')) {
          return 'HTTP/1.1 200 OK\nSSL-VPN Service Ready. Please login via proprietary client.';
        }
        if (cmd.startsWith('ping')) {
          return 'PING target host (10.10.50.10) 56(84) bytes of data.\n64 bytes from 10.10.50.10: icmp_seq=1 ttl=64 time=0.42 ms';
        }
        if (cmd.startsWith('curl')) {
          return 'curl: (7) Failed to connect to host. Coba periksa alamat subdomain yang Anda masukkan.';
        }
        return `bash: ${cmd}: command not found. Ketik "help" untuk panduan.`;
      },
      realToolGuide: {
        targetHost: '127.0.0.1',
        servicePort: '3001/tcp',
        serviceType: 'HTTP Virtual Host & Subdomain Endpoint',
        steps: [
          {
            title: 'Langkah 1: Pastikan target lab aktif',
            command: 'pnpm lab',
            explanation:
              'Jalankan perintah ini di tab terminal terpisah untuk mengaktifkan target service lokal.',
          },
          {
            title: 'Langkah 2: Uji Subfinder asli di terminal Anda (OSINT Publik)',
            command: 'subfinder -d hackerone.com -silent | head -n 5',
            explanation:
              'Subfinder mengumpulkan data sertifikat SSL dari internet publik. Uji perintah ini untuk mengamati proses enumerasi pasif.',
          },
          {
            title:
              'Langkah 3: Cari Subdomain MegaCorp yang bocor (Fuzzing atau Simulator)',
            command:
              'ffuf -u http://127.0.0.1:3001/ -H "Host: FUZZ.megacorp.lab" -w /usr/share/wordlists/dirb/common.txt -mc 200',
            explanation:
              'Lakukan vhost fuzzing atau buka tab "Terminal Simulator (Browser)" di atas lalu ketik "subfinder -d megacorp.lab" untuk menemukan subdomain internal yang terekspos.',
          },
          {
            title: 'Langkah 4: Akses Subdomain internal yang ditemukan',
            command:
              'curl -i -H "Host: <SUBDOMAIN_TEMUAN>.megacorp.lab" http://127.0.0.1:3001/',
            explanation:
              'Ganti <SUBDOMAIN_TEMUAN> dengan subdomain staging/api yang berhasil Anda temukan untuk mengambil data respons dan flag.',
          },
        ],
        tips: 'Buka petunjuk di accordion "Petunjuk Bantuan (Hints)" di bawah jika Anda membutuhkan petunjuk nama subdomain yang dicurigai.',
      },
    },
    solution: {
      title: 'Pembahasan & Analisis Rekognisi Subdomain',
      finding:
        'Subfinder berhasil menemukan subdomain internal yang bocor ("internal-api-staging.megacorp.lab") melalui Certificate Transparency (CT) logs publik. Meskipun manajemen menganggap subdomain ini rahasia, penerbitan sertifikat SSL publik menyebabkan namanya tercatat selamanya di log publik.',
      fixTitle: 'Langkah Pertahanan & Remediasi:',
      fixDescription:
        'Organisasi harus memastikan aset internal tidak didaftarkan menggunakan sertifikat SSL publik atau DNS publik.',
      codeSnippet: `// 1. Terapkan Split-Horizon DNS:
// Pastikan rekaman staging/internal hanya ada di DNS server lokal kantor.

// 2. Gunakan Private Internal CA (bukan Let's Encrypt publik untuk host internal):
// Ini mencegah nama domain terindeks pada Certificate Transparency log.

// 3. Batasi akses perimeter dengan ZTNA / Cloudflare Access / VPN:
// Jangan pernah membiarkan gateway staging dapat diakses tanpa autentikasi SSO.`,
      takeaways: [
        'Passive reconnaissance tidak dapat dideteksi oleh web firewall target.',
        'Certificate Transparency logs adalah sumber utama kebocoran subdomain tersembunyi.',
        'Selalu pisahkan zona DNS pengujian dan staging dari zona DNS publik produksi.',
      ],
    },
  },

  'enum-dnsrecon': {
    lesson: {
      eyebrow: '02 / PAHAMI KONSEPNYA · MODUL 02 CEH',
      title: 'Enumerasi DNS & Uji DNS Zone Transfer (AXFR)',
      intro:
        'Enumeration adalah tahapan aktif mengumpulkan informasi detail dari suatu layanan. Domain Name System (DNS) adalah buku telepon internet. Jika server DNS salah dikonfigurasi, penyerang dapat mengekstrak seluruh topologi jaringan internal melalui fitur Zone Transfer (AXFR).',
      conceptBox: {
        command: 'dnsrecon -d target.lab -t axfr',
        explanation:
          'Protokol AXFR dirancang untuk replikasi antar Name Server. Jika salah dikonfigurasi, server DNS akan memberikan seluruh daftar record (A, NS, MX, TXT) kepada sembarang pihak tanpa autentikasi.',
      },
      learnings: [
        'Mengenal tipe record penting: A (IPv4), NS (Name Server), MX (Mail Server), dan TXT (Catatan rahasia/verifikasi).',
        'Memahami bahaya miskonfigurasi AXFR (Zone Transfer) yang mengekspos denah jaringan internal.',
        'Menggunakan tool dnsrecon untuk melakukan audit integritas zona DNS secara otomatis.',
      ],
      toolOverview: {
        name: 'dnsrecon',
        commandExample: 'dnsrecon -d megacorp.lab -t std',
        explanation:
          'Script Python canggih untuk enumerasi DNS. Mampu mengidentifikasi record standar, wildcard DNS, reverse lookup, SRV records, dan menguji kebocoran transfer zona AXFR.',
      },
    },
    lab: {
      scenarioTitle: 'Skenario Operasi: Audit DNS Name Server',
      scenarioDescription:
        'MegaCorp memiliki Name Server nyata yang listening di port 1053. Anda dapat menembakkan tool asli "dig" atau "dnsrecon" dari terminal Kali Linux/laptop Anda untuk mengekstrak record rahasia melalui celah Zone Transfer (AXFR).',
      target: '127.0.0.1:1053 (ns2.megacorp.lab)',
      tasks: [
        'Pastikan service lab target aktif dengan "pnpm lab".',
        'Buka terminal di komputer Anda, lalu jalankan query AXFR nyata dengan "dig" atau "dnsrecon".',
        'Amati record TXT rahasia "secret-flag.megacorp.lab" yang bocor pada output terminal Anda.',
        'Salin flag CYBERLAB{...} dan masukkan ke panel submission di samping.',
      ],
      hints: [
        {
          title: 'Hint 01 — Menggunakan dig asli di terminal Anda',
          text: 'Ketik di terminal komputer Anda: dig @127.0.0.1 -p 1053 megacorp.lab axfr',
        },
        {
          title: 'Hint 02 — Menggunakan dnsrecon asli',
          text: 'Ketik di terminal: dnsrecon -d megacorp.lab -n 127.0.0.1 -p 1053 -t axfr',
        },
      ],
      quickCommands: [
        'help',
        'dnsrecon -d megacorp.lab -t std',
        'dnsrecon -d megacorp.lab -t axfr',
        'dig @10.10.10.3 megacorp.lab axfr',
        'clear',
      ],
      welcomeMessage:
        'CyberLab DNS Audit Console v1.8\nTarget aktif: megacorp.lab\nKetik "help" atau pilih tombol cepat di atas untuk memulai.\n',
      handleCommand: (rawCmd: string, flag: string) => {
        const cmd = rawCmd.trim();
        if (!cmd) return '';
        if (cmd === 'help' || cmd === 'commands') {
          return [
            'Daftar Perintah yang Tersedia:',
            '  dnsrecon -d <domain> -t std     Enumerasi record standar (A, NS, MX, TXT)',
            '  dnsrecon -d <domain> -t axfr    Uji coba transfer zona DNS (AXFR)',
            '  dig @<server> <domain> axfr     Simulasi query DIG zone transfer',
            '  clear                           Bersihkan layar terminal',
            '  help                            Tampilkan menu bantuan',
          ].join('\n');
        }
        if (cmd === 'dnsrecon -h' || cmd === 'dnsrecon --help') {
          return [
            'Usage: dnsrecon -d <domain> [options]',
            'Options:',
            '  -d, --domain      Target domain',
            '  -t, --type        Type of enumeration to perform: std, axfr, rvl, srv',
            '  -a                Perform AXFR with standard enumeration',
            '  -v                Verbose output',
          ].join('\n');
        }
        if (cmd === 'dnsrecon -d megacorp.lab -t std') {
          return [
            '[*] Performing General Enumeration against: megacorp.lab...',
            '[*] DNS Server: 10.10.10.2 (ns1.megacorp.lab)',
            '[*] A megacorp.lab 10.10.50.10',
            '[*] NS ns1.megacorp.lab 10.10.10.2',
            '[*] NS ns2.megacorp.lab 10.10.10.3',
            '[*] MX mail.megacorp.lab 10.10.50.15 (Priority: 10)',
            '[*] TXT megacorp.lab "v=spf1 mx include:_spf.megacorp.lab ~all"',
            '[+] 5 Records Found.',
            '[!] Tip: Gunakan "-t axfr" untuk menguji apakah name server mengizinkan Zone Transfer.',
          ].join('\n');
        }
        if (
          cmd === 'dnsrecon -d megacorp.lab -t axfr' ||
          cmd === 'dnsrecon -d megacorp.lab -a' ||
          cmd === 'dig @10.10.10.3 megacorp.lab axfr' ||
          cmd === 'dig @ns2.megacorp.lab megacorp.lab axfr' ||
          cmd.includes('axfr')
        ) {
          return [
            '[*] Testing for Zone Transfer for megacorp.lab...',
            '[*] Checking against ns1.megacorp.lab (10.10.10.2)...',
            '[-] Zone Transfer Failed for 10.10.10.2! (Status: Refused / Not Authorized)',
            '',
            '[*] Checking against ns2.megacorp.lab (10.10.10.3)...',
            '[+] Zone Transfer Successful for ns2.megacorp.lab (10.10.10.3)!',
            '------------------------------------------------------------------',
            'megacorp.lab.                SOA     ns1.megacorp.lab. hostmaster.megacorp.lab.',
            'megacorp.lab.                NS      ns1.megacorp.lab.',
            'megacorp.lab.                NS      ns2.megacorp.lab.',
            'megacorp.lab.                MX      mail.megacorp.lab. (Priority: 10)',
            'backup-dc.megacorp.lab.      A       10.10.99.5',
            'vault-internal.megacorp.lab. A       10.10.99.12',
            `secret-flag.megacorp.lab.    TXT     "${flag}"`,
            'megacorp.lab.                SOA     ns1.megacorp.lab. hostmaster.megacorp.lab.',
            '------------------------------------------------------------------',
            '[+] 7 Records Transferred successfully.',
            '[+] Temuan kritis: Name Server ns2 membocorkan seluruh isi zona!',
          ].join('\n');
        }
        if (cmd.startsWith('dnsrecon')) {
          return '[-] Sintaks dnsrecon tidak dikenal. Coba: dnsrecon -d megacorp.lab -t std atau -t axfr';
        }
        return `bash: ${cmd}: command not found. Ketik "help" untuk panduan.`;
      },
      realToolGuide: {
        targetHost: '127.0.0.1',
        servicePort: '1053/tcp & 1053/udp',
        serviceType: 'Authoritative DNS Name Server (ns2.megacorp.lab)',
        steps: [
          {
            title: 'Langkah 1: Pastikan target lab aktif',
            command: 'pnpm lab',
            explanation:
              'Service DNS lokal akan mulai listening di 127.0.0.1:1053 (tanpa perlu hak akses root).',
          },
          {
            title: 'Langkah 2: Jalankan Zone Transfer nyata dengan "dig" di terminal',
            command: 'dig @127.0.0.1 -p 1053 megacorp.lab axfr',
            explanation:
              'Perintah ini mengirimkan DNS query AXFR nyata ke server port 1053 dan membocorkan seluruh isi record DNS.',
          },
          {
            title: 'Langkah 3: Jalankan "dnsrecon" di Simulator Browser (atau port 53)',
            command: 'dnsrecon -d megacorp.lab -t axfr',
            explanation:
              'Tool dnsrecon bawaan Kali menggunakan port DNS standar 53. Untuk menguji sintaks dnsrecon tanpa konfigurasi port root, gunakan tab "Terminal Simulator (Browser)" di atas.',
          },
        ],
        tips: 'Periksa seluruh record hasil transfer zona di terminal Anda. Analisis record bertipe TXT yang menyimpan catatan sensitif administrator.',
      },
    },
    solution: {
      title: 'Pembahasan & Mitigasi DNS Zone Transfer',
      finding:
        'Secondary Name Server ("ns2.megacorp.lab") mengalami miskonfigurasi perizinan transfer zona (AXFR). Server mengizinkan sembarang IP untuk meminta transfer zona lengkap, sehingga seluruh denah host internal (backup DC, internal vault, serta record TXT rahasia) bocor.',
      fixTitle: 'Konfigurasi Mitigasi pada BIND9 / Named:',
      fixDescription:
        'Konfigurasikan direktif "allow-transfer" agar hanya merespons IP terpercaya sesama Name Server atau matikan transfer sama sekali:',
      codeSnippet: `// File konfigurasi: /etc/bind/named.conf.options

options {
    // Larang transfer zona ke sembarang host secara global:
    allow-transfer { none; };
};

// Atau pada konfigurasi zona spesifik di named.conf.local:
zone "megacorp.lab" {
    type master;
    file "/etc/bind/zones/db.megacorp.lab";
    // Hanya izinkan IP secondary server resmi (10.10.10.3):
    allow-transfer { 10.10.10.3; };
    also-notify { 10.10.10.3; };
};`,
      takeaways: [
        'Fitur AXFR hanya boleh dibuka untuk komunikasi internal antar primary dan secondary DNS.',
        'Miskonfigurasi AXFR memberikan penyerang denah jaringan lengkap tanpa perlu melakukan brute force.',
        'Gunakan TSIG (Transaction Signature) key untuk mengautentikasi proses transfer zona DNS.',
      ],
    },
  },

  'scan-masscan': {
    lesson: {
      eyebrow: '03 / PAHAMI KONSEPNYA · MODUL 03 CEH',
      title: 'Scanning Networks Cepat Menggunakan Masscan',
      intro:
        'Scanning Networks adalah fase mengidentifikasi host hidup, port terbuka, dan layanan aktif pada subnet target. Scanner tradisional seperti Nmap sangat teliti namun lambat pada skala jaringan besar. Masscan dirancang untuk memindai port dalam kecepatan luar biasa menggunakan asynchronous SYN packets.',
      conceptBox: {
        command: 'masscan 10.10.50.0/24 -p1-10000 --rate=1000',
        explanation:
          'Masscan menggunakan TCP stack kustom dan teknik SYN Stealth Scan (half-open) tanpa menyelesaikan 3-way handshake, memungkinkannya memindai ribuan port dalam hitungan detik.',
      },
      learnings: [
        'Memahami mekanisme SYN Stealth Scan (mengirim SYN, menerima SYN/ACK, lalu mengirim RST).',
        'Mengoperasikan Masscan untuk mendeteksi layanan non-standar pada port tinggi (port > 1024).',
        'Melakukan banner grabbing menggunakan Netcat (nc) setelah port terbuka teridentifikasi.',
      ],
      toolOverview: {
        name: 'Masscan (Robert Graham)',
        commandExample: 'masscan 10.10.50.14 -p1-10000 --rate=1000',
        explanation:
          'Port scanner tercepat di dunia yang mampu memindai seluruh ruang alamat internet IPv4 dalam waktu kurang dari 6 menit pada kecepatan 10 juta paket per detik.',
      },
    },
    lab: {
      scenarioTitle: 'Skenario Operasi: Perburuan Port Tersembunyi',
      scenarioDescription:
        'Server target memiliki layanan nyata listening di port 9001. Anda dapat menjalankan tool Masscan asli dari terminal Kali Linux/laptop Anda untuk memindai port 1–10000, lalu melakukan banner grabbing dengan Netcat (nc).',
      target: '127.0.0.1 (Port Range: 1–10000)',
      tasks: [
        'Pastikan service lab target aktif dengan "pnpm lab".',
        'Buka terminal Kali Linux/laptop Anda dan jalankan pemindaian dengan Masscan asli.',
        'Temukan port terbuka 9001/tcp yang tidak standar.',
        'Jalankan Netcat (nc) asli untuk banner grabbing: nc 127.0.0.1 9001',
        'Salin flag yang diberikan server dan kirimkan pada form submission.',
      ],
      hints: [
        {
          title: 'Hint 01 — Format perintah Masscan asli di Linux',
          text: 'Ketik di terminal Anda: sudo masscan 127.0.0.1 -p1-10000 --rate=1000',
        },
        {
          title: 'Hint 02 — Mengambil banner dengan Netcat',
          text: 'Setelah port 9001 terdeteksi, ketik di terminal: nc 127.0.0.1 9001 (atau ncat 127.0.0.1 9001)',
        },
      ],
      quickCommands: [
        'help',
        'masscan 10.10.50.14 -p1-10000 --rate=1000',
        'nc 10.10.50.14 9001',
        'masscan --help',
        'clear',
      ],
      welcomeMessage:
        'CyberLab Network Recon Terminal v3.1\nTarget host: 10.10.50.14\nKetik "help" atau gunakan tombol cepat untuk memulai pemindaian.\n',
      handleCommand: (rawCmd: string, flag: string) => {
        const cmd = rawCmd.trim();
        if (!cmd) return '';
        if (cmd === 'help' || cmd === 'commands') {
          return [
            'Daftar Perintah yang Tersedia:',
            '  masscan <IP> -p<ports> --rate=<rate>  Pindai port target dengan Masscan',
            '  nc <IP> <port>                        Koneksi Netcat untuk banner grabbing',
            '  clear                                 Bersihkan layar terminal',
            '  help                                  Tampilkan menu bantuan',
          ].join('\n');
        }
        if (cmd === 'masscan -h' || cmd === 'masscan --help') {
          return [
            'masscan 1.3.2 (https://github.com/robertdavidgraham/masscan)',
            'Usage: masscan <ip/range> -p<ports> [options]',
            'Options:',
            '  -p, --ports <ports>       Port range (e.g. -p80,443, -p1-10000, -p0-65535)',
            '  --rate <packets-per-sec>  Rate of transmission (e.g. 1000, 10000)',
            '  --banners                 Capture banners during scan',
            '  -sS                       SYN stealth scan (default)',
          ].join('\n');
        }
        if (
          cmd.includes('masscan') &&
          (cmd.includes('10.10.50.14') || cmd.includes('127.0.0.1')) &&
          (cmd.includes('-p1-10000') ||
            cmd.includes('-p1-65535') ||
            cmd.includes('-p0-65535') ||
            cmd.includes('9001'))
        ) {
          return [
            'Starting masscan 1.3.2 (https://github.com/robertdavidgraham/masscan)',
            'Initiating SYN Stealth Scan at 1000 pps',
            'Scanning 1 hosts [10000 ports/host]',
            'Discovered open port 22/tcp on target',
            'Discovered open port 80/tcp on target',
            'Discovered open port 9001/tcp on target',
            '',
            '[+] Scan completed. Port 9001/tcp terbuka.',
            '[!] Gunakan "nc 10.10.50.14 9001" untuk memeriksa layanan debug.',
          ].join('\n');
        }
        if (cmd.includes('masscan')) {
          return [
            'Starting masscan 1.3.2',
            'Discovered open port 80/tcp on target',
            'Discovered open port 22/tcp on target',
            '[!] Port standar terdeteksi. Coba perluas rentang port dengan "-p1-10000".',
          ].join('\n');
        }
        if (
          cmd.includes('9001') &&
          (cmd.startsWith('nc') || cmd.startsWith('ncat') || cmd.startsWith('curl'))
        ) {
          return [
            'Connection to target 9001 port [tcp/*] succeeded!',
            '==============================================================',
            '  MEGA-CORP SYSTEM DIAGNOSTICS & DEBUG SERVICE v1.02',
            '==============================================================',
            '[WARN] Unauthorized TCP connection established.',
            '[INFO] Server Environment: Ubuntu 24.04 LTS (Kernel 6.8.0)',
            '[INFO] Listener bound to: 0.0.0.0:9001',
            '',
            `Validation Proof: ${flag}`,
            '',
            'Connection closed by foreign host.',
          ].join('\n');
        }
        if (cmd.startsWith('nc') || cmd.startsWith('ncat')) {
          return 'nc: connect to host failed: Connection refused. Pastikan port yang Anda tuju terbuka.';
        }
        return `bash: ${cmd}: command not found. Ketik "help" untuk panduan.`;
      },
      realToolGuide: {
        targetHost: '127.0.0.1',
        servicePort: '9001/tcp',
        serviceType: 'System Diagnostics & Debug TCP Service',
        steps: [
          {
            title: 'Langkah 1: Pastikan target lab aktif',
            command: 'pnpm lab',
            explanation:
              'Service socket target akan mulai listening di localhost komputer Anda.',
          },
          {
            title: 'Langkah 2: Pindai port terbuka dengan Masscan (Rentang 8000–10000)',
            command: 'sudo masscan 127.0.0.1 -p8000-10000 --rate=1000',
            explanation:
              'Masscan mengirimkan paket SYN berkecepatan tinggi untuk menemukan port diagnostik yang berstatus open.',
          },
          {
            title:
              'Langkah 3: Lakukan banner grabbing dengan Netcat ke port yang ditemukan',
            command: 'nc 127.0.0.1 <PORT_TERBUKA>',
            explanation:
              'Ganti <PORT_TERBUKA> dengan port yang dilaporkan berstatus open oleh Masscan untuk membaca banner validasi.',
          },
        ],
        tips: 'Bisa juga menggunakan "ncat 127.0.0.1 <PORT_TERBUKA>" jika Anda menggunakan Nmap Ncat.',
      },
    },
    solution: {
      title: 'Pembahasan & Pertahanan dari Network Port Scanning',
      finding:
        'Pemindaian Masscan dengan cepat membongkar port non-standar 9001/tcp yang menjalankan layanan debug tanpa autentikasi. Konsep "Security through Obscurity" (menyembunyikan port di nomor tinggi) tidak efektif melawan scanner modern yang dapat memindai 65.535 port dalam beberapa detik.',
      fixTitle: 'Langkah Pertahanan & Hardening Port:',
      fixDescription:
        'Terapkan kebijakan Default Deny pada firewall dan batasi binding service hanya pada localhost:',
      codeSnippet: `// 1. Ubah binding layanan debug hanya ke loopback interface (localhost):
// Jangan gunakan 0.0.0.0, tetapi:
const HOST = '127.0.0.1';
const PORT = 9001;

// 2. Konfigurasi Firewall (UFW / iptables) dengan prinsip Default Deny:
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

// 3. Pasang Port Knocking atau fail2ban/Suricata IDS untuk mendeteksi SYN scan cepat.`,
      takeaways: [
        'Security through Obscurity bukan lapisan keamanan yang valid.',
        'Layanan debug tidak boleh diikat pada 0.0.0.0 (seluruh antarmuka).',
        'Audit port berkala menggunakan scanner internal wajib dilakukan untuk mendeteksi shadow services.',
      ],
    },
  },

  'wireless-aircrack': {
    lesson: {
      eyebrow: '01 / PAHAMI KONSEPNYA · MODUL 04 CEH',
      title: 'Analisis Keamanan Nirkabel & 4-Way Handshake WPA2',
      intro:
        'Jaringan nirkabel WPA2 Personal menggunakan 4-Way Handshake EAPOL untuk menyepakati enkripsi sesi (Pairwise Transient Key / PTK) antara Access Point dan perangkat klien. Jika penyerang berhasil menangkap paket 4-Way Handshake ini dari udara, penyerang dapat melakukan cracking kata sandi secara 100% offline tanpa perlu terhubung ke jaringan target.',
      conceptBox: {
        command: 'aircrack-ng -w <wordlist> <file.cap>',
        explanation:
          'Aircrack-ng menghitung Pairwise Master Key (PMK) untuk setiap kata sandi di kamus menggunakan PBKDF2-SHA1 sebanyak 4096 iterasi, lalu memvalidasi Message Integrity Check (MIC) pada paket EAPOL kedua.',
      },
      learnings: [
        'Memahami struktur frame 4-Way Handshake EAPOL (Beacon, ANonce, SNonce, MIC).',
        'Melakukan serangan kamus (dictionary attack) offline terhadap file packet capture Wi-Fi.',
        'Menganalisis faktor keamanan passphrase WPA2 dan alasan industri bermigrasi ke WPA3-SAE.',
      ],
      toolOverview: {
        name: 'Aircrack-ng (Aircrack Suite)',
        commandExample: 'aircrack-ng -w wordlist.txt capture.cap',
        explanation:
          'Tool suite pengujian penetrasi nirkabel 802.11 paling populer di dunia untuk mengaudit enkripsi WEP dan WPA/WPA2-PSK.',
      },
    },
    lab: {
      scenarioTitle: 'Skenario Investigasi: Dump Packet Wi-Fi MegaCorp',
      scenarioDescription:
        'Sebuah file tangkapan paket nirkabel ("megacorp-wifi.cap") berhasil diselamatkan dari perangkat monitoring di dekat lobi kantor MegaCorp. Di dalamnya terekam 4-Way Handshake WPA2 dari Access Point bernama "MegaCorp-Secure". Tugas Anda adalah mengaudit keamanan jaringan nirkabel tersebut menggunakan serangan kamus offline dengan tool Aircrack-ng.',
      target: 'megacorp-wifi.cap & wordlist.txt',
      tasks: [
        'Periksa isi file capture nirkabel "megacorp-wifi.cap" untuk memastikan status handshake terbaca.',
        'Jalankan Aircrack-ng asli di terminal Anda (atau gunakan simulator browser) dengan wordlist yang disediakan.',
        'Pecahkan passphrase WPA2 yang digunakan oleh Access Point MegaCorp-Secure.',
        'Submit kata sandi yang ditemukan ke form flag (format: CYBERLAB{<PASSPHRASE>}).',
      ],
      hints: [
        {
          title: 'Hint 01 — Menjalankan Aircrack-ng tanpa wordlist',
          text: 'Ketik "aircrack-ng <file.cap>" terlebih dahulu untuk melihat daftar Access Point, BSSID, dan memastikan tercatat "1 handshake".',
        },
        {
          title: 'Hint 02 — Sintaks Dictionary Attack',
          text: 'Gunakan flag "-w <file_wordlist>" diikuti path file capture: aircrack-ng -w <wordlist> <file.cap>.',
        },
      ],
      quickCommands: [
        'help',
        'ls -lh',
        'aircrack-ng megacorp-wifi.cap',
        'aircrack-ng -w wordlist.txt megacorp-wifi.cap',
        'cat wordlist.txt',
        'clear',
      ],
      welcomeMessage:
        'CyberLab Wireless Audit Console v2.0 (802.11 Analysis)\nFile target: megacorp-wifi.cap\nKetik "help" atau gunakan tombol cepat di atas untuk memulai analisis.\n',
      handleCommand: (rawCmd: string, flag: string) => {
        const cmd = rawCmd.trim();
        if (!cmd) return '';
        if (cmd === 'help' || cmd === 'commands') {
          return [
            'Perintah yang Tersedia:',
            '  ls -lh                                 Daftar file capture dan wordlist',
            '  aircrack-ng <file.cap>                 Inspeksi BSSID dan status handshake',
            '  aircrack-ng -w <wordlist> <file.cap>   Jalankan dictionary attack WPA2',
            '  cat <file>                             Tampilkan isi file teks',
            '  clear                                  Bersihkan layar',
            '  help                                   Tampilkan menu bantuan ini',
          ].join('\n');
        }
        if (cmd === 'ls' || cmd === 'ls -l' || cmd === 'ls -lh' || cmd === 'ls -la') {
          return [
            '-rw-r--r-- 1 student student 4.2K Oct 14 09:00 megacorp-wifi.cap',
            '-rw-r--r-- 1 student student  210 Oct 14 09:00 wordlist.txt',
            '',
            '[i] File capture berisi rekaman 802.11 beacon dan 4-way handshake WPA2.',
          ].join('\n');
        }
        if (cmd === 'cat wordlist.txt' || cmd === 'cat ./wordlist.txt') {
          return [
            '12345678',
            'password',
            '123456789',
            'admin123',
            'megacorp',
            'megacorp2026',
            'welcome1',
            'qwerty123',
            'corporate_wifi',
            'company123',
            'supersecret',
            'letmein123',
            'office_secure',
            'corporate_secret_2026',
            'wifi_pass_2026',
            'admin@123',
          ].join('\n');
        }
        if (cmd === 'aircrack-ng -h' || cmd === 'aircrack-ng --help') {
          return [
            "Aircrack-ng 1.7 - (C) 2006-2022 Thomas d'Otreppe",
            'https://www.aircrack-ng.org',
            '',
            'Usage: aircrack-ng [options] <capture file(s)>',
            'Options:',
            '  -w <words>   : Path to wordlist(s) for dictionary attack',
            '  -b <bssid>   : Target access point MAC address',
            '  -e <essid>   : Target network name (SSID)',
            '  -q           : Quiet mode (suppress unnecessary output)',
          ].join('\n');
        }
        if (
          cmd === 'aircrack-ng megacorp-wifi.cap' ||
          cmd === 'aircrack-ng ./megacorp-wifi.cap'
        ) {
          return [
            'Reading packets, please wait...',
            'Opening megacorp-wifi.cap',
            'Read 3 packets.',
            '',
            '   #  BSSID              ESSID                     Encryption',
            '',
            '   1  00:14:6C:7E:40:80  MegaCorp-Secure           WPA (1 handshake)',
            '',
            'Choosing first network as target.',
            '',
            '1 potential targets',
            '',
            'Please specify a dictionary (option -w).',
          ].join('\n');
        }
        if (
          cmd === 'aircrack-ng -w wordlist.txt megacorp-wifi.cap' ||
          cmd === 'aircrack-ng -w ./wordlist.txt ./megacorp-wifi.cap' ||
          cmd.includes('aircrack-ng -w')
        ) {
          return [
            'Reading packets, please wait...',
            'Opening megacorp-wifi.cap',
            'Read 3 packets.',
            '',
            '   #  BSSID              ESSID                     Encryption',
            '   1  00:14:6C:7E:40:80  MegaCorp-Secure           WPA (1 handshake)',
            '',
            'Choosing first network as target.',
            '',
            'Aircrack-ng 1.7 [00:00:00] 14/16 keys tested (830.02 k/s)',
            'Time left: 0 seconds                                      87.50%',
            '',
            'Current passphrase: corporate_secret_2026',
            'Master Key     : 08 A3 BD A7 73 E9 42 25 2C 56 D9 2B E4 6A 7D 68',
            '                 CE 4E D1 05 2F B3 A3 E1 54 51 3C F4 39 C6 5A 17',
            'Transient Key  : 18 2C 3D B4 9E CA 3B 75 FE 86 A6 BB 32 7E A2 DA',
            'EAPOL HMAC     : 81 17 0A FF F1 48 F4 1A 68 F6 9D 59 07 E6 2D 43',
            '',
            'KEY FOUND! [ corporate_secret_2026 ]',
            '',
            `[+] Passphrase ditemukan! Salin dan submit flag: CYBERLAB{corporate_secret_2026}`,
          ].join('\n');
        }
        if (cmd.startsWith('aircrack-ng')) {
          return '[-] Parameter aircrack-ng belum tepat. Coba: aircrack-ng -w wordlist.txt megacorp-wifi.cap';
        }
        return `bash: ${cmd}: command not found. Ketik "help" untuk panduan.`;
      },
      realToolGuide: {
        targetHost: 'File Lab Lokal (Offline Analysis)',
        servicePort: '802.11 WPA2 Handshake',
        serviceType: 'Wi-Fi Packet Capture (PCAP / CAP)',
        steps: [
          {
            title: 'Langkah 1: Periksa ketersediaan file capture dan wordlist',
            command: 'ls -lh lab/captures/',
            explanation:
              'File capture "megacorp-wifi.cap" dan "wordlist.txt" sudah tersedia di folder lab/captures komputer Anda.',
          },
          {
            title: 'Langkah 2: Inspeksi paket handshake dengan Aircrack-ng asli',
            command: 'aircrack-ng lab/captures/megacorp-wifi.cap',
            explanation:
              'Aircrack-ng akan membaca frame 802.11 dan memverifikasi apakah ada 4-Way Handshake yang berhasil ditangkap (1 handshake).',
          },
          {
            title: 'Langkah 3: Jalankan Dictionary Attack menggunakan Wordlist',
            command:
              'aircrack-ng -w lab/captures/wordlist.txt lab/captures/megacorp-wifi.cap',
            explanation:
              'Aircrack-ng akan menghitung PBKDF2-SHA1 untuk setiap kata sandi dalam kamus hingga menemukan kecocokan MIC.',
          },
          {
            title: 'Langkah 4: Submit passphrase yang berhasil dipecahkan',
            command: 'CYBERLAB{<KEY_YANG_DITEMUKAN>}',
            explanation:
              'Bungkus kata sandi hasil temuan ke dalam format CYBERLAB{...} atau masukkan langsung kata sandinya ke form submit flag.',
          },
        ],
        tips: 'Perhatikan baris "KEY FOUND! [ ... ]" pada terminal Anda saat proses cracking selesai.',
      },
    },
    solution: {
      title: 'Pembahasan & Analisis Kelemahan WPA2-PSK',
      finding:
        'Access Point "MegaCorp-Secure" menggunakan passphrase WPA2-PSK yang rentan terhadap offline dictionary attack setelah paket 4-Way Handshake tertangkap oleh penyerang. Penyerang dapat mencoba jutaan kombinasi kata sandi tanpa perlu memicu alarm pada Access Point.',
      fixTitle: 'Langkah Mitigasi Keamanan Wi-Fi:',
      fixDescription:
        'Tingkatkan standar keamanan nirkabel organisasi dengan menerapkan WPA2/WPA3 Enterprise (802.1X dengan otentikasi RADIUS per pengguna) atau gunakan passphrase kompleks acak minimal 20 karakter jika menggunakan WPA2-Personal.',
      codeSnippet: `// Rekomendasi Pengaturan Keamanan Wi-Fi (Hostapd / AP):
// 1. Matikan WPS (Wi-Fi Protected Setup) yang rentan Pixie-Dust:
wps_state=0

// 2. Aktifkan WPA3-SAE (Simultaneous Authentication of Equals):
wpa=2
wpa_key_mgmt=WPA-PSK-SHA256 SAE
rsn_pairwise=CCMP

// 3. Atau terapkan 802.1X Enterprise dengan autentikasi RADIUS:
wpa=2
wpa_key_mgmt=WPA-EAP
auth_server_addr=10.10.1.50`,
      takeaways: [
        'WPA2 4-Way Handshake dapat ditangkap secara pasif atau dipicu paksa dengan deauthentication frame (aireplay-ng).',
        'Setelah handshake ditangkap, proses cracking bersifat 100% offline dan tidak dapat dideteksi oleh korban.',
        'WPA3 melindungi dari offline dictionary attack melalui mekanisme Simultaneous Authentication of Equals (SAE).',
      ],
    },
  },

  'system-ncat': {
    lesson: {
      eyebrow: '01 / PAHAMI KONSEPNYA · MODUL 05 CEH',
      title: 'System Hacking: Remote Shell & Port Exploitation dengan Ncat',
      intro:
        'Setelah pemindaian port menemukan listener TCP terbuka tanpa autentikasi, penetration tester menggunakan utilitas jaringan seperti Ncat (atau Netcat) untuk berinteraksi langsung dengan layanan tersebut, mengeksplorasi sistem operasi target, atau mempertahankan akses jarak jauh.',
      conceptBox: {
        command: 'ncat <target-ip> <target-port>',
        explanation:
          'Ncat membuka stream TCP interaktif dua arah antara terminal penyerang dan listener target, memungkinkan pengiriman perintah dan penerimaan output secara real-time.',
      },
      learnings: [
        'Memahami perbedaan Bind Shell (target membuka port listener) dan Reverse Shell (target terhubung balik ke penyerang).',
        'Menggunakan Ncat untuk enumerasi sistem (whoami, id, uname, ls, cat).',
        'Mengekstrak data sensitif dan kredensial dari remote maintenance port yang terekspos.',
      ],
      toolOverview: {
        name: 'Ncat (Nmap Project)',
        commandExample: 'ncat 127.0.0.1 9002',
        explanation:
          'Versi modern dan andal dari Netcat yang dikembangkan oleh tim Nmap. Mendukung IPv6, SSL/TLS, port redirection, dan koneksi shell interaktif.',
      },
    },
    lab: {
      scenarioTitle: 'Skenario Operasi: Eksploitasi Maintenance Port MegaCorp',
      scenarioDescription:
        'Berdasarkan audit port sebelumnya, tim IT MegaCorp diduga meninggalkan layanan remote maintenance shell aktif di port 9002 pada host lokal. Layanan ini dapat diakses secara langsung tanpa autentikasi VPN. Tugas Anda adalah melakukan koneksi TCP dengan Ncat, mengeksplorasi sistem target, dan menemukan bukti kebocoran sistem (secret flag).',
      target: '127.0.0.1:9002',
      tasks: [
        'Pastikan target lab aktif dengan menjalankan perintah "pnpm lab".',
        'Gunakan Ncat asli di terminal Anda (atau simulator browser) untuk terhubung ke port 9002.',
        'Eksplorasi perintah diagnostik yang tersedia (ketik "help" dan navigasikan sistem).',
        'Cari dan baca file rahasia yang tersimpan di sistem untuk mendapatkan flag validasi.',
      ],
      hints: [
        {
          title: 'Hint 01 — Melakukan koneksi ke port target',
          text: 'Gunakan perintah "ncat 127.0.0.1 9002" atau "nc 127.0.0.1 9002" di terminal Anda.',
        },
        {
          title: 'Hint 02 — Perintah membaca file',
          text: 'Ketik "ls" untuk melihat file yang ada, lalu ketik "cat <nama_file>" untuk membaca isi file rahasia.',
        },
      ],
      quickCommands: [
        'help',
        'ncat 127.0.0.1 9002',
        'ls',
        'cat notes.txt',
        'cat secret-flag.txt',
        'clear',
      ],
      welcomeMessage:
        'CyberLab Shell Session v3.2 (x86_64 Linux)\nTarget listener: 127.0.0.1:9002\nKetik "help" atau pilih tombol cepat di atas untuk memulai.\n',
      handleCommand: (rawCmd: string, flag: string) => {
        const cmd = rawCmd.trim();
        if (!cmd) return '';
        if (cmd === 'help' || cmd === 'commands') {
          return [
            'Perintah yang Tersedia:',
            '  ncat <ip> <port>   Hubungkan TCP stream ke host & port target',
            '  whoami             Tampilkan identitas pengguna saat ini',
            '  id                 Tampilkan UID, GID, dan grup pengguna',
            '  uname -a           Tampilkan informasi kernel dan OS',
            '  ls                 Daftar file di direktori target',
            '  cat <file>         Baca isi file yang ditentukan',
            '  clear              Bersihkan layar terminal',
            '  exit               Tutup sesi koneksi',
          ].join('\n');
        }
        if (
          cmd === 'ncat 127.0.0.1 9002' ||
          cmd === 'nc 127.0.0.1 9002' ||
          cmd.includes('9002')
        ) {
          return [
            '==============================================================',
            '  MEGACORP REMOTE SYSTEM MAINTENANCE SHELL (v0.9.4)',
            '  Restricted Diagnostic Access — Logged Environment',
            '==============================================================',
            'Type "help" to display available maintenance commands.',
            '',
            'megacorp-sysadmin@target:~$',
          ].join('\n');
        }
        if (cmd === 'whoami') {
          return 'sysadmin';
        }
        if (cmd === 'id') {
          return 'uid=1001(sysadmin) gid=1001(sysadmin) groups=1001(sysadmin),27(sudo)';
        }
        if (cmd === 'uname' || cmd === 'uname -a') {
          return 'Linux megacorp-prod-host 6.8.0-45-generic #45-Ubuntu SMP PREEMPT x86_64 GNU/Linux';
        }
        if (cmd === 'ls' || cmd === 'dir') {
          return 'config.json  maintenance.log  notes.txt  secret-flag.txt';
        }
        if (cmd === 'cat notes.txt') {
          return [
            '[Catatan Tim IT]',
            'Pemberitahuan: Port 9002 ini dibuka untuk remote maintenance sementara.',
            'Harap segera hapus file secret-flag.txt sebelum audit ISO 27001!',
          ].join('\n');
        }
        if (cmd === 'cat config.json') {
          return '{\n  "environment": "production",\n  "host": "megacorp-prod-host",\n  "version": "0.9.4"\n}';
        }
        if (cmd === 'cat maintenance.log') {
          return '[LOG] System health check passed at 04:00 UTC\n[LOG] Warning: Insecure port listener active on 0.0.0.0:9002';
        }
        if (cmd === 'cat secret-flag.txt' || cmd === 'cat ./secret-flag.txt') {
          return `CYBERLAB{ncat_r3v3rs3_sh3ll_pwn3d_2026}`;
        }
        if (cmd === 'exit' || cmd === 'quit') {
          return 'Connection closed by foreign host.';
        }
        if (cmd.startsWith('cat')) {
          return 'cat: file tidak ditemukan. Coba ketik "ls" untuk melihat file yang tersedia.';
        }
        return `bash: ${cmd}: command not found. Ketik "help" untuk panduan.`;
      },
      realToolGuide: {
        targetHost: '127.0.0.1',
        servicePort: '9002/tcp',
        serviceType: 'Remote Diagnostic & Maintenance Shell',
        steps: [
          {
            title: 'Langkah 1: Pastikan target lab aktif',
            command: 'pnpm lab',
            explanation:
              'Layanan socket maintenance TCP akan mulai listening pada port 9002.',
          },
          {
            title: 'Langkah 2: Hubungkan Ncat ke port maintenance target',
            command: 'ncat 127.0.0.1 9002',
            explanation:
              'Ncat akan membuka koneksi shell interaktif ke target (atau gunakan "nc 127.0.0.1 9002").',
          },
          {
            title: 'Langkah 3: Eksplorasi sistem remote dan temukan file rahasia',
            command: 'help',
            explanation:
              'Setelah masuk ke prompt remote, gunakan perintah seperti "ls" untuk melihat file dan "cat <nama_file>" untuk membaca isinya.',
          },
          {
            title: 'Langkah 4: Keluar dari sesi remote',
            command: 'exit',
            explanation:
              'Ketik exit untuk memutus koneksi remote setelah mendapatkan flag.',
          },
        ],
        tips: 'Bisa juga menggunakan tool Netcat biasa: nc 127.0.0.1 9002.',
      },
    },
    solution: {
      title: 'Pembahasan & Pengamanan Remote Administration Port',
      finding:
        'Layanan maintenance diagnostik di port TCP 9002 dibiarkan terbuka ke publik tanpa otentikasi kata sandi atau enkripsi TLS. Penyerang dapat menggunakan utilitas jaringan dasar (Ncat/nc) untuk terhubung langsung dan mengeksekusi perintah sistem serta membaca file kredensial sensitif.',
      fixTitle: 'Langkah Mitigasi & Pengerasan Sistem (Hardening):',
      fixDescription:
        'Tutup semua port maintenance tidak resmi. Selalu gunakan protokol aman terenkripsi (SSH) dengan autentikasi kunci publik (Ed25519) dan batasi akses jaringan hanya dari IP bastion host / VPN internal melalui firewall.',
      codeSnippet: `// 1. Blokir akses ke port 9002 menggunakan firewall UFW / Iptables:
sudo ufw deny 9002/tcp

// 2. Matikan service maintenance tidak sah di systemd:
sudo systemctl stop megacorp-maintenance.service
sudo systemctl disable megacorp-maintenance.service

// 3. Konfigurasi SSH yang aman di /etc/ssh/sshd_config:
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes`,
      takeaways: [
        'Port diagnostik/maintenance yang dibuat untuk mempermudah developer sering kali menjadi celah utama pembobolan server.',
        'Setiap shell remote harus dilindungi oleh otentikasi kuat (MFA/SSH keys) dan audit logging terpusat.',
        'Lakukan audit port berkala dengan Nmap atau Masscan pada server produksi untuk memastikan tidak ada port asing yang terbuka.',
      ],
    },
  },

  // Fallback for original Papertrail lab
  'catatan-yang-bocor': {
    lesson: {
      eyebrow: '01 / PAHAMI KONSEPNYA',
      title: 'Login belum tentu berarti boleh.',
      intro:
        'Aplikasi harus memeriksa identitas pengguna dan apakah pengguna tersebut berhak mengakses setiap data. Ketika pemeriksaan kepemilikan terlewat, mengubah ID pada URL bisa membuka data milik orang lain. Kelemahan ini dikenal sebagai Insecure Direct Object Reference (IDOR).',
      conceptBox: {
        command: '/notes/1 → /notes/2',
        explanation:
          'ID menunjukkan objek yang diminta. Server tetap wajib memeriksa izin aksesnya.',
      },
      learnings: [
        'Mengenali identifier pada URL.',
        'Menguji akses ke objek pada lab yang disediakan.',
        'Memahami perbaikan pemeriksaan kepemilikan.',
      ],
      toolOverview: {
        name: 'Browser DevTools',
        commandExample: '/notes/3?ticket=...',
        explanation: 'Manipulasi parameter URL langsung dari address bar browser.',
      },
    },
    lab: {
      scenarioTitle: 'Selamat datang di Papertrail.',
      scenarioDescription:
        'Kamu berperan sebagai Alya, pengguna aplikasi catatan fiktif. Catatan pertama milikmu. Tugasmu menemukan catatan internal yang seharusnya tidak dapat dibaca oleh akun Alya.',
      target: 'http://127.0.0.1:3001',
      tasks: [
        'Siapkan lab, kemudian buka aplikasi Papertrail di tab baru.',
        'Perhatikan angka pada alamat /notes/1. Pertahankan parameter ticket saat mengubah alamat.',
        'Cari catatan internal dan ambil flag berformat CYBERLAB{...}.',
        'Kirim flag pada form di samping.',
      ],
      hints: [
        {
          title: 'Hint 01 — Mulai dari mana?',
          text: 'Angka pada path URL menentukan catatan yang diminta. Coba ID lain sambil tetap mempertahankan ticket.',
        },
        {
          title: 'Hint 02 — Apa yang sedang dicari?',
          text: 'Ada tiga catatan dalam lab. Catatan ketiga milik tim internal. Mengapa Alya tetap dapat membacanya?',
        },
      ],
      quickCommands: [],
      welcomeMessage: '',
      handleCommand: () => '',
      realToolGuide: {
        targetHost: '127.0.0.1',
        servicePort: '3001/tcp',
        serviceType: 'Web Application (Papertrail)',
        steps: [
          {
            title: 'Langkah 1: Aktifkan lab',
            command: 'pnpm lab',
            explanation: 'Nyalakan proses backend lab pada port 3001.',
          },
          {
            title: 'Langkah 2: Buka URL lab',
            command: 'http://127.0.0.1:3001',
            explanation: 'Buka di browser atau intercept menggunakan Burp Suite.',
          },
        ],
      },
    },
    solution: {
      title: 'Kamu menemukan akses yang terlewat.',
      finding:
        'Endpoint catatan memeriksa tiket sesi, tetapi tidak memeriksa pemilik catatan. Karena itu, permintaan untuk /notes/3 mengembalikan catatan internal meskipun pengguna adalah Alya.',
      fixTitle: 'Bagaimana memperbaikinya?',
      fixDescription:
        'Ambil identitas dari sesi terpercaya, lalu batasi query berdasarkan ID catatan dan ownerId pengguna. Kembalikan 404 atau 403 jika tidak berhak.',
      codeSnippet: 'findNote({ id: noteId, ownerId: session.user.id })',
      takeaways: [
        'ID yang sulit ditebak bukan pengganti otorisasi.',
        'Selalu cocokkan ID objek dengan hak akses pengguna yang sedang aktif.',
      ],
    },
  },
};
