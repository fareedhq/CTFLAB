/**
 * Mesin shell Linux virtual untuk AttackBox CyberLab.
 * Mendukung 50+ perintah Linux & utilitas CTF, filesystem mutable per sesi,
 * pipe (|), redirect (> dan >>), chaining (; dan &&), variabel ($VAR),
 * dan live curl/wget ke endpoint lab lokal (/api/ctf-lab/* & /challenges/*).
 */

export type FSNode =
  | { type: 'dir'; mode: string; owner: string; children: Record<string, FSNode> }
  | { type: 'file'; mode: string; owner: string; content: string; modified?: string };

export interface ShellState {
  user: string;
  hostname: string;
  home: string;
  cwd: string;
  prevCwd: string;
  fs: FSNode;
  env: Record<string, string>;
  history: string[];
  aliases: Record<string, string>;
}

const d = (
  children: Record<string, FSNode>,
  mode = 'drwxr-xr-x',
  owner = 'student'
): FSNode => ({ type: 'dir', mode, owner, children });

const f = (
  content: string,
  mode = '-rw-r--r--',
  owner = 'student'
): FSNode => ({ type: 'file', mode, owner, content, modified: 'Dec  3 09:00' });

function buildAppLog() {
  const lines: string[] = [];
  const levels = ['INFO', 'INFO', 'DEBUG', 'WARN', 'INFO'];
  const msgs = [
    'service started on port 8080',
    'user login success uid=1001',
    'cache refreshed (512 entries)',
    'slow query detected (1203ms)',
    'healthcheck ok',
    'session cleanup finished',
  ];
  for (let i = 0; i < 60; i++) {
    const h = String(8 + Math.floor(i / 10)).padStart(2, '0');
    const m = String((i * 7) % 60).padStart(2, '0');
    lines.push(
      `2026-12-03 ${h}:${m}:0${i % 10} [${levels[i % levels.length]}] ${msgs[i % msgs.length]}`
    );
    if (i === 37) {
      lines.push(
        `2026-12-03 ${h}:${m}:59 [DEBUG] backup token leaked: CYBERLAB{gr3p_1s_y0ur_fr13nd}`
      );
    }
  }
  return lines.join('\n');
}

export function createInitialShellState(machineId = 'linux-basic'): ShellState {
  const hostname = machineId === 'linux-basic' ? 'cyberlab-linux' : 'attackbox';
  const user = 'student';
  const home = '/home/student';

  const fs = d(
    {
      home: d(
        {
          student: d({
            'readme.txt': f(
              'Selamat datang di mesin latihan Linux CyberLab!\n\nKamu berhasil membaca file pertama dengan perintah cat.\nFlag: CYBERLAB{h3ll0_l1nux}'
            ),
            notes: d({
              'todo.txt': f(
                '- Belajar ls, cd, cat\n- Cari file tersembunyi (ls -a)\n- Pelajari grep dan pipe (|)'
              ),
              'ideas.txt': f(
                'Tips: file yang diawali titik (.) tidak tampil di ls biasa.\nCoba jalankan: ls -la'
              ),
            }),
            wordlists: d({
              'common.txt': f(
                'admin\nlogin\nbackup\nrobots.txt\nsecret\napi\npanel\nflag\nstudent\npnl2026'
              ),
            }),
            '.secret_flag': f('CYBERLAB{d0tf1l3s_4r3_h1dd3n}', '-rw-------'),
            '.bashrc': f(
              '# ~/.bashrc\nalias ll="ls -la"\nalias la="ls -a"\nexport PS1="\\u@\\h:\\w$ "'
            ),
            '.bash_history': f('whoami\npwd\nls -la\ncat readme.txt'),
          }),
        },
        'drwxr-xr-x',
        'root'
      ),
      var: d(
        {
          log: d(
            {
              'app.log': f(buildAppLog(), '-rw-r--r--', 'root'),
              'auth.log': f(
                'Dec  3 08:01:12 cyberlab-linux sshd[412]: Accepted password for student from 10.10.11.1 port 51204 ssh2\nDec  3 08:14:02 cyberlab-linux sudo: student : user NOT in sudoers ; TTY=pts/0 ; COMMAND=/bin/cat /etc/shadow',
                '-rw-r--r--',
                'root'
              ),
              'access.log': f(
                '192.168.10.5 - - [03/Dec/2026:08:11:02 +0700] "GET / HTTP/1.1" 200 4120 "-" "Mozilla/5.0"\n192.168.10.12 - - [03/Dec/2026:08:12:41 +0700] "POST /login HTTP/1.1" 401 312 "-" "Mozilla/5.0"\n10.0.99.44 - - [03/Dec/2026:08:14:09 +0700] "GET /admin/backup?token=Q1lCRVJMQUJ7bDBnXzRuNGx5czFzX2YwcjNuczFjcyF9 HTTP/1.1" 200 9482 "-" "curl/8.4.0"',
                '-rw-r--r--',
                'root'
              ),
            },
            'drwxr-xr-x',
            'root'
          ),
        },
        'drwxr-xr-x',
        'root'
      ),
      opt: d(
        {
          scripts: d(
            {
              'cleanup.sh': f(
                '#!/bin/sh\n# Script backup rutin - PERINGATAN: permission 777 berbahaya (world-writable)!\n# Audit Token: CYBERLAB{pr1v3sc_cr0n_p3rm1ss10n}\nrm -rf /tmp/cache/*',
                '-rwxrwxrwx',
                'root'
              ),
            },
            'drwxr-xr-x',
            'root'
          ),
        },
        'drwxr-xr-x',
        'root'
      ),
      etc: d(
        {
          hostname: f(hostname, '-rw-r--r--', 'root'),
          hosts: f(
            '127.0.0.1\tlocalhost\n10.10.11.98\tcyberlab-linux target.local\n::1\t\tlocalhost ip6-localhost',
            '-rw-r--r--',
            'root'
          ),
          passwd: f(
            'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nstudent:x:1001:1001:Student:/home/student:/bin/bash',
            '-rw-r--r--',
            'root'
          ),
          shadow: f('__PERMISSION_DENIED__', '-rw-r-----', 'root'),
          crontab: f(
            'SHELL=/bin/sh\nPATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin\n*/5 * * * * root /opt/scripts/cleanup.sh',
            '-rw-r--r--',
            'root'
          ),
          'os-release': f(
            'NAME="Ubuntu"\nVERSION="24.04 LTS (CyberLab AttackBox)"\nID=ubuntu\nPRETTY_NAME="CyberLab AttackBox Linux 24.04"',
            '-rw-r--r--',
            'root'
          ),
        },
        'drwxr-xr-x',
        'root'
      ),
      root: d({}, 'drwx------', 'root'),
      tmp: d({}, 'drwxrwxrwt', 'root'),
      usr: d({ bin: d({}, 'drwxr-xr-x', 'root') }, 'drwxr-xr-x', 'root'),
    },
    'drwxr-xr-x',
    'root'
  );

  return {
    user,
    hostname,
    home,
    cwd: home,
    prevCwd: home,
    fs,
    env: {
      USER: user,
      HOME: home,
      PWD: home,
      HOSTNAME: hostname,
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
      LANG: 'id_ID.UTF-8',
    },
    history: [],
    aliases: {
      ll: 'ls -la',
      la: 'ls -a',
      dir: 'ls',
      cls: 'clear',
    },
  };
}

