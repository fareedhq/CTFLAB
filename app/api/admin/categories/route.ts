import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function ensureAdmin() {
  const user = await getCurrentUser();
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  if (user.role !== 'ADMIN') return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  return { user };
}

export async function GET() {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const categories = await prisma.category.findMany({
    orderBy: { order: 'asc' },
    include: {
      _count: {
        select: { challenges: true, modules: true },
      },
    },
  });
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      description?: string;
      icon?: string;
      order?: number;
    };

    const name = (body.name ?? '').trim();
    const slug = slugify(body.slug || name);
    const description = (body.description ?? '').trim();

    if (!name || !slug || !description) {
      return NextResponse.json(
        { error: 'Nama, slug, dan deskripsi kategori wajib diisi.' },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        icon: body.icon || 'shield',
        order: Number(body.order) || 0,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat kategori (pastikan slug belum digunakan).' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID kategori wajib disertakan.' }, { status: 400 });
  }

  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Kategori tidak ditemukan.' }, { status: 404 });
  }
}
