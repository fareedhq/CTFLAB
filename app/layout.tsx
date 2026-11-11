import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'CyberLab — Materi & Praktik Keamanan Web',
  description:
    'Ruang latihan keamanan siber. Belajar lewat materi singkat dan lab web interaktif.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
