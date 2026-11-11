import Link from 'next/link';
import Icon from '@/components/Icon';
import type { Room } from '@/lib/rooms';
import { roomsData } from '@/lib/roomsData';

export default function SolutionPanel({ room }: { room: Room }) {
  const data = roomsData[room.slug];
  if (!data) return null;
  const { solution } = data;

  return (
    <section className="lesson-panel solution">
      <span className="eyebrow">03 / PEMBAHASAN TERBUKA · {room.tool.toUpperCase()}</span>
      <h2>{solution.title}</h2>
      <p>{solution.finding}</p>

      <h3>{solution.fixTitle}</h3>
      <p>{solution.fixDescription}</p>

      {solution.codeSnippet && (
        <pre>
          <code>{solution.codeSnippet}</code>
        </pre>
      )}

      {solution.takeaways && solution.takeaways.length > 0 && (
        <>
          <h3>Pelajaran Penting (Takeaways)</h3>
          <ul className="learning-list">
            {solution.takeaways.map((item, idx) => (
              <li key={idx}>
                <Icon name="check" size={16} />
                {item}
              </li>
            ))}
          </ul>
        </>
      )}

      <div style={{ marginTop: '24px' }}>
        <Link className="button secondary" href="/dashboard">
          Lihat progress di Dashboard →
        </Link>
      </div>
    </section>
  );
}
