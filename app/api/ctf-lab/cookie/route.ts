import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const rawRole = cookieStore.get('lab_role')?.value;

  let decodedRole = 'guest';
  if (rawRole) {
    try {
      decodedRole = Buffer.from(rawRole, 'base64').toString('utf8').trim();
    } catch {
      decodedRole = 'guest';
    }
  }

  if (decodedRole.toLowerCase() === 'admin') {
    return NextResponse.json({
      lab: 'CyberLab Cookie Role Demo',
      status: 'Akses Administrator Diterima',
      role: decodedRole,
      flag: 'CYBERLAB{c00k13_t4mp3r1ng_1s_34sy}',
    });
  }

  const response = NextResponse.json({
    lab: 'CyberLab Cookie Role Demo',
    status: 'Akses Terbatas (Guest)',
    role: decodedRole,
    message:
      'Hanya pengguna dengan cookie lab_role bernilai admin (Base64) yang dapat melihat flag.',
  });

  if (!rawRole) {
    response.cookies.set('lab_role', Buffer.from('guest').toString('base64'), {
      httpOnly: false,
      path: '/api/ctf-lab/cookie',
    });
  }

  return response;
}
