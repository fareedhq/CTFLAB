import http from 'node:http';
import net from 'node:net';
import dgram from 'node:dgram';
import { decode, flagFor, secret } from '../lib/security.mjs';

const key = secret('lab');
const HTTP_PORT = Number(process.env.LAB_PORT || 3001);
const TCP_PORT = Number(process.env.TCP_LAB_PORT || 9001);
const DNS_PORT = Number(process.env.DNS_LAB_PORT || 1053);
const SYSTEM_PORT = Number(process.env.SYSTEM_LAB_PORT || 9002);
const HOST = process.env.LAB_HOST || '127.0.0.1';

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

// =========================================================================
// 1. HTTP Server (Port 3001): Web Lab & Virtual Host / Recon Target
// =========================================================================
const httpServer = http.createServer((request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  const hostHeader = request.headers.host || '';
  const url = new URL(request.url, `http://${hostHeader || 'localhost'}`);

  // Endpoint: Virtual Host Reconnaissance (Subfinder / Host header)
  if (
    hostHeader.includes('internal-api-staging') ||
    url.pathname === '/subdomains/megacorp.lab'
  ) {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    return response.end(
      JSON.stringify(
        {
          status: 'warning',
          service: 'Internal Staging Gateway v1.4',
          endpoint: 'internal-api-staging.megacorp.lab',
          authorized_only: true,
          note: 'Peringatan: Subdomain ini terekspos karena Certificate Transparency log!',
          flag: 'CYBERLAB{subf1nd3r_p4ss1v3_r3c0n_succ3ss}',
        },
        null,
        2,
      ),
    );
  }

  if (url.pathname === '/health') {
    response.setHeader('Content-Type', 'text/plain');
    return response.end('CyberLab Targets Active: HTTP (3001), DNS (1053), TCP (9001)');
  }

  // Papertrail Notes Lab
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  );

  if (request.method !== 'GET') {
    response.writeHead(405);
    return response.end('Read-only lab.');
  }

  const ticket = url.searchParams.get('ticket') || '';
  const session = decode(ticket, key);
  if (!session || typeof session.id !== 'string') {
    response.writeHead(401);
    return response.end(
      '<h1>Akses lab belum aktif atau kedaluwarsa.</h1><p>Kembali ke room CyberLab dan klik Siapkan lab untuk mendapatkan akses baru.</p>',
    );
  }

  const notes = {
    1: {
      owner: 'Alya',
      title: 'Catatan pertamaku',
      text: 'Hari ini aku mulai belajar keamanan web. Setiap catatan punya alamat sendiri. Catatan ini milikku, jadi seharusnya hanya aku yang dapat membacanya.',
      label: 'CATATAN PRIBADI',
    },
    2: {
      owner: 'Alya',
      title: 'Daftar bacaan',
      text: 'Pelajari perbedaan autentikasi dan otorisasi. Autentikasi menjawab siapa kamu. Otorisasi menentukan apa yang boleh kamu akses.',
      label: 'CATATAN PRIBADI',
    },
    3: {
      owner: 'Tim Internal',
      title: 'Catatan internal — jangan dibagikan',
      text: `Jika Alya bisa membaca catatan ini, pemeriksaan kepemilikan belum diterapkan. Bukti penemuanmu: ${flagFor(session.id, key)}`,
      label: 'INTERNAL / RESTRICTED',
    },
  };

  const id = /^\/notes\/(\d+)$/.exec(url.pathname)?.[1];
  const note = notes[id];
  if (!note) response.statusCode = 404;

  response.end(
    `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Papertrail — CyberLab Practice</title><style>*{box-sizing:border-box}body{margin:0;background:#f6f4ee;color:#283e36;font:15px/1.8 Arial,sans-serif}.banner{padding:9px 20px;background:#213d30;color:#c6e4ce;text-align:center;font-size:11px;letter-spacing:.5px}header{display:flex;justify-content:space-between;align-items:center;padding:25px 8%;border-bottom:1px solid #dadfd4}header strong{font-family:Georgia,serif;font-size:28px}header span{font-size:12px}main{max-width:780px;margin:50px auto;padding:0 24px}nav{display:flex;gap:12px;margin-bottom:27px}a{color:#4c6c56;text-decoration:none;border:1px solid #ccd8c9;padding:6px 14px;border-radius:20px;font-size:12px}article{background:#fffef9;border:1px solid #dce1d7;border-radius:12px;padding:40px;box-shadow:0 14px 40px #283c3510}small{font-family:monospace;color:#7a8c7c;letter-spacing:1px}h1{font-family:Georgia,serif;font-size:34px;line-height:1.3;font-weight:400;margin:20px 0}p{color:#69776c;overflow-wrap:anywhere}.owner{border-top:1px solid #e1e6dc;margin-top:35px;padding-top:20px;font-size:12px}.foot{font-size:11px;margin-top:24px;color:#8b9488}@media(max-width:500px){article{padding:24px}header strong{font-size:24px}h1{font-size:28px}}</style><div class="banner">CYBERLAB SANDBOX · Aplikasi sengaja rentan · Data fiktif</div><header><strong>papertrail<span style="color:#9aac80"> ✳</span></strong><span>Masuk sebagai <b>Alya</b></span></header><main><nav><a href="/notes/1?ticket=${escape(ticket)}">Catatanku</a><a href="/notes/2?ticket=${escape(ticket)}">Daftar bacaan</a></nav><article><small>${escape(note?.label || '404 / NOT FOUND')}</small><h1>${escape(note?.title || 'Catatan tidak ditemukan.')}</h1><p>${escape(note?.text || 'Coba periksa kembali ID catatan pada URL.')}</p><div class="owner">Pemilik: <strong>${escape(note?.owner || '—')}</strong> <span style="float:right">NOTE #${escape(id || '—')}</span></div></article><p class="foot">Papertrail adalah aplikasi latihan terpisah dari platform CyberLab. Akses lab berlaku 30 menit.</p></main></html>`,
  );
});

