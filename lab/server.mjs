import http from 'node:http';

const PORT = Number(process.env.LAB_PORT || 3001);
const HOST = process.env.LAB_HOST || '127.0.0.1';

const NOTES = {
  '1': { id: 1, owner: 'student', title: 'Catatan Kuliah', body: 'Catatan publik mahasiswa.' },
  '42': {
    id: 42,
    owner: 'admin',
    title: 'Catatan Rahasia Admin',
    body: 'Flag IDOR Lab Terisolasi: CYBERLAB{id0r_b4s1c_acc3ss_c0ntr0l}',
  },
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'cyberlab-isolated-web-lab' }));
    return;
  }

  if (url.pathname === '/idor') {
    const id = url.searchParams.get('id') || '1';
    const note = NOTES[id];
    if (!note) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Catatan tidak ditemukan.' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ note }));
    return;
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      service: 'CyberLab Isolated Challenge Container',
      endpoints: ['/health', '/idor?id=1'],
    })
  );
});

server.listen(PORT, HOST, () => {
  console.log(`CyberLab isolated web lab listening on http://${HOST}:${PORT}`);
});
