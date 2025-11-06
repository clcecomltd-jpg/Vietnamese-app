'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Card as CardType, SRSGrade } from '@/lib/types';

export default function ReviewPage() {
  const router = useRouter();
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['review-queue'],
    queryFn: async () => {
      const res = await fetch('/api/review/queue');
      if (!res.ok) throw new Error('Failed to fetch review queue');
      return res.json() as Promise<{ cards: CardType[]; count: number }>;
    },
  });

  const gradeMutation = useMutation({
    mutationFn: async ({ cardId, grade }: { cardId: string; grade: SRSGrade }) => {
      const res = await fetch('/api/review/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, grade }),
      });
      if (!res.ok) throw new Error('Failed to grade review');
      return res.json();
    },
    onSuccess: () => {
      if (currentCardIndex < (data?.cards.length || 0) - 1) {
        setCurrentCardIndex(prev => prev + 1);
        setShowAnswer(false);
      } else {
        refetch();
      }
    },
  });

  const handleGrade = (grade: SRSGrade) => {
    const currentCard = data?.cards[currentCardIndex];
    if (!currentCard) return;
    gradeMutation.mutate({ cardId: currentCard.id, grade });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[--primary] mx-auto"></div>
          <p className="mt-4">Loading reviews...</p>
        </div>
      </div>
    );
  }

  if (!data?.cards.length) {
    return (
      <div className="min-h-screen bg-[--gray-100] flex items-center justify-center p-4">
        <Card className="text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-2">All caught up!</h2>
          <p className="text-[--gray-700] mb-6">No reviews due right now. Come back later!</p>
          <Button onClick={() => router.push('/learn')}>Back to Learning</Button>
        </Card>
      </div>
    );
  }

  const currentCard = data.cards[currentCardIndex];
  const progress = ((currentCardIndex + 1) / data.cards.length) * 100;

  return (
    <div className="min-h-screen bg-[--gray-100] flex flex-col">
      <header className="bg-white border-b-2 border-[--gray-200] p-4">
        <div className="container mx-auto max-w-2xl">
          <div className="flex items-center justify-between mb-2">
            <button onClick={() => router.push('/learn')} className="text-2xl">
              ✕
            </button>
            <h1 className="text-xl font-bold">Review Session</h1>
            <span className="text-sm text-[--gray-700]">
              {currentCardIndex + 1} / {data.cards.length}
            </span>
          </div>
          <div className="h-2 bg-[--gray-200] rounded-full overflow-hidden">
            <div
              className="h-full bg-[--secondary] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl min-h-[400px] flex flex-col justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold mb-4">{currentCard.vi}</div>
            {currentCard.phonetic && (
              <p className="text-[--gray-700] mb-4">/{currentCard.phonetic}/</p>
            )}

            {showAnswer ? (
              <div className="mt-8 p-6 bg-[--gray-100] rounded-xl">
                <p className="text-2xl font-bold mb-4">{currentCard.en}</p>
                {currentCard.tags && (
                  <p className="text-sm text-[--gray-700]">Tags: {currentCard.tags}</p>
                )}
              </div>
            ) : (
              <Button variant="outline" onClick={() => setShowAnswer(true)}>
                Show Answer
              </Button>
            )}
          </div>
        </Card>
      </main>

      {showAnswer && (
        <footer className="bg-white border-t-2 border-[--gray-200] p-4">
          <div className="container mx-auto max-w-2xl">
            <p className="text-center mb-4 font-bold">How well did you remember?</p>
            <div className="grid grid-cols-4 gap-2">
              <Button
                variant="danger"
                onClick={() => handleGrade('again')}
                disabled={gradeMutation.isPending}
              >
                Again
              </Button>
              <Button
                variant="outline"
                onClick={() => handleGrade('hard')}
                disabled={gradeMutation.isPending}
              >
                Hard
              </Button>
              <Button
                variant="primary"
                onClick={() => handleGrade('good')}
                disabled={gradeMutation.isPending}
              >
                Good
              </Button>
              <Button
                variant="success"
                onClick={() => handleGrade('easy')}
                disabled={gradeMutation.isPending}
              >
                Easy
              </Button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