httpServer.listen(HTTP_PORT, HOST, () => {
  console.log(`[HTTP Lab] Web Target running at: http://${HOST}:${HTTP_PORT}`);
});

// =========================================================================
// 2. Real TCP Socket Server (Port 9001): Target for Masscan & Netcat (nc)
// =========================================================================
const tcpServer = net.createServer((socket) => {
  const remote = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`[TCP 9001] Real connection established from ${remote}`);

  socket.write(
    `==============================================================\r\n` +
      `  MEGA-CORP SYSTEM DIAGNOSTICS & DEBUG SERVICE v1.02\r\n` +
      `==============================================================\r\n` +
      `[WARN] Unauthorized TCP connection established.\r\n` +
      `[INFO] Server Environment: Ubuntu 24.04 LTS (Kernel 6.8.0)\r\n` +
      `[INFO] Real Service listening on ${HOST}:${TCP_PORT}\r\n` +
      `\r\n` +
      `Validation Proof: CYBERLAB{m4ssc4n_f4st_syn_sc4nn1ng}\r\n` +
      `\r\n` +
      `Connection closed by foreign host.\r\n`,
  );

  setTimeout(() => {
    socket.end();
  }, 500);
});

tcpServer.listen(TCP_PORT, HOST, () => {
  console.log(`[TCP Lab] Masscan & Netcat Target listening on ${HOST}:${TCP_PORT}`);
});

// =========================================================================
// 3. Real DNS Server (Port 1053 TCP + UDP): Target for dnsrecon & dig AXFR
// =========================================================================
function encodeDnsName(name) {
  const parts = name.split('.');
  const buffers = [];
  for (const part of parts) {
    if (!part) continue;
    const buf = Buffer.alloc(1 + part.length);
    buf.writeUInt8(part.length, 0);
    buf.write(part, 1, 'ascii');
    buffers.push(buf);
  }
  buffers.push(Buffer.from([0]));
  return Buffer.concat(buffers);
}

function createSOARecord(domain, mname, rname) {
  const domainBuf = encodeDnsName(domain);
  const mnameBuf = encodeDnsName(mname);
  const rnameBuf = encodeDnsName(rname);
  const paramsBuf = Buffer.alloc(20);
  paramsBuf.writeUInt32BE(2026101401, 0); // Serial
  paramsBuf.writeUInt32BE(3600, 4); // Refresh
  paramsBuf.writeUInt32BE(1800, 8); // Retry
  paramsBuf.writeUInt32BE(604800, 12); // Expire
  paramsBuf.writeUInt32BE(86400, 16); // Minimum TTL

  const rdata = Buffer.concat([mnameBuf, rnameBuf, paramsBuf]);
  const headerBuf = Buffer.alloc(10);
  headerBuf.writeUInt16BE(6, 0); // TYPE = SOA (6)
  headerBuf.writeUInt16BE(1, 2); // CLASS = IN (1)
  headerBuf.writeUInt32BE(86400, 4); // TTL
  headerBuf.writeUInt16BE(rdata.length, 8); // RDLENGTH

  return Buffer.concat([domainBuf, headerBuf, rdata]);
}

