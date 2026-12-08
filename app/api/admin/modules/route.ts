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

  const modules = await prisma.learningModule.findMany({
    orderBy: [{ category: { order: 'asc' } }, { order: 'asc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ modules });
}

export async function POST(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      categoryId?: string;
      title?: string;
      slug?: string;
      summary?: string;
      content?: string;
      order?: number;
      isPublished?: boolean;
    };

    const title = (body.title ?? '').trim();
    const slug = slugify(body.slug || title);
    const summary = (body.summary ?? '').trim();
    const content = (body.content ?? '').trim();

    if (!body.categoryId || !title || !slug || !summary || !content) {
      return NextResponse.json(
        { error: 'Kategori, judul, ringkasan, dan konten materi wajib diisi.' },
        { status: 400 }
      );
    }

    const learningModule = await prisma.learningModule.create({
      data: {
        categoryId: body.categoryId,
        title,
        slug,
        summary,
        content,
        order: Number(body.order) || 1,
        isPublished: body.isPublished ?? true,
      },
    });

    return NextResponse.json({ module: learningModule }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat materi (pastikan slug unik).' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      id?: string;
      categoryId?: string;
      title?: string;
      summary?: string;
      content?: string;
      order?: number;
      isPublished?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ error: 'ID materi wajib diisi.' }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (body.categoryId !== undefined) data.categoryId = body.categoryId;
    if (body.title !== undefined) data.title = body.title.trim();
    if (body.summary !== undefined) data.summary = body.summary.trim();
    if (body.content !== undefined) data.content = body.content.trim();
    if (body.order !== undefined) data.order = Number(body.order) || 1;
    if (body.isPublished !== undefined) data.isPublished = Boolean(body.isPublished);

    await prisma.learningModule.update({
      where: { id: body.id },
      data,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui materi.' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID materi wajib disertakan.' }, { status: 400 });
  }

  try {
    await prisma.learningModule.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Materi tidak ditemukan.' }, { status: 404 });
  }
}
