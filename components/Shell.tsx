'use client';
import Link from 'next/link';
import Icon from './Icon';
export default function Shell({
  children,
  room = false,
}: {
  children: React.ReactNode;
  room?: boolean;
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-symbol">
            <Icon name="flask" size={25} />
          </span>
          cyber<span>lab</span>
          <span className="brand-dot">.</span>
        </Link>
        <div className="workspace-label">BELAJAR</div>
        <nav aria-label="Navigasi utama">
          <Link className={!room ? 'nav-link active' : 'nav-link'} href="/dashboard">
            <Icon name="grid" />
            Ringkasan
          </Link>
          <Link className={room ? 'nav-link active' : 'nav-link'} href="/dashboard#rooms">
            <Icon name="flask" />
            Room<span className="nav-count">03</span>
          </Link>
          <Link className="nav-link" href="/dashboard#learning-path">
            <Icon name="book" />
            Jalur belajar
          </Link>
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-note">
            <Icon name="shield" />
            <strong>Tentang lab</strong>
            <p>Eksplorasi hanya pada lab yang disediakan CyberLab.</p>
          </div>
          <div className="profile">
            <div className="avatar">E</div>
            <div>
              <strong>Explorer</strong>
              <span>Sesi demo lokal</span>
            </div>
            <span className="status-dot" />
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div>
            <span className="breadcrumb">CyberLab</span>
            <span className="slash">/</span>
            {room ? 'Room / CEH Practical Lab' : 'Ringkasan'}
          </div>
          <span className="demo-badge">
            <span className="status-dot" />
            DEMO LOKAL
          </span>
        </header>
        {children}
        <footer>
          CYBERLAB <span>Lab keamanan web · Materi & praktik</span>
          <span>v0.1 / Prototype</span>
        </footer>
      </div>
    </div>
  );
}