function createNSRecord(domain, nsdname) {
  const domainBuf = encodeDnsName(domain);
  const nsBuf = encodeDnsName(nsdname);
  const headerBuf = Buffer.alloc(10);
  headerBuf.writeUInt16BE(2, 0); // TYPE = NS (2)
  headerBuf.writeUInt16BE(1, 2); // CLASS = IN (1)
  headerBuf.writeUInt32BE(86400, 4); // TTL
  headerBuf.writeUInt16BE(nsBuf.length, 8); // RDLENGTH
  return Buffer.concat([domainBuf, headerBuf, nsBuf]);
}

function createARecord(name, ip) {
  const nameBuf = encodeDnsName(name);
  const ipBuf = Buffer.from(ip.split('.').map((x) => parseInt(x, 10)));
  const headerBuf = Buffer.alloc(10);
  headerBuf.writeUInt16BE(1, 0); // TYPE = A (1)
  headerBuf.writeUInt16BE(1, 2); // CLASS = IN (1)
  headerBuf.writeUInt32BE(3600, 4); // TTL
  headerBuf.writeUInt16BE(4, 8); // RDLENGTH = 4
  return Buffer.concat([nameBuf, headerBuf, ipBuf]);
}

function createTXTRecord(name, text) {
  const nameBuf = encodeDnsName(name);
  const textLen = Buffer.byteLength(text);
  const rdata = Buffer.alloc(1 + textLen);
  rdata.writeUInt8(textLen, 0);
  rdata.write(text, 1, 'utf8');

  const headerBuf = Buffer.alloc(10);
  headerBuf.writeUInt16BE(16, 0); // TYPE = TXT (16)
  headerBuf.writeUInt16BE(1, 2); // CLASS = IN (1)
  headerBuf.writeUInt32BE(3600, 4); // TTL
  headerBuf.writeUInt16BE(rdata.length, 8); // RDLENGTH
  return Buffer.concat([nameBuf, headerBuf, rdata]);
}

function buildAXFRDnsResponse(txId, questionBuf) {
  const domain = 'megacorp.lab';
  const soa = createSOARecord(domain, 'ns1.megacorp.lab', 'admin.megacorp.lab');
  const ns1 = createNSRecord(domain, 'ns1.megacorp.lab');
  const ns2 = createNSRecord(domain, 'ns2.megacorp.lab');
  const a1 = createARecord('backup-dc.megacorp.lab', '10.10.99.5');
  const a2 = createARecord('vault-internal.megacorp.lab', '10.10.99.12');
  const txt = createTXTRecord(
    'secret-flag.megacorp.lab',
    'CYBERLAB{dns_z0n3_tr4nsf3r_l34k_2026}',
  );

  const answers = Buffer.concat([soa, ns1, ns2, a1, a2, txt, soa]);
  const answerCount = 7;

  const header = Buffer.alloc(12);
  header.writeUInt16BE(txId, 0);
  header.writeUInt16BE(0x8400, 2); // Flags: QR=1 (Response), AA=1, RCODE=0
  header.writeUInt16BE(1, 4); // QDCOUNT = 1
  header.writeUInt16BE(answerCount, 6); // ANCOUNT = 7
  header.writeUInt16BE(0, 8); // NSCOUNT = 0
  header.writeUInt16BE(0, 10); // ARCOUNT = 0

  return Buffer.concat([header, questionBuf, answers]);
}

// TCP DNS Server (Required for AXFR zone transfers)
const tcpDnsServer = net.createServer((socket) => {
  let buffer = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    if (buffer.length < 2) return;
    const len = buffer.readUInt16BE(0);
    if (buffer.length < 2 + len) return;

    const dnsMsg = buffer.slice(2, 2 + len);
    const txId = dnsMsg.readUInt16BE(0);

    let offset = 12;
    while (offset < dnsMsg.length && dnsMsg[offset] !== 0) {
      offset += 1 + dnsMsg[offset];
    }
    offset += 1; // null byte
    offset += 4; // QTYPE + QCLASS
    const questionBuf = dnsMsg.slice(12, offset);

    const responseDns = buildAXFRDnsResponse(txId, questionBuf);
    const tcpResp = Buffer.alloc(2 + responseDns.length);
    tcpResp.writeUInt16BE(responseDns.length, 0);
    responseDns.copy(tcpResp, 2);

    socket.write(tcpResp);
    socket.end();
  });
});

