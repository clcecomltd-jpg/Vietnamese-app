import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getDueCards, prioritizeCards } from '@/lib/srs';
import type { ReviewQueueResponse, Card } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    // Get all user cards
    const allCards = await prisma.card.findMany({
      where: { userId },
    });

    // Convert to Card type and filter due cards
    const cards: Card[] = allCards.map((card: any) => ({
      ...card,
      due: new Date(card.due),
    }));

    const dueCards = getDueCards(cards);
    const prioritized = prioritizeCards(dueCards);

    // Limit to 20 cards per session
    const sessionCards = prioritized.slice(0, 20);

    const response: ReviewQueueResponse = {
      cards: sessionCards,
      count: sessionCards.length,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching review queue:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
