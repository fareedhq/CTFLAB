import { prisma } from './prisma';
import { getUserStats } from './stats';

export async function evaluateAchievements(userId: string): Promise<string[]> {
  const [solves, existingUserAchievements, allAchievements] = await Promise.all(
    [
      prisma.solvedChallenge.findMany({
        where: { userId },
        include: {
          challenge: {
            include: { category: true },
          },
        },
      }),
      prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true },
      }),
      prisma.achievement.findMany(),
    ]
  );

  const unlockedIds = new Set(
    existingUserAchievements.map((ua) => ua.achievementId)
  );
  const totalSolves = solves.length;
  const stats = await getUserStats(userId);
  const totalPoints = stats.xp;
  const solvedCategories = new Set(
    solves.map((s) => s.challenge.category.slug)
  );

  const newlyUnlocked: string[] = [];

  for (const achievement of allAchievements) {
    if (unlockedIds.has(achievement.id)) continue;

    let qualified = false;
    switch (achievement.code) {
      case 'FIRST_BLOOD':
        qualified = totalSolves >= 1;
        break;
      case 'SOLVER_3':
        qualified = totalSolves >= 3;
        break;
      case 'SOLVER_5':
        qualified = totalSolves >= 5;
        break;
      case 'ALL_ROUNDER':
        qualified = solvedCategories.size >= 3;
        break;
      case 'XP_500':
        qualified = totalPoints >= 500;
        break;
      case 'FIRST_ANSWER':
        qualified = stats.questionsAnswered >= 1;
        break;
      case 'STREAK_3':
        qualified = stats.streak >= 3;
        break;
      case 'LINUX_ROOKIE':
        qualified = solves.some((s) => s.challenge.category.slug === 'linux');
        break;
      case 'WEB_BREAKER':
        qualified = solves.some(
          (s) => s.challenge.category.slug === 'web-security'
        );
        break;
      case 'CRYPTO_DECODER':
        qualified = solves.some(
          (s) => s.challenge.category.slug === 'cryptography'
        );
        break;
      default:
        break;
    }

    if (qualified) {
      try {
        await prisma.userAchievement.create({
          data: {
            userId,
            achievementId: achievement.id,
          },
        });
        newlyUnlocked.push(achievement.name);
      } catch {
        // Ignore unique constraint race condition
      }
    }
  }

  return newlyUnlocked;
}