tcpDnsServer.listen(DNS_PORT, HOST, () => {
  console.log(`[DNS Lab] AXFR & DNS Server listening on ${HOST}:${DNS_PORT}`);
});

// =========================================================================
// 4. Real TCP Interactive Shell Server (Port 9002): Target for Ncat / System Hacking
// =========================================================================
const systemServer = net.createServer((socket) => {
  const remote = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`[TCP 9002] Ncat Interactive Shell connected from ${remote}`);

  socket.write(
    `==============================================================\r\n` +
      `  MEGACORP REMOTE SYSTEM MAINTENANCE SHELL (v0.9.4)\r\n` +
      `  Restricted Diagnostic Access — Logged Environment\r\n` +
      `==============================================================\r\n` +
      `Type 'help' to display available maintenance commands.\r\n\r\n` +
      `megacorp-sysadmin@target:~$ `,
  );

  let inputBuffer = '';

  socket.on('data', (chunk) => {
    inputBuffer += chunk.toString('utf-8');
    if (!inputBuffer.includes('\n')) return;

    const lines = inputBuffer.split(/\r?\n/);
    inputBuffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        socket.write(`megacorp-sysadmin@target:~$ `);
        continue;
      }

      if (line === 'help') {
        socket.write(
          `Supported Diagnostic Commands:\r\n` +
            `  whoami       Print the current user\r\n` +
            `  id           Print user and group IDs\r\n` +
            `  uname -a     Print system architecture and kernel\r\n` +
            `  ls           List files in current working directory\r\n` +
            `  cat <file>   Display contents of specified file\r\n` +
            `  exit         Disconnect maintenance session\r\n\r\n` +
            `megacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'whoami') {
        socket.write(`sysadmin\r\nmegacorp-sysadmin@target:~$ `);
      } else if (line === 'id') {
        socket.write(
          `uid=1001(sysadmin) gid=1001(sysadmin) groups=1001(sysadmin),27(sudo)\r\nmegacorp-sysadmin@target:~$ `,
        );
      } else if (line.startsWith('uname')) {
        socket.write(
          `Linux megacorp-prod-host 6.8.0-45-generic #45-Ubuntu SMP PREEMPT x86_64 GNU/Linux\r\nmegacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'ls' || line === 'dir') {
        socket.write(
          `config.json  maintenance.log  notes.txt  secret-flag.txt\r\nmegacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'cat secret-flag.txt' || line === 'cat ./secret-flag.txt') {
        socket.write(
          `CYBERLAB{ncat_r3v3rs3_sh3ll_pwn3d_2026}\r\n\r\nmegacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'cat notes.txt') {
        socket.write(
          `[Catatan Tim IT]\r\n` +
            `Pemberitahuan: Port 9002 ini dibuka untuk remote maintenance sementara.\r\n` +
            `Harap segera hapus file secret-flag.txt sebelum audit ISO 27001!\r\n\r\n` +
            `megacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'cat config.json') {
        socket.write(
          `{\r\n  "environment": "production",\r\n  "host": "megacorp-prod-host",\r\n  "version": "0.9.4"\r\n}\r\nmegacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'cat maintenance.log') {
        socket.write(
          `[LOG] System health check passed at 04:00 UTC\r\n` +
            `[LOG] Warning: Insecure port listener active on 0.0.0.0:9002\r\n\r\n` +
            `megacorp-sysadmin@target:~$ `,
        );
      } else if (line === 'exit' || line === 'quit') {
        socket.write(`Connection closed by foreign host.\r\n`);
        socket.end();
        return;
      } else {
        socket.write(
          `bash: ${line}: command not found. Type 'help' for available commands.\r\nmegacorp-sysadmin@target:~$ `,
        );
      }
    }
  });
});

systemServer.listen(SYSTEM_PORT, HOST, () => {
  console.log(`[System Lab] Ncat Interactive Shell listening on ${HOST}:${SYSTEM_PORT}`);
});
