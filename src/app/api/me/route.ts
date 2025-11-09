import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { UserStatsResponse, DailyQuest } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        Progress: {
          include: { Lesson: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Calculate today's progress for daily quests
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayProgress = user.Progress.filter(
      (p: any) => p.lastDone && new Date(p.lastDone) >= today
    );

    const todayXP = todayProgress.reduce((sum: number, p: any) => sum + p.xp, 0);
    const todayLessons = todayProgress.length;

    // Get review count for today
    const todayReviews = await prisma.card.count({
      where: {
        userId,
        due: { lte: new Date() },
      },
    });

    // Generate daily quests
    const dailyQuests: DailyQuest[] = [
      {
        id: 'daily-lesson',
        title: 'Complete 1 Lesson',
        description: 'Finish at least one lesson today',
        progress: todayLessons,
        target: 1,
        xpReward: 10,
        completed: todayLessons >= 1,
      },
      {
        id: 'daily-xp',
        title: `Earn ${user.dailyGoal} XP`,
        description: 'Reach your daily XP goal',
        progress: todayXP,
        target: user.dailyGoal,
        xpReward: 20,
        completed: todayXP >= user.dailyGoal,
      },
      {
        id: 'daily-review',
        title: 'Review 10 Cards',
        description: 'Practice your learned vocabulary',
        progress: Math.min(todayReviews, 10),
        target: 10,
        xpReward: 15,
        completed: todayReviews >= 10,
      },
    ];

    const response: UserStatsResponse = {
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
        streakDays: user.streakDays,
        xp: user.xp,
        dailyGoal: user.dailyGoal,
        hearts: user.hearts,
      },
      streakDays: user.streakDays,
      xp: user.xp,
      dailyGoal: user.dailyGoal,
      hearts: user.hearts,
      dailyQuests,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
