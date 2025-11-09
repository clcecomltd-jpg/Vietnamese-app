import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateNextReview } from '@/lib/srs';
import type { Card, SRSGrade } from '@/lib/types';

const gradeReviewSchema = z.object({
  cardId: z.string(),
  grade: z.enum(['again', 'hard', 'good', 'easy']),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { cardId, grade } = gradeReviewSchema.parse(body);

    const userId = session.user.id;

    // Get the card
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        userId,
      },
    });

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 });
    }

    // Calculate next review
    const cardWithDate = {
      ...card,
      due: new Date(card.due),
    } as Card;
    const update = calculateNextReview(cardWithDate, grade as SRSGrade);

    // Update the card
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        ease: update.ease,
        interval: update.interval,
        due: update.due,
        lapses: update.lapses,
      },
    });

    // Award XP for reviews
    let xp = 0;
    if (grade === 'easy') xp = 5;
    else if (grade === 'good') xp = 3;
    else if (grade === 'hard') xp = 2;

    if (xp > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: { xp: { increment: xp } },
      });
    }

    return NextResponse.json({
      success: true,
      card: updatedCard,
      xp,
    });
  } catch (error) {
    console.error('Error grading review:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
