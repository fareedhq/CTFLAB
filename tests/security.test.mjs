import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, flagFor, award } from '../lib/security.mjs';
const key = 'test-key-long-enough-for-the-test-suite';
test('tampered sessions and expired tickets are rejected', () => {
  const token = encode({ id: 'alice', solved: [], exp: Date.now() + 60000 }, key);
  assert.equal(decode(token, key).id, 'alice');
  const body = Buffer.from(
    JSON.stringify({
      id: 'alice',
      solved: ['catatan-yang-bocor'],
      exp: Date.now() + 60000,
    }),
  ).toString('base64url');
  assert.equal(decode(`${body}.${token.split('.')[1]}`, key), null);
  assert.equal(decode(encode({ id: 'alice', exp: Date.now() - 1 }, key), key), null);
  assert.equal(decode(token, 'another-key'), null);
});
test('flags are session-specific and duplicate completion does not award twice', () => {
  assert.notEqual(flagFor('alice', key), flagFor('bob', key));
  assert.deepEqual(award(award([], 'room'), 'room'), ['room']);
});
