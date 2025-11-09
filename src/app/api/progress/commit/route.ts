import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createCard } from '@/lib/srs';
import type { ProgressCommitResponse, ExerciseItem } from '@/lib/types';

const commitProgressSchema = z.object({
  lessonId: z.string(),
  earnedXP: z.number(),
  correctAnswers: z.number(),
  totalQuestions: z.number(),
  items: z.array(z.object({
    vi: z.string(),
    en: z.string(),
    phonetic: z.string().optional(),
    tags: z.array(z.string()),
  })),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { lessonId, earnedXP, correctAnswers, totalQuestions, items } = commitProgressSchema.parse(body);

    const userId = session.user.id;

    // Calculate crown progression
    const accuracy = correctAnswers / totalQuestions;
    let crownIncrease = 0;
    if (accuracy >= 0.9) crownIncrease = 1;
    else if (accuracy >= 0.7) crownIncrease = 0.5;

    // Update or create progress
    const progress = await prisma.progress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: {
        xp: { increment: earnedXP },
        crown: { increment: crownIncrease },
        lastDone: new Date(),
      },
      create: {
        userId,
        lessonId,
        xp: earnedXP,
        crown: crownIncrease,
        lastDone: new Date(),
      },
    });

    // Update user stats
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        xp: { increment: earnedXP },
      },
    });

    // Create SRS cards for learned items (if they don't exist)
    for (const item of items) {
      const existingCard = await prisma.card.findFirst({
        where: {
          userId,
          vi: item.vi,
        },
      });

      if (!existingCard) {
        const cardData = createCard(
          userId,
          item.vi,
          item.en,
          item.phonetic,
          item.tags.join(',')
        );

        await prisma.card.create({
          data: cardData,
        });
      }
    }

    const response: ProgressCommitResponse = {
      xp: user.xp,
      hearts: user.hearts,
      crown: progress.crown,
      leveledUp: false, // TODO: Implement level system
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error committing progress:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
