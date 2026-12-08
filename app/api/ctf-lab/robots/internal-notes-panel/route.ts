import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    panel: 'Internal Notes Panel',
    message:
      'robots.txt bersifat publik dan bukan mekanisme keamanan. Berikut flag kamu:',
    flag: 'CYBERLAB{r0b0ts_txt_1s_publ1c}',
  });
}
