import type { Card, SRSGrade } from './types';

/**
 * SM-2 based Spaced Repetition System
 * https://www.supermemo.com/en/archives1990-2015/english/ol/sm2
 */

export interface SRSUpdate {
  ease: number;
  interval: number;
  due: Date;
  lapses: number;
}

/**
 * Calculate next review date and update card parameters based on grade
 */
export function calculateNextReview(card: Card, grade: SRSGrade): SRSUpdate {
  let { ease, interval, lapses } = card;

  // Update ease factor based on grade
  switch (grade) {
    case 'again':
      // Failed - reset interval, increase lapses, decrease ease
      interval = 0;
      lapses += 1;
      ease = Math.max(1.3, ease - 0.2);
      break;

    case 'hard':
      // Hard - small interval increase, slight ease decrease
      interval = Math.max(1, Math.floor(interval * 1.2));
      ease = Math.max(1.3, ease - 0.15);
      break;

    case 'good':
      // Good - normal progression
      if (interval === 0) {
        interval = 1;
      } else if (interval === 1) {
        interval = 3;
      } else {
        interval = Math.floor(interval * ease);
      }
      break;

    case 'easy':
      // Easy - larger interval increase, ease increase
      if (interval === 0) {
        interval = 3;
      } else {
        interval = Math.floor(interval * ease * 1.3);
      }
      ease = Math.min(2.5, ease + 0.15);
      break;
  }

  // Calculate due date
  const due = new Date();
  due.setDate(due.getDate() + interval);

  return {
    ease,
    interval,
    due,
    lapses,
  };
}

/**
 * Get cards due for review
 */
export function getDueCards(cards: Card[]): Card[] {
  const now = new Date();
  return cards
    .filter((card) => new Date(card.due) <= now)
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
}

/**
 * Create a new card from a learned item
 */
export function createCard(
  userId: string,
  vi: string,
  en: string,
  phonetic?: string,
  tags?: string
): Omit<Card, 'id'> {
  return {
    userId,
    vi,
    en,
    phonetic,
    tags,
    ease: 2.5,
    interval: 0,
    due: new Date(),
    lapses: 0,
  };
}

/**
 * Calculate retention rate for a card
 */
export function calculateRetention(card: Card): number {
  const totalReviews = card.interval > 0 ? Math.log(card.interval + 1) : 1;
  const successRate = Math.max(0, totalReviews - card.lapses) / totalReviews;
  return Math.round(successRate * 100);
}

/**
 * Get recommended daily review count
 */
export function getRecommendedDailyReviews(totalCards: number): number {
  // Aim for reviewing all cards over a 30-day period
  return Math.max(10, Math.ceil(totalCards / 30));
}

/**
 * Prioritize cards for review
 * Returns cards sorted by priority (most urgent first)
 */
export function prioritizeCards(cards: Card[]): Card[] {
  return cards.sort((a, b) => {
    // First, sort by due date
    const dueDiff = new Date(a.due).getTime() - new Date(b.due).getTime();
    if (dueDiff !== 0) return dueDiff;

    // Then by lapses (more lapses = higher priority)
    const lapseDiff = b.lapses - a.lapses;
    if (lapseDiff !== 0) return lapseDiff;

    // Finally by ease (lower ease = higher priority)
    return a.ease - b.ease;
  });
}
