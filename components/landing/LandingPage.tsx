import Link from 'next/link';
import Icon from '@/components/Icon';
import LandingHero from './LandingHero';
import Curriculum from './Curriculum';
import LearningMethod from './LearningMethod';

export default function LandingPage() {
  return (
    <div className="landing-page">
      <a href="#konten" className="skip-link">
        Lewati navigasi
      </a>
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link href="/" className="landing-brand" aria-label="CyberLab beranda">
            <span className="landing-logo">
              <Icon name="flask" size={26} />
            </span>
            <span>CyberLab</span>
          </Link>
          <nav className="landing-desktop-nav" aria-label="Navigasi beranda">
            <a href="#kurikulum">Belajar</a>
            <a href="#metode">Metode latihan</a>
            <a href="#tentang">Tentang CyberLab</a>
          </nav>
          <div className="landing-header-actions">
            <Link href="/rooms/recon-subfinder" className="landing-button nav-primary">
              Mulai latihan
            </Link>
            <Link href="/dashboard" className="landing-button-outline nav-secondary">
              Dashboard
            </Link>
          </div>
          <details className="landing-mobile-menu">
            <summary>
              Menu <span>☰</span>
            </summary>
            <nav aria-label="Navigasi seluler">
              <a href="#kurikulum">Belajar</a>
              <a href="#metode">Metode latihan</a>
              <a href="#tentang">Tentang CyberLab</a>
              <Link href="/dashboard">Dashboard</Link>
            </nav>
          </details>
        </div>
      </header>
      <main id="konten">
        <LandingHero />
        <section className="landing-topics" aria-label="Bidang pembelajaran">
          <p>Bangun fondasi untuk mengenali berbagai ancaman</p>
          <div>
            <span>
              <Icon name="code" size={24} />
              Web Security
            </span>
            <span>
              <Icon name="lock" size={24} />
              Access Control
            </span>
            <span>
              <Icon name="search" size={24} />
              Digital Forensics<small>Segera hadir</small>
            </span>
            <span>
              <Icon name="shield" size={24} />
              Cryptography<small>Segera hadir</small>
            </span>
          </div>
        </section>
        <LearningMethod />
        <Curriculum />
        <section className="about-section" id="tentang">
          <div>
            <p className="landing-kicker">TENTANG CYBERLAB</p>
            <h2>
              Tempat belajar.
              <br />
              <span>Ruang untuk mencoba.</span>
            </h2>
            <p>
              CyberLab menggabungkan materi terpandu dengan aplikasi latihan. Fokus
              awalnya adalah keamanan web: memahami request, memeriksa akses, dan
              menjelaskan temuan.
            </p>
            <Link href="/dashboard" className="landing-button-outline">
              Lihat ruang latihan <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="project-overview">
            <span className="project-label">TERSEDIA DALAM PROTOTYPE</span>
            <div className="project-stat">
              <strong>03</strong>
              <div>
                <h3>Lab aktif (Batch 1)</h3>
                <p>CEH: Subfinder, dnsrecon, Masscan</p>
              </div>
            </div>
            <div className="project-stat">
              <strong>
                55<small>m</small>
              </strong>
              <div>
                <h3>Estimasi latihan</h3>
                <p>Materi, terminal interaktif, dan pembahasan</p>
              </div>
            </div>
            <p className="project-note">
              Demo lokal tanpa akun. Progress sementara tersimpan di browser. Semua target
              latihan menggunakan data fiktif.
            </p>
          </div>
        </section>
        <section className="landing-start">
          <div>
            <p className="landing-kicker">LAB PERTAMAMU MENUNGGU</p>
            <h2>Mulai membangun kemampuanmu.</h2>
            <p>Cukup browser dan kemauan untuk mencoba.</p>
          </div>
          <Link href="/rooms/recon-subfinder" className="landing-button">
            Mulai latihan <Icon name="arrow" size={18} />
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        <div>
          <Link href="/" className="landing-brand">
            <Icon name="flask" size={22} />
            <span>CyberLab</span>
          </Link>
          <p>Materi dan praktik keamanan web.</p>
        </div>
        <nav aria-label="Navigasi footer">
          <a href="#kurikulum">Kurikulum</a>
          <a href="#metode">Metode</a>
          <Link href="/dashboard">Dashboard</Link>
        </nav>
        <span>PROTOTYPE / V0.1</span>
      </footer>
    </div>
  );
}
