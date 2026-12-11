import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { verifyAnswer, checkSubmissionRateLimit } from '@/lib/flag';
import { evaluateAchievements } from '@/lib/achievements';

/**
 * POST /api/rooms/:slug/answer  { questionId, answer }
 * Memvalidasi jawaban satu pertanyaan task (gaya TryHackMe).
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu untuk menjawab.' },
        { status: 401 }
      );
    }

    const { slug } = await context.params;
    const body = (await request.json()) as {
      questionId?: string;
      answer?: string;
    };
    const questionId = body.questionId ?? '';
    const answer = (body.answer ?? '').trim();

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { task: { include: { challenge: true } } },
    });

    if (
      !question ||
      question.task.challenge.slug !== slug ||
      !question.task.challenge.isActive
    ) {
      return NextResponse.json(
        { error: 'Pertanyaan tidak ditemukan.' },
        { status: 404 }
      );
    }

    const challenge = question.task.challenge;

    const rate = checkSubmissionRateLimit(`${user.id}:${question.id}`);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan. Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
        },
        { status: 429 }
      );
    }

    // "No answer needed" -> langsung benar
    const isCorrect = question.answerHash
      ? Boolean(answer) && verifyAnswer(answer, question.answerHash)
      : true;

    if (question.answerHash) {
      await prisma.submission.create({
        data: {
          userId: user.id,
          challengeId: challenge.id,
          status: isCorrect ? 'CORRECT' : 'INCORRECT',
        },
      });
    }

    if (!isCorrect) {
      return NextResponse.json({
        correct: false,
        message: 'Jawaban salah, coba lagi!',
      });
    }

    const already = await prisma.questionSolve.findUnique({
      where: { userId_questionId: { userId: user.id, questionId: question.id } },
    });

    let earnedPoints = 0;
    if (!already) {
      earnedPoints = question.points;
      try {
        await prisma.questionSolve.create({
          data: { userId: user.id, questionId: question.id, earnedPoints },
        });
      } catch {
        earnedPoints = 0; // race condition: sudah tersimpan
      }
    }

    // Cek apakah seluruh pertanyaan di room sudah terjawab
    const [allQuestions, solvedCount] = await Promise.all([
      prisma.question.count({ where: { task: { challengeId: challenge.id } } }),
      prisma.questionSolve.count({
        where: {
          userId: user.id,
          question: { task: { challengeId: challenge.id } },
        },
      }),
    ]);

    let roomCompleted = false;
    if (solvedCount >= allQuestions) {
      const existing = await prisma.solvedChallenge.findUnique({
        where: {
          userId_challengeId: { userId: user.id, challengeId: challenge.id },
        },
      });
      if (!existing) {
        await prisma.solvedChallenge.create({
          // XP sudah dihitung per pertanyaan, jadi bonus room = 0
          data: { userId: user.id, challengeId: challenge.id, earnedPoints: 0 },
        });
        roomCompleted = true;
      }
    }

    const newAchievements = await evaluateAchievements(user.id);

    return NextResponse.json({
      correct: true,
      earnedPoints,
      roomCompleted,
      writeup: roomCompleted ? challenge.writeup : null,
      newAchievements,
      message: earnedPoints
        ? `Jawaban benar! +${earnedPoints} XP`
        : 'Jawaban benar!',
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses jawaban.' },
      { status: 500 }
    );
  }
}