export function resolvePath(cwd: string, target: string, home: string): string {
  let p = target.replace(/^~(?=\/|$)/, home);
  if (!p.startsWith('/')) p = `${cwd}/${p}`;
  const parts: string[] = [];
  for (const seg of p.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return `/${parts.join('/')}`;
}

export function getNode(root: FSNode, path: string): FSNode | null {
  let node: FSNode = root;
  for (const seg of path.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !node.children[seg]) return null;
    node = node.children[seg];
  }
  return node;
}

function getParentAndName(
  root: FSNode,
  fullPath: string
): { parent: FSNode; name: string } | null {
  const parts = fullPath.split('/').filter(Boolean);
  const name = parts.pop();
  if (!name) return null;
  const parentPath = `/${parts.join('/')}`;
  const parent = getNode(root, parentPath);
  if (!parent || parent.type !== 'dir') return null;
  return { parent, name };
}

function cloneNode(node: FSNode): FSNode {
  if (node.type === 'file') return { ...node };
  const children: Record<string, FSNode> = {};
  for (const [k, v] of Object.entries(node.children)) {
    children[k] = cloneNode(v);
  }
  return { ...node, children };
}

function modeFromOctal(oct: string, isDir: boolean): string | null {
  if (!/^[0-7]{3}$/.test(oct)) return null;
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  return (
    (isDir ? 'd' : '-') +
    map[Number(oct[0])] +
    map[Number(oct[1])] +
    map[Number(oct[2])]
  );
}

// Tokenizer dengan dukungan kutip tunggal/ganda
function tokenize(cmd: string): string[] {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < cmd.length; i++) {
    const ch = cmd[i];
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === '\\' && quote === '"' && i + 1 < cmd.length)
        cur += cmd[++i];
      else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (cur) {
        tokens.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

function splitUnquoted(input: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (input.slice(i, i + sep.length) === sep) {
      out.push(cur.trim());
      cur = '';
      i += sep.length - 1;
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function expandVars(text: string, state: ShellState): string {
  return text.replace(/\$(\w+)|\$\{(\w+)\}/g, (_, a, b) => {
    const key = a || b;
    if (key === 'PWD') return state.cwd;
    return state.env[key] ?? '';
  });
}

function rotN(str: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return str.replace(/[A-Za-z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + s) % 26) + base);
  });
}

