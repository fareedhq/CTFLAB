import Icon from '@/components/Icon';
import { rooms } from '@/lib/rooms';

export default function ProgressStats({ solvedRooms = [] }: { solvedRooms: string[] }) {
  const activeSlugs = rooms
    .filter((r) => r.available && r.slug !== 'catatan-yang-bocor')
    .map((r) => r.slug);
  const solvedCount = activeSlugs.filter((s) => solvedRooms.includes(s)).length;
  const totalPoints = solvedCount * 100;
  const percentage = Math.round((solvedCount / activeSlugs.length) * 100);

  return (
    <section className="stats" aria-label="Statistik belajar">
      {[
        {
          icon: 'bolt',
          value: totalPoints.toString(),
          label: 'Total poin',
          note:
            solvedCount > 0
              ? `Dari ${solvedCount} room selesai`
              : 'Belum ada room selesai',
        },
        {
          icon: 'flag',
          value: `${solvedCount} / ${activeSlugs.length}`,
          label: 'Room diselesaikan',
          note: `${activeSlugs.length} modul aktif tersedia`,
        },
        {
          icon: 'book',
          value: `${percentage}%`,
          label: 'Progress jalur aktif',
          note: 'CEH: Recon & Scanning',
        },
      ].map((s) => (
        <div className="stat" key={s.label}>
          <div className="stat-icon">
            <Icon name={s.icon} />
          </div>
          <div>
            <span className="stat-label">{s.label}</span>
            <div className="stat-value">{s.value}</div>
            <span className="stat-note">{s.note}</span>
          </div>
        </div>
      ))}
    </section>
  );
}
