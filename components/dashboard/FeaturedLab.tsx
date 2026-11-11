import Link from 'next/link';
import Icon from '@/components/Icon';

export default function FeaturedLab({ complete }: { complete: boolean }) {
  return (
    <section className="featured-lab">
      <div className="featured-copy">
        <span className="eyebrow">MULAI DI SINI / MODUL 01 CEH</span>
        <h2>Footprinting: Subdomain Discovery</h2>
        <p>
          Uji permukaan serangan domain MegaCorp. Kumpulkan subdomain yang terdaftar pada
          Certificate Transparency logs menggunakan Subfinder dan temukan gateway internal
          yang terekspos.
        </p>
        <div className="featured-bottom">
          <Link className="button primary" href="/rooms/recon-subfinder">
            {complete ? 'Buka kembali' : 'Kerjakan lab'}
            <Icon name="arrow" size={16} />
          </Link>
          <span>Footprinting · Mudah · Tools: Subfinder · 15 menit</span>
        </div>
      </div>
      <div className="lab-brief">
        <span className="brief-label">CATATAN LATIHAN</span>
        <div className="brief-row">
          <span>Target</span>
          <strong>megacorp.lab</strong>
        </div>
        <div className="brief-row">
          <span>Modul CEH</span>
          <strong>Footprinting & Recon</strong>
        </div>
        <div className="brief-row">
          <span>Peralatan</span>
          <strong>Subfinder (Go)</strong>
        </div>
        <div className="brief-row">
          <span>Hasil</span>
          <strong>Flag + Pembahasan</strong>
        </div>
      </div>
    </section>
  );
}