async function digestHex(algo: 'SHA-256' | 'SHA-1', text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// MD5 ringan (pure JS) untuk md5sum
function md5(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const padLen = ((56 - ((bytes.length + 1) % 64)) + 64) % 64;
  const buf = new Uint8Array(bytes.length + 1 + padLen + 8);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(buf.length - 8, bitLen >>> 0, true);
  view.setUint32(buf.length - 4, Math.floor(bitLen / 0x100000000), true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
    9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
    16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10,
    15, 21,
  ];
  const K = Array.from({ length: 64 }, (_, i) =>
    Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0
  );

  for (let off = 0; off < buf.length; off += 64) {
    const M = Array.from({ length: 16 }, (_, j) =>
      view.getUint32(off + j * 4, true)
    );
    let A = a0,
      B = b0,
      C = c0,
      D = d0;
    for (let i = 0; i < 64; i++) {
      let F = 0,
        g = 0;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }
      const temp = D;
      D = C;
      C = B;
      const sum = (A + F + K[i] + M[g]) >>> 0;
      B = (B + ((sum << s[i]) | (sum >>> (32 - s[i])))) >>> 0;
      A = temp;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  return [a0, b0, c0, d0]
    .map((n) =>
      [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >> 24) & 0xff]
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
    )
    .join('');
}

export const ALL_COMMANDS = [
  'help', 'man', 'clear', 'cls', 'reset', 'history', 'alias', 'exit',
  'pwd', 'cd', 'ls', 'll', 'la', 'dir', 'tree', 'mkdir', 'rmdir',
  'cat', 'tac', 'nl', 'head', 'tail', 'touch', 'cp', 'mv', 'rm', 'chmod', 'stat', 'file', 'wc', 'du', 'strings', 'xxd', 'hexdump', 'tee',
  'echo', 'printf', 'grep', 'find', 'sort', 'uniq', 'cut', 'tr', 'rev', 'sed', 'awk', 'diff', 'seq',
  'whoami', 'id', 'groups', 'who', 'w', 'users', 'hostname', 'uname', 'uptime', 'date', 'cal', 'df', 'free', 'ps', 'top', 'env', 'printenv', 'export', 'which', 'type', 'neofetch', 'sudo', 'su',
  'ip', 'ifconfig', 'ping', 'nmap', 'netstat', 'ss', 'dig', 'nslookup', 'host', 'whois', 'curl', 'wget', 'nc', 'ssh',
  'base64', 'hex', 'unhex', 'bin2ascii', 'ascii2bin', 'rot13', 'caesar', 'sha256', 'sha256sum', 'sha1sum', 'md5sum', 'calc', 'expr', 'cowsay',
];

const HELP_TEXT = `Daftar perintah CyberLab AttackBox (mendukung pipe |, redirect > / >>, dan &&):

[Navigasi & File]
  ls, ll, la, dir, cd, pwd, tree, mkdir, rmdir
  cat, tac, nl, head, tail, touch, cp, mv, rm, chmod, stat, file, wc, du, strings, xxd, tee

[Pencarian & Olah Teks]
  grep [-i -n -v -c], find [-name -type], sort [-r -u], uniq [-c]
  cut [-d -f], tr, rev, sed, awk, diff, echo [-n], seq, calc, expr

[Sistem & Info]
  whoami, id, groups, who, hostname, uname [-a], uptime, date, cal
  df, free, ps, top, env, printenv, export, which, alias, history, neofetch, clear, man <cmd>

[Jaringan & Recon]
  ip [a|r], ifconfig, ping <host>, nmap <host>, netstat, ss
  dig / nslookup / host <domain>, curl [-I -b] </api/ctf-lab/...>, wget </challenges/...>

[CTF, Encoding & Hash]
  base64 [-d] <teks>, hex / unhex <teks>, bin2ascii / ascii2bin <teks>
  rot13 <teks>, caesar <shift> <teks>, sha256sum, sha1sum, md5sum, cowsay <teks>`;

const MAN_PAGES: Record<string, string> = {
  ls: 'ls [-a] [-l] [dir] — menampilkan isi direktori. -a untuk dotfile tersembunyi, -l format detail.',
  grep: 'grep [-i] [-n] [-v] [-c] <pola> [file] — mencari baris yang cocok (mendukung pipe).',
  find: 'find [dir] [-name pola] [-type f|d] — mencari file atau direktori secara rekursif.',
  curl: 'curl [-I] [-b "k=v"] </api/ctf-lab/...> — mengambil respons HTTP/header dari lab lokal.',
  wget: 'wget </challenges/file atau /api/ctf-lab/...> — mengunduh berkas lab ke direktori saat ini.',
  base64: 'base64 [-d] [teks] — encode atau decode Base64 (bisa lewat pipe: echo aGFja2Vy | base64 -d).',
  nmap: 'nmap <target> — simulasi pemindaian port TCP pada host target.',
  chmod: 'chmod <755|700|644> <file> — mengubah permission file/direktori.',
  strings: 'strings <file> — mengekstrak teks yang dapat dibaca dari file.',
  xxd: 'xxd <file> — menampilkan hexdump isi file.',
};

interface CmdResult {
  stdout: string;
  stderr: string;
  clear?: boolean;
  exit?: boolean;
  ok: boolean;
}

async function execSingle(
  rawSegment: string,
  stdin: string | null,
  state: ShellState
): Promise<CmdResult> {
  // Tangani redirect > atau >> di akhir segmen
  let redirectFile: string | null = null;
  let appendMode = false;
  let segment = rawSegment;

  const appendMatch = /\s+>>\s+(\S+)\s*$/.exec(segment);
  const writeMatch = !appendMatch ? /\s+>\s+(\S+)\s*$/.exec(segment) : null;
  if (appendMatch) {
    redirectFile = appendMatch[1];
    appendMode = true;
    segment = segment.slice(0, appendMatch.index).trim();
  } else if (writeMatch) {
    redirectFile = writeMatch[1];
    segment = segment.slice(0, writeMatch.index).trim();
  }

  let tokens = tokenize(expandVars(segment, state));
  if (tokens.length === 0) return { stdout: '', stderr: '', ok: true };

  // Ekspansi alias sederhana
  const aliasVal = state.aliases[tokens[0]];
  if (aliasVal) {
    tokens = [...tokenize(aliasVal), ...tokens.slice(1)];
  }

  const [cmd, ...args] = tokens;
  const flags = args.filter((a) => a.startsWith('-') && a !== '-');
  const params = args.filter((a) => !a.startsWith('-') || a === '-');
  const hasFlag = (ch: string) =>
    flags.some((fl) => fl === `--${ch}` || (!fl.startsWith('--') && fl.includes(ch)));

  const ok = (stdout = ''): CmdResult => ({ stdout, stderr: '', ok: true });
  const err = (stderr: string): CmdResult => ({ stdout: '', stderr, ok: false });

  const readFileText = (target?: string): { text?: string; error?: string } => {
    if (!target || target === '-') {
      if (stdin !== null) return { text: stdin };
      return { error: `${cmd}: masukkan nama file atau gunakan pipe (|)` };
    }
    const p = resolvePath(state.cwd, target, state.home);
    const node = getNode(state.fs, p);
    if (!node) return { error: `${cmd}: ${target}: No such file or directory` };
    if (node.type === 'dir') return { error: `${cmd}: ${target}: Is a directory` };
    if (node.content === '__PERMISSION_DENIED__') {
      return { error: `${cmd}: ${target}: Permission denied` };
    }
    return { text: node.content };
  };

  let res: CmdResult;

  switch (cmd) {
    case 'help':
      res = ok(HELP_TEXT);
      break;
    case 'man': {
      const topic = params[0];
      if (!topic) res = err('What manual page do you want? Contoh: man grep');
      else if (MAN_PAGES[topic]) res = ok(MAN_PAGES[topic]);
      else if (ALL_COMMANDS.includes(topic))
        res = ok(`${topic}(1) — perintah tersedia di CyberLab AttackBox. Ketik 'help' untuk ringkasan.`);
      else res = err(`No manual entry for ${topic}`);
      break;
    }
    case 'clear':
    case 'reset':
      return { stdout: '', stderr: '', clear: true, ok: true };
    case 'exit':
      return { stdout: 'logout', stderr: '', exit: true, ok: true };
    case 'whoami':
      res = ok(state.user);
      break;
    case 'id':
      res = ok(
        `uid=1001(${state.user}) gid=1001(${state.user}) groups=1001(${state.user}),27(cyberlab)`
      );
      break;
    case 'groups':
      res = ok(`${state.user} cyberlab`);
      break;
    case 'users':
      res = ok(state.user);
      break;
    case 'who':
    case 'w':
      res = ok(
        `${state.user}   pts/0        2026-12-03 08:01 (10.10.11.1)  bash`
      );
      break;
    case 'hostname':
      res = ok(state.hostname);
      break;
    case 'uname':
      res = ok(
        hasFlag('a')
          ? `Linux ${state.hostname} 6.8.0-cyberlab #1 SMP x86_64 GNU/Linux`
          : hasFlag('r')
            ? '6.8.0-cyberlab'
            : hasFlag('m')
              ? 'x86_64'
              : 'Linux'
      );
      break;
    case 'uptime':
      res = ok(
        ` ${new Date().toTimeString().slice(0, 8)} up 2:14,  1 user,  load average: 0.08, 0.05, 0.01`
      );
      break;
    case 'date':
      res = ok(new Date().toString());
      break;
    case 'cal': {
      const now = new Date();
      const month = now.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
      const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
      const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      let grid = `     ${month}\nMi Se Se Ra Ka Ju Sa\n`;
      grid += '   '.repeat(first);
      for (let day = 1; day <= days; day++) {
        grid += String(day).padStart(2, ' ') + ((first + day) % 7 === 0 ? '\n' : ' ');
      }
      res = ok(grid.trimEnd());
      break;
    }
    case 'pwd':
      res = ok(state.cwd);
      break;
    case 'cd': {
      let target = params[0] ?? '~';
      if (target === '-') target = state.prevCwd;
      const p = resolvePath(state.cwd, target, state.home);
      const node = getNode(state.fs, p);
      if (!node) res = err(`cd: ${target}: No such file or directory`);
      else if (node.type !== 'dir') res = err(`cd: ${target}: Not a directory`);
      else if (p === '/root') res = err('cd: /root: Permission denied');
      else {
        state.prevCwd = state.cwd;
        state.cwd = p;
        state.env.PWD = p;
        res = ok('');
      }
      break;
    }
    case 'ls': {
      const showAll = hasFlag('a');
      const long = hasFlag('l');
      const p = resolvePath(state.cwd, params[0] ?? '.', state.home);
      const node = getNode(state.fs, p);
      if (!node) {
        res = err(`ls: cannot access '${params[0]}': No such file or directory`);
      } else if (p === '/root') {
        res = err(`ls: cannot open directory '/root': Permission denied`);
      } else if (node.type === 'file') {
        res = ok(
          long
            ? `${node.mode} 1 ${node.owner} ${node.owner} ${String(node.content.length).padStart(5)} ${node.modified ?? 'Dec  3 09:00'} ${params[0]}`
            : params[0]
        );
      } else {
        let names = Object.keys(node.children).sort();
        if (!showAll) names = names.filter((n) => !n.startsWith('.'));
        if (showAll) names = ['.', '..', ...names];
        if (long) {
          const rows = names.map((n) => {
            const child = node.children[n];
            const mode = child ? child.mode : 'drwxr-xr-x';
            const owner = child ? child.owner : state.user;
            const size =
              child && child.type === 'file' ? child.content.length : 4096;
            const mod =
              child && child.type === 'file'
                ? (child.modified ?? 'Dec  3 09:00')
                : 'Dec  3 09:00';
            return `${mode} 1 ${owner.padEnd(7)} ${owner.padEnd(7)} ${String(size).padStart(5)} ${mod} ${n}`;
          });
          res = ok(`total ${rows.length * 4}\n${rows.join('\n')}`);
        } else {
          res = ok(
            names
              .map((n) => (node.children[n]?.type === 'dir' ? `${n}/` : n))
              .join('   ')
          );
        }
      }
      break;
    }
    case 'tree': {
      const start = params[0] ?? '.';
      const base = resolvePath(state.cwd, start, state.home);
      const root = getNode(state.fs, base);
      if (!root) {
        res = err(`tree: '${start}': No such file or directory`);
        break;
      }
      const lines = [start];
      let dirs = 0,
        files = 0;
      const walk = (node: FSNode, prefix: string) => {
        if (node.type !== 'dir') return;
        const keys = Object.keys(node.children)
          .filter((k) => hasFlag('a') || !k.startsWith('.'))
          .sort();
        keys.forEach((k, idx) => {
          const last = idx === keys.length - 1;
          const child = node.children[k];
          lines.push(
            `${prefix}${last ? '└── ' : '├── '}${child.type === 'dir' ? `${k}/` : k}`
          );
          if (child.type === 'dir') {
            dirs++;
            walk(child, `${prefix}${last ? '    ' : '│   '}`);
          } else {
            files++;
          }
        });
      };
      walk(root, '');
      lines.push(`\n${dirs} directories, ${files} files`);
      res = ok(lines.join('\n'));
      break;
    }
    case 'mkdir': {
      if (!params.length) {
        res = err('mkdir: missing operand');
        break;
      }
      const errors: string[] = [];
      for (const target of params) {
        const full = resolvePath(state.cwd, target, state.home);
        if (hasFlag('p')) {
          let cur = state.fs;
          for (const seg of full.split('/').filter(Boolean)) {
            if (cur.type !== 'dir') break;
            if (!cur.children[seg]) cur.children[seg] = d({}, 'drwxr-xr-x', state.user);
            cur = cur.children[seg];
          }
        } else {
          const pn = getParentAndName(state.fs, full);
          if (!pn || pn.parent.type !== 'dir')
            errors.push(`mkdir: cannot create directory '${target}': No such file or directory`);
          else if (pn.parent.children[pn.name])
            errors.push(`mkdir: cannot create directory '${target}': File exists`);
          else pn.parent.children[pn.name] = d({}, 'drwxr-xr-x', state.user);
        }
      }
      res = errors.length ? err(errors.join('\n')) : ok('');
      break;
    }
    case 'rmdir': {
      if (!params.length) {
        res = err('rmdir: missing operand');
        break;
      }
      const errors: string[] = [];
      for (const target of params) {
        const full = resolvePath(state.cwd, target, state.home);
        const pn = getParentAndName(state.fs, full);
        const node = pn && pn.parent.type === 'dir' ? pn.parent.children[pn.name] : null;
        if (!node) errors.push(`rmdir: failed to remove '${target}': No such file or directory`);
        else if (node.type !== 'dir') errors.push(`rmdir: failed to remove '${target}': Not a directory`);
        else if (Object.keys(node.children).length > 0)
          errors.push(`rmdir: failed to remove '${target}': Directory not empty`);
        else if (pn && pn.parent.type === 'dir') delete pn.parent.children[pn.name];
      }
      res = errors.length ? err(errors.join('\n')) : ok('');
      break;
    }
    case 'touch': {
      if (!params.length) {
        res = err('touch: missing file operand');
        break;
      }
      const errors: string[] = [];
      for (const target of params) {
        const full = resolvePath(state.cwd, target, state.home);
        const pn = getParentAndName(state.fs, full);
        if (!pn || pn.parent.type !== 'dir') {
          errors.push(`touch: cannot touch '${target}': No such file or directory`);
        } else if (!pn.parent.children[pn.name]) {
          pn.parent.children[pn.name] = f('', '-rw-r--r--', state.user);
        }
      }
      res = errors.length ? err(errors.join('\n')) : ok('');
      break;
    }
    case 'cp': {
      if (params.length < 2) {
        res = err('Penggunaan: cp [-r] <sumber> <tujuan>');
        break;
      }
      const srcPath = resolvePath(state.cwd, params[0], state.home);
      const dstPath = resolvePath(state.cwd, params[1], state.home);
      const srcNode = getNode(state.fs, srcPath);
      if (!srcNode) {
        res = err(`cp: cannot stat '${params[0]}': No such file or directory`);
        break;
      }
      if (srcNode.type === 'dir' && !hasFlag('r')) {
        res = err(`cp: -r not specified; omitting directory '${params[0]}'`);
        break;
      }
      const existingDst = getNode(state.fs, dstPath);
      if (existingDst && existingDst.type === 'dir') {
        const baseName = srcPath.split('/').pop() ?? 'copy';
        existingDst.children[baseName] = cloneNode(srcNode);
        res = ok('');
      } else {
        const pn = getParentAndName(state.fs, dstPath);
        if (!pn || pn.parent.type !== 'dir') {
          res = err(`cp: cannot create '${params[1]}': No such file or directory`);
        } else {
          pn.parent.children[pn.name] = cloneNode(srcNode);
          res = ok('');
        }
      }
      break;
    }
    case 'mv': {
      if (params.length < 2) {
        res = err('Penggunaan: mv <sumber> <tujuan>');
        break;
      }
      const srcPath = resolvePath(state.cwd, params[0], state.home);
      const dstPath = resolvePath(state.cwd, params[1], state.home);
      const srcPN = getParentAndName(state.fs, srcPath);
      const srcNode =
        srcPN && srcPN.parent.type === 'dir'
          ? srcPN.parent.children[srcPN.name]
          : null;
      if (!srcNode || !srcPN || srcPN.parent.type !== 'dir') {
        res = err(`mv: cannot stat '${params[0]}': No such file or directory`);
        break;
      }
      const existingDst = getNode(state.fs, dstPath);
      if (existingDst && existingDst.type === 'dir') {
        existingDst.children[srcPN.name] = srcNode;
        delete srcPN.parent.children[srcPN.name];
        res = ok('');
      } else {
        const dstPN = getParentAndName(state.fs, dstPath);
        if (!dstPN || dstPN.parent.type !== 'dir') {
          res = err(`mv: cannot move to '${params[1]}': No such file or directory`);
        } else {
          dstPN.parent.children[dstPN.name] = srcNode;
          delete srcPN.parent.children[srcPN.name];
          res = ok('');
        }
      }
      break;
    }
    case 'rm': {
      if (!params.length) {
        res = err('rm: missing operand');
        break;
      }
      const recursive = hasFlag('r') || hasFlag('R');
      const force = hasFlag('f');
      const errors: string[] = [];
      for (const target of params) {
        const full = resolvePath(state.cwd, target, state.home);
        if (full === '/' || full === state.home) {
          errors.push(`rm: refusing to remove '${target}'`);
          continue;
        }
        const pn = getParentAndName(state.fs, full);
        const node =
          pn && pn.parent.type === 'dir' ? pn.parent.children[pn.name] : null;
        if (!node) {
          if (!force)
            errors.push(`rm: cannot remove '${target}': No such file or directory`);
        } else if (node.type === 'dir' && !recursive) {
          errors.push(`rm: cannot remove '${target}': Is a directory (pakai rm -r)`);
        } else if (pn && pn.parent.type === 'dir') {
          delete pn.parent.children[pn.name];
        }
      }
      res = errors.length ? err(errors.join('\n')) : ok('');
      break;
    }
    case 'chmod': {
      if (params.length < 2) {
        res = err('Penggunaan: chmod <755|644|+x> <file>');
        break;
      }
      const [spec, target] = params;
      const node = getNode(state.fs, resolvePath(state.cwd, target, state.home));
      if (!node) {
        res = err(`chmod: cannot access '${target}': No such file or directory`);
      } else if (spec === '+x') {
        node.mode = node.mode.slice(0, 3) + 'x' + node.mode.slice(4, 6) + 'x' + node.mode.slice(7, 9) + 'x';
        res = ok('');
      } else {
        const converted = modeFromOctal(spec, node.type === 'dir');
        if (!converted) res = err(`chmod: invalid mode: '${spec}'`);
        else {
          node.mode = converted;
          res = ok('');
        }
      }
      break;
    }
    case 'cat': {
      if (!params.length) {
        res = stdin !== null ? ok(stdin) : err('cat: masukkan nama file');
        break;
      }
      const chunks: string[] = [];
      for (const t of params) {
        const r = readFileText(t);
        if (r.error) {
          res = err(r.error);
          break;
        }
        chunks.push(r.text ?? '');
      }
      res ??= ok(chunks.join('\n'));
      break;
    }
    case 'tac': {
      const r = readFileText(params[0]);
      res = r.error ? err(r.error) : ok((r.text ?? '').split('\n').reverse().join('\n'));
      break;
    }
    case 'nl': {
      const r = readFileText(params[0]);
      res = r.error
        ? err(r.error)
        : ok(
            (r.text ?? '')
              .split('\n')
              .map((l, i) => `${String(i + 1).padStart(6)}  ${l}`)
              .join('\n')
          );
      break;
    }
    case 'head':
    case 'tail': {
      let n = 10;
      let fileArg: string | undefined;
      for (let i = 0; i < args.length; i++) {
        if (args[i] === '-n' && args[i + 1]) {
          n = Math.max(1, parseInt(args[++i], 10) || 10);
        } else if (/^-\d+$/.test(args[i])) {
          n = Math.max(1, parseInt(args[i].slice(1), 10) || 10);
        } else if (!args[i].startsWith('-')) {
          fileArg = args[i];
        }
      }
      const r = readFileText(fileArg);
      if (r.error) {
        res = err(r.error);
      } else {
        const ls = (r.text ?? '').split('\n');
        res = ok((cmd === 'head' ? ls.slice(0, n) : ls.slice(-n)).join('\n'));
      }
      break;
    }
    case 'wc': {
      const r = readFileText(params[0]);
      if (r.error) {
        res = err(r.error);
      } else {
        const text = r.text ?? '';
        const linesCount = text === '' ? 0 : text.split('\n').length;
        const wordsCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const bytesCount = text.length;
        if (hasFlag('l')) res = ok(`${linesCount}`);
        else if (hasFlag('w')) res = ok(`${wordsCount}`);
        else if (hasFlag('c')) res = ok(`${bytesCount}`);
        else
          res = ok(
            ` ${linesCount}  ${wordsCount} ${bytesCount}${params[0] ? ` ${params[0]}` : ''}`
          );
      }
      break;
    }
    case 'stat': {
      if (!params[0]) {
        res = err('stat: missing operand');
        break;
      }
      const p = resolvePath(state.cwd, params[0], state.home);
      const node = getNode(state.fs, p);
      if (!node) res = err(`stat: cannot stat '${params[0]}': No such file or directory`);
      else {
        const sz = node.type === 'file' ? node.content.length : 4096;
        res = ok(
          `  File: ${params[0]}\n  Size: ${sz}\tType: ${node.type === 'dir' ? 'directory' : 'regular file'}\nAccess: (${node.mode})  Owner: ${node.owner}`
        );
      }
      break;
    }
    case 'file': {
      if (!params[0]) {
        res = err('file: missing operand');
        break;
      }
      const node = getNode(state.fs, resolvePath(state.cwd, params[0], state.home));
      if (!node) res = err(`${params[0]}: cannot open (No such file or directory)`);
      else if (node.type === 'dir') res = ok(`${params[0]}: directory`);
      else if (params[0].endsWith('.sh')) res = ok(`${params[0]}: POSIX shell script, ASCII text executable`);
      else res = ok(`${params[0]}: ASCII text`);
      break;
    }
    case 'du': {
      const target = params[0] ?? '.';
      const node = getNode(state.fs, resolvePath(state.cwd, target, state.home));
      if (!node) res = err(`du: cannot access '${target}': No such file or directory`);
      else {
        const sizeOf = (n: FSNode): number =>
          n.type === 'file'
            ? n.content.length
            : Object.values(n.children).reduce((s, c) => s + sizeOf(c), 4096);
        const bytes = sizeOf(node);
        res = ok(`${Math.max(4, Math.ceil(bytes / 1024))}K\t${target}`);
      }
      break;
    }
    case 'strings': {
      const r = readFileText(params[0]);
      if (r.error) res = err(r.error);
      else {
        const found = (r.text ?? '').match(/[\x20-\x7e]{4,}/g) ?? [];
        res = ok(found.join('\n'));
      }
      break;
    }
    case 'xxd':
    case 'hexdump': {
      const r = readFileText(params[0]);
      if (r.error) res = err(r.error);
      else {
        const text = (r.text ?? '').slice(0, 256);
        const rows: string[] = [];
        for (let i = 0; i < text.length; i += 16) {
          const slice = text.slice(i, i + 16);
          const hex = Array.from(slice)
            .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
            .join(' ');
          const ascii = slice.replace(/[^\x20-\x7e]/g, '.');
          rows.push(
            `${i.toString(16).padStart(8, '0')}: ${hex.padEnd(47)}  ${ascii}`
          );
        }
        res = ok(rows.join('\n'));
      }
      break;
    }
    case 'tee': {
      const text = stdin ?? '';
      if (params[0]) {
        const full = resolvePath(state.cwd, params[0], state.home);
        const pn = getParentAndName(state.fs, full);
        if (pn && pn.parent.type === 'dir') {
          const prev =
            hasFlag('a') && pn.parent.children[pn.name]?.type === 'file'
              ? (pn.parent.children[pn.name] as { type: 'file'; content: string }).content + '\n'
              : '';
          pn.parent.children[pn.name] = f(prev + text, '-rw-r--r--', state.user);
        }
      }
      res = ok(text);
      break;
    }
    case 'echo':
    case 'printf': {
      const noNewline = hasFlag('n');
      const body = args.filter((a) => !(cmd === 'echo' && a === '-n')).join(' ');
      res = ok(noNewline ? body : body);
      break;
    }
    case 'grep': {
      const [pattern, target] = params;
      if (!pattern) {
        res = err('Penggunaan: grep [-i -n -v -c] <kata> [file]');
        break;
      }
      const r = readFileText(target);
      if (r.error) {
        res = err(r.error);
        break;
      }
      const ci = hasFlag('i');
      const invert = hasFlag('v');
      const showLine = hasFlag('n');
      const countOnly = hasFlag('c');
      const allLines = (r.text ?? '').split('\n');
      const matched: string[] = [];
      allLines.forEach((line, idx) => {
        const hit = ci
          ? line.toLowerCase().includes(pattern.toLowerCase())
          : line.includes(pattern);
        if (invert ? !hit : hit) {
          matched.push(showLine ? `${idx + 1}:${line}` : line);
        }
      });
      res = ok(countOnly ? String(matched.length) : matched.join('\n'));
      break;
    }
    case 'find': {
      const nameIdx = args.indexOf('-name');
      const namePattern = nameIdx >= 0 ? args[nameIdx + 1] : null;
      const typeIdx = args.indexOf('-type');
      const typeFilter = typeIdx >= 0 ? args[typeIdx + 1] : null;
      const start = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const base = resolvePath(state.cwd, start, state.home);
      const root = getNode(state.fs, base);
      if (!root) {
        res = err(`find: '${start}': No such file or directory`);
        break;
      }
      const results: string[] = [];
      const regex = namePattern
        ? new RegExp(
            `^${namePattern
              .replace(/[.+^${}()|[\]\\]/g, '\\$&')
              .replace(/\*/g, '.*')
              .replace(/\?/g, '.')}$`
          )
        : null;
      const walk = (node: FSNode, path: string, name: string) => {
        const typeOk =
          !typeFilter ||
          (typeFilter === 'f' && node.type === 'file') ||
          (typeFilter === 'd' && node.type === 'dir');
        if (typeOk && (!regex || regex.test(name))) results.push(path);
        if (node.type === 'dir') {
          for (const [n, child] of Object.entries(node.children)) {
            walk(child, `${path === '/' ? '' : path}/${n}`, n);
          }
        }
      };
      walk(root, start === '.' ? '.' : base, base.split('/').pop() ?? '');
      res = ok(results.join('\n'));
      break;
    }
    case 'sort': {
      const r = readFileText(params[0]);
      if (r.error) res = err(r.error);
      else {
        let ls = (r.text ?? '').split('\n').sort();
        if (hasFlag('r')) ls.reverse();
        if (hasFlag('u')) ls = Array.from(new Set(ls));
        res = ok(ls.join('\n'));
      }
      break;
    }
    case 'uniq': {
      const r = readFileText(params[0]);
      if (r.error) res = err(r.error);
      else {
        const ls = (r.text ?? '').split('\n');
        const out: string[] = [];
        for (let i = 0; i < ls.length; i++) {
          let count = 1;
          while (i + 1 < ls.length && ls[i + 1] === ls[i]) {
            count++;
            i++;
          }
          out.push(hasFlag('c') ? `${String(count).padStart(7)} ${ls[i]}` : ls[i]);
        }
        res = ok(out.join('\n'));
      }
      break;
    }
    case 'cut': {
      const dIdx = args.indexOf('-d');
      const fIdx = args.indexOf('-f');
      const delim = dIdx >= 0 ? (args[dIdx + 1] ?? '\t') : '\t';
      const fieldNum = fIdx >= 0 ? Math.max(1, parseInt(args[fIdx + 1] ?? '1', 10)) : 1;
      const fileArg = args.find(
        (a, idx) =>
          !a.startsWith('-') && idx !== dIdx + 1 && idx !== fIdx + 1
      );
      const r = readFileText(fileArg);
      if (r.error) res = err(r.error);
      else {
        res = ok(
          (r.text ?? '')
            .split('\n')
            .map((l) => l.split(delim)[fieldNum - 1] ?? '')
            .join('\n')
        );
      }
      break;
    }
    case 'tr': {
      const [from, to] = params;
      if (!from || !to) {
        res = err('Penggunaan: echo halo | tr a-z A-Z');
        break;
      }
      const src = stdin ?? '';
      if (from === 'a-z' && to === 'A-Z') res = ok(src.toUpperCase());
      else if (from === 'A-Z' && to === 'a-z') res = ok(src.toLowerCase());
      else res = ok(src.split(from).join(to));
      break;
    }
    case 'rev': {
      const r = readFileText(params[0]);
      res = r.error
        ? err(r.error)
        : ok(
            (r.text ?? '')
              .split('\n')
              .map((l) => l.split('').reverse().join(''))
              .join('\n')
          );
      break;
    }
    case 'sed': {
      const expr = params[0] ?? '';
      const m = /^s\/([^/]*)\/([^/]*)\/(g?)$/.exec(expr);
      if (!m) {
        res = err("Penggunaan: sed 's/lama/baru/g' [file]");
        break;
      }
      const r = readFileText(params[1]);
      if (r.error) res = err(r.error);
      else {
        const re = new RegExp(m[1], m[3]);
        res = ok(
          (r.text ?? '')
            .split('\n')
            .map((l) => l.replace(re, m[2]))
            .join('\n')
        );
      }
      break;
    }
    case 'awk': {
      const prog = params[0] ?? '';
      const m = /\$(\d+)/.exec(prog);
      if (!m) {
        res = err("Penggunaan: awk '{print $1}' [file]");
        break;
      }
      const col = Number(m[1]);
      const r = readFileText(params[1]);
      if (r.error) res = err(r.error);
      else {
        res = ok(
          (r.text ?? '')
            .split('\n')
            .map((l) => (col === 0 ? l : (l.trim().split(/\s+/)[col - 1] ?? '')))
            .join('\n')
        );
      }
      break;
    }
    case 'diff': {
      if (params.length < 2) {
        res = err('Penggunaan: diff <file1> <file2>');
        break;
      }
      const a = readFileText(params[0]);
      const b = readFileText(params[1]);
      if (a.error || b.error) res = err(a.error || b.error || '');
      else if (a.text === b.text) res = ok('');
      else {
        const la = (a.text ?? '').split('\n');
        const lb = (b.text ?? '').split('\n');
        const max = Math.max(la.length, lb.length);
        const diffs: string[] = [];
        for (let i = 0; i < max; i++) {
          if (la[i] !== lb[i]) {
            if (la[i] !== undefined) diffs.push(`< ${la[i]}`);
            if (lb[i] !== undefined) diffs.push(`> ${lb[i]}`);
          }
        }
        res = ok(diffs.join('\n'));
      }
      break;
    }
    case 'seq': {
      const start = params.length >= 2 ? Number(params[0]) : 1;
      const end = Number(params.length >= 2 ? params[1] : params[0]);
      if (Number.isNaN(start) || Number.isNaN(end) || end - start > 100) {
        res = err('Penggunaan: seq [awal] <akhir> (maks 100 angka)');
      } else {
        const arr: number[] = [];
        for (let i = start; i <= end; i++) arr.push(i);
        res = ok(arr.join('\n'));
      }
      break;
    }
    case 'df':
      res = ok(
        'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G  4.2G   15G  22% /\ntmpfs           1.0G  1.2M  1.0G   1% /tmp'
      );
      break;
    case 'free':
      res = ok(
        '               total        used        free      shared  buff/cache   available\nMem:           2.0Gi       512Mi       1.1Gi        12Mi       412Mi       1.4Gi\nSwap:             0B          0B          0B'
      );
      break;
    case 'ps':
    case 'top':
      res = ok(
        '  PID TTY          TIME CMD\n    1 ?        00:00:01 systemd\n  214 ?        00:00:00 sshd\n  412 pts/0    00:00:00 bash\n  889 pts/0    00:00:00 ps'
      );
      break;
    case 'env':
    case 'printenv':
      res = ok(
        Object.entries(state.env)
          .map(([k, v]) => `${k}=${v}`)
          .join('\n')
      );
      break;
    case 'export': {
      const pair = params[0];
      if (!pair || !pair.includes('=')) {
        res = ok(
          Object.entries(state.env)
            .map(([k, v]) => `declare -x ${k}="${v}"`)
            .join('\n')
        );
      } else {
        const idx = pair.indexOf('=');
        state.env[pair.slice(0, idx)] = pair.slice(idx + 1);
        res = ok('');
      }
      break;
    }
    case 'alias': {
      const pair = params[0];
      if (!pair || !pair.includes('=')) {
        res = ok(
          Object.entries(state.aliases)
            .map(([k, v]) => `alias ${k}='${v}'`)
            .join('\n')
        );
      } else {
        const idx = pair.indexOf('=');
        state.aliases[pair.slice(0, idx)] = pair.slice(idx + 1);
        res = ok('');
      }
      break;
    }
    case 'which':
    case 'type': {
      const target = params[0];
      if (!target) res = err(`${cmd}: missing operand`);
      else if (state.aliases[target]) res = ok(`${target} is aliased to '${state.aliases[target]}'`);
      else if (ALL_COMMANDS.includes(target)) res = ok(`/usr/bin/${target}`);
      else res = err(`${target} not found`);
      break;
    }
    case 'history':
      res = ok(state.history.map((h, i) => `  ${i + 1}  ${h}`).join('\n'));
      break;
    case 'neofetch':
      res = ok(
        `   _____      __          __    __   \n  / ___/_  __/ /_  ___  _/ /   / /_  \n / /__/ / / / __ \\/ _ \\/ / /  / __ \\ \n \\___/\\_, /_.___/\\___/_/_/___/_.___/ \n     /___/                           \n\n${state.user}@${state.hostname}\n-------------------------\nOS:      CyberLab AttackBox 24.04\nKernel:  6.8.0-cyberlab x86_64\nShell:   bash 5.2 (virtual)\nIP:      10.10.11.98\nMemory:  512MiB / 2048MiB`
      );
      break;
    case 'ip': {
      const sub = params[0] ?? 'a';
      if (sub.startsWith('r')) {
        res = ok('default via 10.10.11.1 dev eth0\n10.10.11.0/24 dev eth0 proto kernel scope link src 10.10.11.98');
      } else {
        res = ok(
          '1: lo: <LOOPBACK,UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 10.10.11.98/24 brd 10.10.11.255 scope global eth0'
        );
      }
      break;
    }
    case 'ifconfig':
      res = ok(
        'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\n        inet 10.10.11.98  netmask 255.255.255.0  broadcast 10.10.11.255\n\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\n        inet 127.0.0.1  netmask 255.0.0.0'
      );
      break;
    case 'netstat':
    case 'ss':
      res = ok(
        'Proto Local Address           Foreign Address         State\ntcp   0.0.0.0:22              0.0.0.0:*               LISTEN\ntcp   127.0.0.1:3000          0.0.0.0:*               LISTEN\ntcp   0.0.0.0:80              0.0.0.0:*               LISTEN'
      );
      break;
    case 'ping': {
      const host = params[0];
      if (!host) {
        res = err('Penggunaan: ping <host>');
        break;
      }
      const ip = host === 'localhost' ? '127.0.0.1' : host === 'cyberlab-linux' ? '10.10.11.98' : host;
      res = ok(
        `PING ${host} (${ip}) 56(84) bytes of data.\n64 bytes from ${ip}: icmp_seq=1 ttl=64 time=0.41 ms\n64 bytes from ${ip}: icmp_seq=2 ttl=64 time=0.38 ms\n64 bytes from ${ip}: icmp_seq=3 ttl=64 time=0.44 ms\n\n--- ${host} ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss`
      );
      break;
    }
    case 'nmap': {
      const host = params[0];
      if (!host) {
        res = err('Penggunaan: nmap [-sV] <target>');
        break;
      }
      res = ok(
        `Starting Nmap 7.95 ( https://nmap.org )\nNmap scan report for ${host}\nHost is up (0.0024s latency).\nNot shown: 997 closed tcp ports\nPORT     STATE SERVICE VERSION\n22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu\n80/tcp   open  http    nginx 1.24.0\n3000/tcp open  http    CyberLab Next.js App\n\nNmap done: 1 IP address (1 host up) scanned in 0.42 seconds`
      );
      break;
    }
    case 'dig':
    case 'nslookup':
    case 'host': {
      const domain = params[0];
      if (!domain) {
        res = err(`Penggunaan: ${cmd} <domain>`);
        break;
      }
      const resolved = domain.includes('localhost') ? '127.0.0.1' : '10.10.11.98';
      res = ok(
        cmd === 'host'
          ? `${domain} has address ${resolved}`
          : `Server:\t\t127.0.0.53\nAddress:\t127.0.0.53#53\n\nName:\t${domain}\nAddress: ${resolved}`
      );
      break;
    }
    case 'whois':
      res = params[0]
        ? ok(`Domain Name: ${params[0].toUpperCase()}\nRegistrar: CyberLab Local Training Registry\nStatus: active (training environment)`)
        : err('Penggunaan: whois <domain>');
      break;
    case 'nc':
    case 'ssh':
      res = ok(`${cmd}: koneksi interaktif dinonaktifkan pada AttackBox browser. Gunakan curl / ls / cat untuk mengerjakan room.`);
      break;
    case 'curl': {
      const headOnly = hasFlag('I') || hasFlag('head');
      const bIdx = args.indexOf('-b');
      const cookieVal = bIdx >= 0 ? args[bIdx + 1] : null;
      const rawUrl = args
        .filter((a, idx) => !a.startsWith('-') && idx !== bIdx + 1)
        .pop();
      const cleaned = (rawUrl ?? '').replace(/^https?:\/\/[^/]+/, '');
      if (!cleaned.startsWith('/api/ctf-lab/') && !cleaned.startsWith('/challenges/')) {
        res = err(
          'curl mendukung endpoint lab lokal, contoh:\n  curl -I /api/ctf-lab/header\n  curl /api/ctf-lab/robots\n  curl /api/ctf-lab/idor?id=42'
        );
        break;
      }
      try {
        if (cookieVal && typeof document !== 'undefined') {
          document.cookie = `${cookieVal}; path=/api/ctf-lab/cookie`;
        }
        const resp = await fetch(cleaned, { credentials: 'include' });
        if (headOnly) {
          const hdrs = [`HTTP/1.1 ${resp.status}`];
          resp.headers.forEach((v, k) => hdrs.push(`${k}: ${v}`));
          res = ok(hdrs.join('\n'));
        } else {
          res = ok(await resp.text());
        }
      } catch {
        res = err('curl: gagal terhubung ke endpoint lab');
      }
      break;
    }
    case 'wget': {
      const rawUrl = params[0] ?? '';
      const cleaned = rawUrl.replace(/^https?:\/\/[^/]+/, '');
      if (!cleaned.startsWith('/challenges/') && !cleaned.startsWith('/api/ctf-lab/')) {
        res = err('Penggunaan: wget /challenges/server-access.log');
        break;
      }
      try {
        const resp = await fetch(cleaned);
        if (!resp.ok) {
          res = err(`wget: HTTP ${resp.status} saat mengunduh ${cleaned}`);
          break;
        }
        const text = await resp.text();
        const filename = cleaned.split('/').filter(Boolean).pop() ?? 'index.html';
        const full = resolvePath(state.cwd, filename, state.home);
        const pn = getParentAndName(state.fs, full);
        if (pn && pn.parent.type === 'dir') {
          pn.parent.children[pn.name] = f(text, '-rw-r--r--', state.user);
        }
        res = ok(`Saving to: '${filename}'\n'${filename}' saved [${text.length}/${text.length}]`);
      } catch {
        res = err('wget: gagal mengunduh berkas');
      }
      break;
    }
    case 'base64': {
      const decode = hasFlag('d') || hasFlag('decode');
      const target = (params.length ? params.join(' ') : (stdin ?? '')).trim();
      if (!target) {
        res = err('Penggunaan: base64 [-d] <teks> atau echo teks | base64 -d');
        break;
      }
      try {
        res = ok(decode ? atob(target) : btoa(target));
      } catch {
        res = err('base64: invalid input');
      }
      break;
    }
    case 'hex': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      if (!text) res = err('Penggunaan: hex <teks>');
      else
        res = ok(
          Array.from(text)
            .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
            .join('')
        );
      break;
    }
    case 'unhex': {
      const hex = (params.length ? params.join('') : (stdin ?? '')).replace(/\s+/g, '');
      if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
        res = err('Penggunaan: unhex <hex_string>');
      } else {
        let out = '';
        for (let i = 0; i < hex.length; i += 2) {
          out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16));
        }
        res = ok(out);
      }
      break;
    }
    case 'bin2ascii': {
      const raw = (params.length ? params.join(' ') : (stdin ?? '')).trim();
      const bits = raw.split(/\s+/).filter(Boolean);
      if (!bits.length || !bits.every((b) => /^[01]{8}$/.test(b))) {
        res = err('Penggunaan: bin2ascii 01101000 01101001');
      } else {
        res = ok(bits.map((b) => String.fromCharCode(parseInt(b, 2))).join(''));
      }
      break;
    }
    case 'ascii2bin': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      if (!text) res = err('Penggunaan: ascii2bin <teks>');
      else
        res = ok(
          Array.from(text)
            .map((c) => c.charCodeAt(0).toString(2).padStart(8, '0'))
            .join(' ')
        );
      break;
    }
    case 'rot13': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      res = text ? ok(rotN(text, 13)) : err('Penggunaan: rot13 <teks>');
      break;
    }
    case 'caesar': {
      const shift = Number(params[0]);
      const text = params.length > 1 ? params.slice(1).join(' ') : (stdin ?? '');
      if (Number.isNaN(shift) || !text) {
        res = err('Penggunaan: caesar <geser> <teks>');
      } else {
        res = ok(rotN(text, shift));
      }
      break;
    }
    case 'sha256':
    case 'sha256sum': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      res = text ? ok(`${await digestHex('SHA-256', text)}  -`) : err('Penggunaan: sha256sum <teks>');
      break;
    }
    case 'sha1sum': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      res = text ? ok(`${await digestHex('SHA-1', text)}  -`) : err('Penggunaan: sha1sum <teks>');
      break;
    }
    case 'md5sum': {
      const text = params.length ? params.join(' ') : (stdin ?? '');
      res = text ? ok(`${md5(text)}  -`) : err('Penggunaan: md5sum <teks>');
      break;
    }
    case 'calc':
    case 'expr': {
      const expr = params.join(' ').trim();
      if (!expr || !/^[0-9+\-*/().\s%]+$/.test(expr)) {
        res = err('Penggunaan: calc 40 + 2');
      } else {
        try {
          const val = Function(`"use strict"; return (${expr});`)();
          res = ok(String(val));
        } catch {
          res = err('Ekspresi matematika tidak valid');
        }
      }
      break;
    }
    case 'cowsay': {
      const msg = (params.length ? params.join(' ') : (stdin ?? 'Moo! Selamat belajar di CyberLab!')).trim();
      const bar = '-'.repeat(msg.length + 2);
      res = ok(
        ` ${bar}\n< ${msg} >\n ${bar}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||`
      );
      break;
    }
    case 'sudo':
      if (params[0] === '-l') {
        res = ok(`User ${state.user} is not allowed to run sudo on ${state.hostname}.`);
      } else {
        res = err(`${state.user} is not in the sudoers file. This incident will be reported.`);
      }
      break;
    case 'su':
      res = err('su: Authentication failure');
      break;
    default:
      res = err(`${cmd}: command not found. Ketik 'help' untuk melihat daftar perintah.`);
  }

  // Redirect > / >>
  if (redirectFile && res.ok) {
    const full = resolvePath(state.cwd, redirectFile, state.home);
    const pn = getParentAndName(state.fs, full);
    if (!pn || pn.parent.type !== 'dir') {
      return err(`bash: ${redirectFile}: No such file or directory`);
    }
    const prev =
      appendMode && pn.parent.children[pn.name]?.type === 'file'
        ? (pn.parent.children[pn.name] as { type: 'file'; content: string }).content + '\n'
        : '';
    pn.parent.children[pn.name] = f(prev + res.stdout, '-rw-r--r--', state.user);
    return { stdout: '', stderr: res.stderr, ok: true };
  }

  return res;
}

