import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get all skills with lessons
    const skills = await prisma.skill.findMany({
      include: {
        Lessons: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { order: 'asc' },
    });

    // Get user progress for all lessons
    const progress = await prisma.progress.findMany({
      where: { userId },
    });

    // Create a map of lesson ID to progress
    const progressMap = new Map(
      progress.map((p: any) => [p.lessonId, p])
    );

    // Combine skills with user progress
    const skillsWithProgress = skills.map((skill: any) => ({
      ...skill,
      Lessons: skill.Lessons.map((lesson: any) => {
        const lessonProgress: any = progressMap.get(lesson.id);
        return {
          ...lesson,
          progress: lessonProgress
            ? {
                crown: lessonProgress.crown,
                xp: lessonProgress.xp,
                lastDone: lessonProgress.lastDone,
              }
            : null,
        };
      }),
    }));

    return NextResponse.json({ skills: skillsWithProgress });
  } catch (error) {
    console.error('Error fetching skills:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
