import { calculateNextReview, getDueCards, prioritizeCards } from '@/lib/srs';
import type { Card } from '@/lib/types';

describe('SRS Algorithm', () => {
  const baseCard: Card = {
    id: '1',
    userId: 'user1',
    vi: 'xin chào',
    en: 'hello',
    phonetic: 'sin chào',
    tags: 'greeting',
    ease: 2.5,
    interval: 0,
    due: new Date(),
    lapses: 0,
  };

  describe('calculateNextReview', () => {
    it('should reset interval on "again" grade', () => {
      const card = { ...baseCard, interval: 5 };
      const result = calculateNextReview(card, 'again');

      expect(result.interval).toBe(0);
      expect(result.lapses).toBe(1);
      expect(result.ease).toBeLessThan(2.5);
    });

    it('should increase interval on "good" grade', () => {
      const card = { ...baseCard, interval: 0 };
      const result = calculateNextReview(card, 'good');

      expect(result.interval).toBeGreaterThan(0);
    });

    it('should increase interval and ease on "easy" grade', () => {
      const card = { ...baseCard, interval: 3 };
      const result = calculateNextReview(card, 'easy');

      expect(result.interval).toBeGreaterThan(3);
      expect(result.ease).toBeGreaterThan(2.5);
    });

    it('should maintain ease bounds', () => {
      const card = { ...baseCard, ease: 1.3 };
      const result = calculateNextReview(card, 'again');

      expect(result.ease).toBeGreaterThanOrEqual(1.3);

      const highEaseCard = { ...baseCard, ease: 2.5 };
      const easyResult = calculateNextReview(highEaseCard, 'easy');

      expect(easyResult.ease).toBeLessThanOrEqual(2.5);
    });

    it('should set due date in the future', () => {
      const now = new Date();
      const result = calculateNextReview(baseCard, 'good');

      expect(result.due.getTime()).toBeGreaterThan(now.getTime());
    });
  });

  describe('getDueCards', () => {
    it('should return only cards due for review', () => {
      const now = new Date();
      const pastDue = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 1 day ago
      const future = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 1 day from now

      const cards: Card[] = [
        { ...baseCard, id: '1', due: pastDue },
        { ...baseCard, id: '2', due: future },
        { ...baseCard, id: '3', due: now },
      ];

      const dueCards = getDueCards(cards);

      expect(dueCards.length).toBe(2); // Only cards 1 and 3
      expect(dueCards.find((c) => c.id === '2')).toBeUndefined();
    });

    it('should sort cards by due date', () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

      const cards: Card[] = [
        { ...baseCard, id: '1', due: now },
        { ...baseCard, id: '2', due: twoDaysAgo },
        { ...baseCard, id: '3', due: yesterday },
      ];

      const dueCards = getDueCards(cards);

      expect(dueCards[0].id).toBe('2'); // Most overdue first
      expect(dueCards[1].id).toBe('3');
      expect(dueCards[2].id).toBe('1');
    });
  });

  describe('prioritizeCards', () => {
    it('should prioritize by due date first', () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const cards: Card[] = [
        { ...baseCard, id: '1', due: now, lapses: 5 },
        { ...baseCard, id: '2', due: yesterday, lapses: 0 },
      ];

      const prioritized = prioritizeCards(cards);

      expect(prioritized[0].id).toBe('2'); // Earlier due date
    });

    it('should prioritize by lapses when due dates are equal', () => {
      const now = new Date();

      const cards: Card[] = [
        { ...baseCard, id: '1', due: now, lapses: 0 },
        { ...baseCard, id: '2', due: now, lapses: 3 },
      ];

      const prioritized = prioritizeCards(cards);

      expect(prioritized[0].id).toBe('2'); // More lapses = higher priority
    });
  });
});