/** Menjalankan satu baris perintah penuh (mendukung ; , && , dan pipe |). */
export async function executeShellLine(
  rawLine: string,
  state: ShellState
): Promise<{ outputs: Array<{ kind: 'out' | 'err'; text: string }>; clear?: boolean; exit?: boolean }> {
  const trimmed = rawLine.trim();
  if (!trimmed) return { outputs: [] };
  state.history.push(trimmed);

  const outputs: Array<{ kind: 'out' | 'err'; text: string }> = [];
  const statements = splitUnquoted(trimmed, ';');

  for (const stmt of statements) {
    const andParts = splitUnquoted(stmt, '&&');
    for (const part of andParts) {
      const stages = splitUnquoted(part, '|');
      let pipeData: string | null = null;
      let lastRes: CmdResult = { stdout: '', stderr: '', ok: true };

      for (const stage of stages) {
        lastRes = await execSingle(stage, pipeData, state);
        if (lastRes.clear) return { outputs: [], clear: true };
        if (lastRes.exit) return { outputs: [{ kind: 'out', text: 'logout' }], exit: true };
        if (lastRes.stderr) {
          outputs.push({ kind: 'err', text: lastRes.stderr });
          pipeData = null;
          break;
        }
        pipeData = lastRes.stdout;
      }

      if (pipeData) outputs.push({ kind: 'out', text: pipeData });
      if (!lastRes.ok) break; // berhenti pada && jika perintah gagal
    }
  }

  return { outputs };
}

