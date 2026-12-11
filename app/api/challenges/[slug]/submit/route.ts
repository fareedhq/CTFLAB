import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyFlag, checkSubmissionRateLimit } from '@/lib/flag';
import { evaluateAchievements } from '@/lib/achievements';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu untuk mengirim flag.' },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const body = (await request.json()) as { flag?: string };
    const submittedFlag = (body.flag ?? '').trim();

    if (!submittedFlag) {
      return NextResponse.json(
        { error: 'Flag tidak boleh kosong.' },
        { status: 400 }
      );
    }

    const challenge = await prisma.challenge.findUnique({
      where: { slug },
    });

    if (!challenge || !challenge.isActive) {
      return NextResponse.json(
        { error: 'Challenge tidak ditemukan atau sedang nonaktif.' },
        { status: 404 }
      );
    }

    // Room bergaya TryHackMe (punya task) dijawab per pertanyaan, bukan flag tunggal
    const taskCount = await prisma.roomTask.count({
      where: { challengeId: challenge.id },
    });
    if (taskCount > 0) {
      return NextResponse.json(
        { error: 'Room ini dijawab per pertanyaan pada setiap task.' },
        { status: 400 }
      );
    }

    const rate = checkSubmissionRateLimit(`${user.id}:${challenge.id}`);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan. Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    const isCorrect = verifyFlag(submittedFlag, challenge.flagHash);

    await prisma.submission.create({
      data: {
        userId: user.id,
        challengeId: challenge.id,
        status: isCorrect ? 'CORRECT' : 'INCORRECT',
      },
    });

    if (!isCorrect) {
      return NextResponse.json({
        correct: false,
        alreadySolved: false,
        message: 'Flag belum tepat. Periksa kembali format CYBERLAB{...} dan petunjuk yang tersedia.',
      });
    }

    // Cek apakah sudah pernah diselesaikan (cegah skor ganda)
    const existingSolve = await prisma.solvedChallenge.findUnique({
      where: {
        userId_challengeId: {
          userId: user.id,
          challengeId: challenge.id,
        },
      },
    });

    if (existingSolve) {
      return NextResponse.json({
        correct: true,
        alreadySolved: true,
        earnedPoints: 0,
        message:
          'Flag benar! Challenge ini sudah pernah kamu selesaikan sebelumnya, sehingga poin tidak ditambahkan ulang.',
        writeup: challenge.writeup,
        newAchievements: [],
      });
    }

    await prisma.solvedChallenge.create({
      data: {
        userId: user.id,
        challengeId: challenge.id,
        earnedPoints: challenge.points,
      },
    });

    const newAchievements = await evaluateAchievements(user.id);

    return NextResponse.json({
      correct: true,
      alreadySolved: false,
      earnedPoints: challenge.points,
      message: `Benar! Kamu mendapatkan +${challenge.points} XP.`,
      writeup: challenge.writeup,
      newAchievements,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses submission flag.' },
      { status: 500 }
    );
  }
}
