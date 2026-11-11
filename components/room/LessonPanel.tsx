import Icon from '@/components/Icon';
import type { Room } from '@/lib/rooms';
import { roomsData } from '@/lib/roomsData';

export default function LessonPanel({ room }: { room: Room }) {
  const data = roomsData[room.slug];
  if (!data) {
    return (
      <section className="lesson-panel">
        <span className="eyebrow">{room.category}</span>
        <h2>{room.title}</h2>
        <p>{room.description}</p>
      </section>
    );
  }
  const { lesson } = data;

  return (
    <section className="lesson-panel">
      <span className="eyebrow">{lesson.eyebrow}</span>
      <h2>{lesson.title}</h2>
      <p>{lesson.intro}</p>

      <div className="concept-box">
        <code>{lesson.conceptBox.command}</code>
        <span>{lesson.conceptBox.explanation}</span>
      </div>

      {lesson.toolOverview && (
        <div className="tool-overview-card">
          <div className="tool-overview-header">
            <Icon name="terminal" size={16} />
            <strong>Tools Utama: {lesson.toolOverview.name}</strong>
          </div>
          <code>{lesson.toolOverview.commandExample}</code>
          <p>{lesson.toolOverview.explanation}</p>
        </div>
      )}

      <h3>Yang akan kamu pelajari</h3>
      <ul className="learning-list">
        {lesson.learnings.map((item, idx) => (
          <li key={idx}>
            <Icon name="check" size={16} />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