/** Tab autocomplete untuk nama perintah atau path file/folder. */
export function autocompleteInput(input: string, state: ShellState): string {
  const parts = input.split(' ');
  const last = parts[parts.length - 1] ?? '';

  // Lengkapi nama perintah jika masih token pertama
  if (parts.length === 1) {
    const matches = ALL_COMMANDS.filter((c) => c.startsWith(last)).sort();
    if (matches.length === 1) return `${matches[0]} `;
    return input;
  }

  // Lengkapi nama file/direktori pada direktori target
  const slashIdx = last.lastIndexOf('/');
  const dirPart = slashIdx >= 0 ? last.slice(0, slashIdx + 1) : '';
  const prefix = slashIdx >= 0 ? last.slice(slashIdx + 1) : last;
  const searchDir = resolvePath(state.cwd, dirPart || '.', state.home);
  const node = getNode(state.fs, searchDir);
  if (!node || node.type !== 'dir') return input;

  const matches = Object.keys(node.children).filter((name) =>
    name.startsWith(prefix)
  );
  if (matches.length === 1) {
    const matched = matches[0];
    const isDir = node.children[matched]?.type === 'dir';
    parts[parts.length - 1] = `${dirPart}${matched}${isDir ? '/' : ''}`;
    return parts.join(' ');
  }
  return input;
}
