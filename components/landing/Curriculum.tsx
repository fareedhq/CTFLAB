import Link from 'next/link';
import Icon from '@/components/Icon';
import { rooms } from '@/lib/rooms';

export default function Curriculum() {
  return (
    <section className="landing-section" id="kurikulum">
      <div className="landing-section-heading">
        <div>
          <p className="landing-kicker">01 / RUANG LATIHAN</p>
          <h2>Mulai dari fondasinya.</h2>
        </div>
        <p>
          Satu konsep, satu skenario, satu hasil yang bisa dijelaskan. Room pertama sudah
          bisa kamu coba.
        </p>
      </div>
      <div className="curriculum-list">
        {rooms.map((room) => (
          <article
            className={`curriculum-row ${room.available ? 'is-available' : ''}`}
            key={room.slug}
          >
            <span className="curriculum-number">{room.number}</span>
            <div className="curriculum-topic">
              <span>{room.category}</span>
              <h3>{room.title}</h3>
              <p>{room.description}</p>
            </div>
            <div className="curriculum-meta">
              <span>{room.difficulty}</span>
              <span>{room.minutes} menit</span>
            </div>
            {room.available ? (
              <Link className="curriculum-link" href={`/rooms/${room.slug}`}>
                Buka room <Icon name="arrow" size={17} />
              </Link>
            ) : (
              <span className="curriculum-pending">Dalam pengerjaan</span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
