import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function hashFlag(flag) {
  return crypto.createHash('sha256').update(flag.trim()).digest('hex');
}

test('Flag hashing konsisten dan sensitif terhadap perubahan karakter', () => {
  const h1 = hashFlag('CYBERLAB{test_flag}');
  const h2 = hashFlag('  CYBERLAB{test_flag}  ');
  const h3 = hashFlag('CYBERLAB{wrong_flag}');
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('Semua file lampiran challenge tersedia di public/challenges', () => {
  const expectedFiles = [
    'server-access.log',
    'backup-dump.bin',
    'linux-home-snapshot.txt',
    'cron-audit.txt',
  ];
  for (const file of expectedFiles) {
    const fullPath = path.join(process.cwd(), 'public', 'challenges', file);
    assert.ok(fs.existsSync(fullPath), `File lampiran hilang: ${file}`);
  }
});

test('Encoding challenge Layered Base64 + Hex dapat didekode menjadi flag asli', () => {
  const hex =
    '51316c4352564a4d51554a37596a527a4d7a59305832677a654639734e486b7a636e4e39';
  const base64 = Buffer.from(hex, 'hex').toString('utf8');
  const decoded = Buffer.from(base64, 'base64').toString('utf8');
  assert.equal(decoded, 'CYBERLAB{b4s364_h3x_l4y3rs}');
});

test('Challenge Binary ke ASCII dapat didekode menjadi flag asli', () => {
  const bin =
    '01000011 01011001 01000010 01000101 01010010 01001100 01000001 01000010 01111011 01100010 00110001 01101110 00110100 01110010 01111001 01011111 01110100 00110000 01011111 00110100 01110011 01100011 00110001 00110001 01111101';
  const text = bin
    .split(' ')
    .map((b) => String.fromCharCode(parseInt(b, 2)))
    .join('');
  assert.equal(text, 'CYBERLAB{b1n4ry_t0_4sc11}');
});
