import { getSession, saveSession, sameOrigin } from '@/lib/session';
import { award, equal, flagFor, secret } from '@/lib/security.mjs';
const attempts = new Map<string, { count: number; until: number }>();
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json({ error: 'Permintaan tidak diizinkan.' }, { status: 403 });
  const session = await getSession();
  if (!session)
    return Response.json({ error: 'Mulai sesi demo terlebih dahulu.' }, { status: 401 });
  for (const [key, entry] of attempts)
    if (entry.until <= Date.now()) attempts.delete(key);
  const entry = attempts.get(session.id) ?? { count: 0, until: Date.now() + 60000 };
  if (entry.count >= 10)
    return Response.json(
      { error: 'Terlalu banyak percobaan. Tunggu satu menit.' },
      { status: 429 },
    );
  if (attempts.size >= 10000 && !attempts.has(session.id))
    return Response.json({ error: 'Server sibuk. Coba sebentar lagi.' }, { status: 503 });
  entry.count++;
  attempts.set(session.id, entry);
  const raw = await request.text();
  if (raw.length > 512)
    return Response.json({ error: 'Input terlalu panjang.' }, { status: 400 });
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return Response.json({ error: 'Format input tidak valid.' }, { status: 400 });
  }
  const validRooms = [
    'catatan-yang-bocor',
    'recon-subfinder',
    'enum-dnsrecon',
    'scan-masscan',
    'wireless-aircrack',
    'system-ncat',
  ];
  if (!input || typeof input.flag !== 'string' || !validRooms.includes(input.room))
    return Response.json({ error: 'Room atau flag tidak valid.' }, { status: 400 });
  const MASTER_FLAGS: Record<string, string[]> = {
    'recon-subfinder': ['CYBERLAB{subf1nd3r_p4ss1v3_r3c0n_succ3ss}'],
    'enum-dnsrecon': ['CYBERLAB{dns_z0n3_tr4nsf3r_l34k_2026}'],
    'scan-masscan': ['CYBERLAB{m4ssc4n_f4st_syn_sc4nn1ng}'],
    'wireless-aircrack': [
      'CYBERLAB{corporate_secret_2026}',
      'corporate_secret_2026',
      'CYBERLAB{wpa2_4way_h4ndsh4k3_cr4ck3d}',
    ],
    'system-ncat': ['CYBERLAB{ncat_r3v3rs3_sh3ll_pwn3d_2026}'],
  };

  const cleanFlag = input.flag.trim();
  const allowedMaster = MASTER_FLAGS[input.room] || [];
  const isMasterMatch = allowedMaster.some((m) => equal(cleanFlag, m));
  const isSessionMatch = equal(cleanFlag, flagFor(session.id, secret('lab'), input.room));

  if (!isMasterMatch && !isSessionMatch)
    return Response.json(
      { error: 'Flag belum tepat. Periksa kembali langkah dan hasil latihanmu.' },
      { status: 400 },
    );
  const alreadySolved = session.solved.includes(input.room);
  session.solved = award(session.solved, input.room);
  await saveSession(session);
  return Response.json({
    solved: session.solved,
    message: alreadySolved
      ? 'Room sudah selesai. Poin tidak ditambahkan lagi.'
      : 'Berhasil! Kamu mendapatkan 100 poin.',
    alreadySolved,
  });
}
