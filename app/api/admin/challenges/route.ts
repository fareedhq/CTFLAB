import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { hashFlag } from '@/lib/flag';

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

  const challenges = await prisma.challenge.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      categoryId: true,
      title: true,
      slug: true,
      description: true,
      difficulty: true,
      points: true,
      isActive: true,
      hints: true,
      attachmentUrl: true,
      labUrl: true,
      writeup: true,
      createdAt: true,
      category: { select: { id: true, name: true, slug: true } },
      _count: { select: { solves: true, submissions: true } },
    },
  });

  return NextResponse.json({ challenges });
}

export async function POST(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  try {
    const body = (await request.json()) as {
      categoryId?: string;
      title?: string;
      slug?: string;
      description?: string;
      difficulty?: string;
      points?: number;
      flag?: string;
      hints?: string[];
      attachmentUrl?: string;
      labUrl?: string;
      writeup?: string;
      isActive?: boolean;
    };

    const title = (body.title ?? '').trim();
    const slug = slugify(body.slug || title);
    const description = (body.description ?? '').trim();
    const flag = (body.flag ?? '').trim();

    if (!body.categoryId || !title || !slug || !description || !flag) {
      return NextResponse.json(
        { error: 'Kategori, judul, deskripsi, dan flag wajib diisi.' },
        { status: 400 }
      );
    }

    const difficulty = ['EASY', 'MEDIUM', 'HARD'].includes(body.difficulty ?? '')
      ? (body.difficulty as string)
      : 'EASY';

    const challenge = await prisma.challenge.create({
      data: {
        categoryId: body.categoryId,
        title,
        slug,
        description,
        difficulty,
        points: Math.max(10, Number(body.points) || 100),
        flagHash: hashFlag(flag),
        isActive: body.isActive ?? true,
        hints: JSON.stringify(
          Array.isArray(body.hints)
            ? body.hints.map((h) => h.trim()).filter(Boolean)
            : []
        ),
        attachmentUrl: body.attachmentUrl?.trim() || null,
        labUrl: body.labUrl?.trim() || null,
        writeup: body.writeup?.trim() || null,
      },
    });

    return NextResponse.json({ challenge: { id: challenge.id, slug: challenge.slug } }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal membuat challenge (pastikan slug unik).' },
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
      description?: string;
      difficulty?: string;
      points?: number;
      flag?: string;
      isActive?: boolean;
      hints?: string[];
      attachmentUrl?: string | null;
      labUrl?: string | null;
      writeup?: string | null;
    };

    if (!body.id) {
      return NextResponse.json({ error: 'ID challenge wajib diisi.' }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (body.categoryId !== undefined) data.categoryId = body.categoryId;
    if (body.title !== undefined) data.title = body.title.trim();
    if (body.description !== undefined) data.description = body.description.trim();
    if (body.difficulty !== undefined && ['EASY', 'MEDIUM', 'HARD'].includes(body.difficulty)) {
      data.difficulty = body.difficulty;
    }
    if (body.points !== undefined) data.points = Math.max(10, Number(body.points) || 100);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.flag && body.flag.trim()) data.flagHash = hashFlag(body.flag);
    if (body.hints !== undefined) {
      data.hints = JSON.stringify(body.hints.map((h) => h.trim()).filter(Boolean));
    }
    if (body.attachmentUrl !== undefined) data.attachmentUrl = body.attachmentUrl?.trim() || null;
    if (body.labUrl !== undefined) data.labUrl = body.labUrl?.trim() || null;
    if (body.writeup !== undefined) data.writeup = body.writeup?.trim() || null;

    await prisma.challenge.update({
      where: { id: body.id },
      data,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui challenge.' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID challenge wajib disertakan.' }, { status: 400 });
  }

  try {
    await prisma.challenge.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Challenge tidak ditemukan.' }, { status: 404 });
  }
}
