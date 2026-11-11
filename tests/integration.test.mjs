import test from 'node:test';
import assert from 'node:assert/strict';
const base = process.env.TEST_BASE_URL;
test(
  'end-to-end: session, isolated lab, incorrect flag, solve, duplicate, origin and rate limit',
  { skip: !base },
  async () => {
    let cookie = '';
    async function post(path, body, origin = base) {
      const r = await fetch(base + path, {
        method: 'POST',
        headers: { origin, cookie, 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const set = r.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      return r;
    }
    assert.equal(
      (await post('/api/submit', { room: 'catatan-yang-bocor', flag: 'bad' })).status,
      401,
    );
    assert.equal(
      (await post('/api/session', undefined, 'https://untrusted.example')).status,
      403,
    );
    assert.equal((await post('/api/session')).status, 200);
    const launch = await post('/api/lab');
    assert.equal(launch.status, 200);
    const { url } = await launch.json();
    const first = await fetch(url);
    assert.equal(first.status, 200);
    assert.ok(!(await first.text()).includes('CYBERLAB{'));
    const target = new URL(url);
    target.pathname = '/notes/3';
    const html = await (await fetch(target)).text();
    const flag = html.match(/CYBERLAB\{[^}]+\}/)?.[0];
    assert.ok(flag);
    assert.equal((await fetch(new URL('/notes/3', target))).status, 401);
    assert.equal(
      (await post('/api/submit', { room: 'catatan-yang-bocor', flag: 'wrong' })).status,
      400,
    );
    const result = await post('/api/submit', { room: 'catatan-yang-bocor', flag });
    assert.equal(result.status, 200);
    assert.equal((await result.json()).alreadySolved, false);
    const duplicate = await post('/api/submit', { room: 'catatan-yang-bocor', flag });
    assert.equal((await duplicate.json()).alreadySolved, true);
    const progress = await (
      await fetch(base + '/api/session', { headers: { cookie } })
    ).json();
    assert.deepEqual(progress.solved, ['catatan-yang-bocor']);
    const other = await fetch(base + '/api/session', {
      method: 'POST',
      headers: { origin: base },
    });
    const otherCookie = other.headers.get('set-cookie').split(';')[0];
    const sharedFlag = await fetch(base + '/api/submit', {
      method: 'POST',
      headers: { origin: base, cookie: otherCookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: 'catatan-yang-bocor', flag }),
    });
    assert.equal(sharedFlag.status, 400);
    let last;
    for (let i = 0; i < 11; i++)
      last = await post('/api/submit', { room: 'catatan-yang-bocor', flag: 'wrong' });
    assert.equal(last.status, 429);
  },
);
