import { notFound } from 'next/navigation';
import Room from '@/components/Room';
import { rooms } from '@/lib/rooms';

export function generateStaticParams() {
  return rooms.map((r) => ({ slug: r.slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = rooms.find((r) => r.slug === slug);
  if (!room) notFound();
  return <Room room={room} />;
}
