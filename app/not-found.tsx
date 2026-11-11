import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="empty-page">
      <span className="eyebrow">404 / DI LUAR JALUR</span>
      <h1>Room belum ditemukan.</h1>
      <p>Kembali ke ruang belajar untuk memilih lab yang tersedia.</p>
      <Link className="button primary" href="/dashboard">
        Kembali ke dashboard →
      </Link>
    </main>
  );
}
