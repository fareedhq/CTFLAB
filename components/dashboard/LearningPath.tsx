import Link from 'next/link';
import Icon from '@/components/Icon';
import { rooms } from '@/lib/rooms';

export default function LearningPath({ solvedRooms = [] }: { solvedRooms: string[] }) {
  const activeSlugs = rooms
    .filter((r) => r.available && r.slug !== 'catatan-yang-bocor')
    .map((r) => r.slug);
  const solvedCount = activeSlugs.filter((s) => solvedRooms.includes(s)).length;
  const percentage = Math.round((solvedCount / activeSlugs.length) * 100);

  return (
    <section id="learning-path" className="learning-path">
      <div className="path-icon">
        <Icon name="book" size={25} />
      </div>
      <div>
        <span className="eyebrow">JALUR BELAJAR CEH</span>
        <h3>Reconnaissance, Scanning & System Access</h3>
        <p>
          Kuasai 5 modul awal CEH: Subfinder, dnsrecon, Masscan, Aircrack-ng, dan Ncat
          langsung dari terminal.
        </p>
      </div>
      <div className="path-progress">
        <span>
          {solvedCount} dari {activeSlugs.length} modul selesai
        </span>
        <div className="progress-track">
          <i style={{ width: `${percentage}%` }} />
        </div>
      </div>
      <Link
        className="path-arrow"
        href="/rooms/recon-subfinder"
        aria-label="Buka jalur CEH Recon"
      >
        <Icon name="arrow" />
      </Link>
    </section>
  );
}
