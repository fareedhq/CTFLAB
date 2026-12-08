import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      lab: 'CyberLab HTTP Header Inspector',
      message:
        'Tidak ada flag di body JSON ini. Coba periksa HTTP Response Headers menggunakan Browser DevTools (Network) atau curl -I!',
    },
    {
      status: 200,
      headers: {
        'X-CyberLab-Flag': 'CYBERLAB{h77p_h34d3r_1nsp3ct0r}',
        'X-Powered-By': 'CyberLab-CTF-Engine',
      },
    }
  );
}
