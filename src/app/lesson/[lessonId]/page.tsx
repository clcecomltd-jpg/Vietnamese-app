'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Card } from '@/components/ui/Card';
import type { ExerciseQuestion, LessonStartResponse, GradeResponse } from '@/lib/types';

export default function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = use(params);
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [lastGrade, setLastGrade] = useState<GradeResponse | null>(null);
  const [earnedXP, setEarnedXP] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const { data: lessonData, isLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const res = await fetch('/api/lesson/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId }),
      });
      if (!res.ok) throw new Error('Failed to start lesson');
      return res.json() as Promise<LessonStartResponse>;
    },
  });

  const gradeMutation = useMutation({
    mutationFn: async ({ question, answer }: { question: ExerciseQuestion; answer: string }) => {
      const res = await fetch('/api/lesson/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, userAnswer: answer }),
      });
      if (!res.ok) throw new Error('Failed to grade answer');
      return res.json() as Promise<GradeResponse>;
    },
    onSuccess: (data) => {
      setLastGrade(data);
      if (data.correct) {
        setFeedbackState('correct');
        setEarnedXP(prev => prev + 10);
        setCorrectCount(prev => prev + 1);
        playTTS(currentQuestion?.item.vi || '');
      } else {
        setFeedbackState('incorrect');
      }
    },
  });

  const commitProgressMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/progress/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          earnedXP,
          correctAnswers: correctCount,
          totalQuestions: lessonData?.questions.length || 0,
          items: lessonData?.lesson.items || [],
        }),
      });
      if (!res.ok) throw new Error('Failed to commit progress');
      return res.json();
    },
    onSuccess: () => {
      router.push('/learn');
    },
  });

  const currentQuestion = lessonData?.questions[currentQuestionIndex];
  const progress = lessonData ? ((currentQuestionIndex + 1) / lessonData.questions.length) * 100 : 0;

  const playTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSubmit = () => {
    if (!currentQuestion || !userAnswer.trim()) return;
    gradeMutation.mutate({ question: currentQuestion, answer: userAnswer });
  };

  const handleNext = () => {
    if (currentQuestionIndex < (lessonData?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer('');
      setFeedbackState('idle');
      setLastGrade(null);
    } else {
      commitProgressMutation.mutate();
    }
  };

  const handleChoiceClick = (choice: string) => {
    setUserAnswer(choice);
  };

  useEffect(() => {
    if (currentQuestion?.type === 'listen_and_type') {
      playTTS(currentQuestion.item.vi);
    }
  }, [currentQuestion]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[--primary] mx-auto"></div>
          <p className="mt-4">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lessonData) return null;

  const renderQuestion = () => {
    if (!currentQuestion) return null;

    const { type, item, choices } = currentQuestion;

    switch (type) {
      case 'mcq':
        const prompt = userAnswer === item.vi ? item.en : item.vi;
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">{prompt}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {choices?.map((choice) => (
                <Button
                  key={choice}
                  variant={userAnswer === choice ? 'primary' : 'outline'}
                  onClick={() => handleChoiceClick(choice)}
                  className="py-6 text-lg"
                  disabled={feedbackState !== 'idle'}
                >
                  {choice}
                </Button>
              ))}
            </div>
          </div>
        );

      case 'translate_en_vi':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Translate to Vietnamese</h2>
            <p className="text-xl mb-6 text-center">{item.en}</p>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[--gray-200] rounded-xl focus:border-[--primary] focus:outline-none text-lg"
              placeholder="Type your answer..."
              disabled={feedbackState !== 'idle'}
              autoFocus
            />
          </div>
        );

      case 'translate_vi_en':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Translate to English</h2>
            <div className="flex items-center justify-center mb-6">
              <p className="text-xl mr-4">{item.vi}</p>
              <button
                onClick={() => playTTS(item.vi)}
                className="text-3xl hover:scale-110 transition-transform"
                aria-label="Play audio"
              >
                🔊
              </button>
            </div>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[--gray-200] rounded-xl focus:border-[--primary] focus:outline-none text-lg"
              placeholder="Type your answer..."
              disabled={feedbackState !== 'idle'}
              autoFocus
            />
          </div>
        );

      case 'listen_and_type':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Type what you hear</h2>
            <button
              onClick={() => playTTS(item.vi)}
              className="mx-auto block mb-6 text-6xl hover:scale-110 transition-transform"
              aria-label="Play audio"
            >
              🔊
            </button>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="w-full px-4 py-3 border-2 border-[--gray-200] rounded-xl focus:border-[--primary] focus:outline-none text-lg"
              placeholder="Type what you hear..."
              disabled={feedbackState !== 'idle'}
              autoFocus
            />
          </div>
        );

      default:
        return <p>Unsupported question type</p>;
    }
  };

  return (
    <div className="min-h-screen bg-[--gray-100] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b-2 border-[--gray-200] p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => router.push('/learn')} className="text-2xl">
              ✕
            </button>
            <div className="flex-1 mx-4">
              <ProgressBar progress={progress} color="success" height="lg" />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">❤️</span>
              <span className="font-bold">{lessonData.userHearts}</span>
            </div>
          </div>
          <p className="text-sm text-[--gray-700] text-center">
            Question {currentQuestionIndex + 1} of {lessonData.questions.length}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          {feedbackState === 'idle' ? (
            <div>{renderQuestion()}</div>
          ) : (
            <div className="text-center">
              <div className={`text-6xl mb-4 ${feedbackState === 'correct' ? 'text-[--success]' : 'text-[--error]'}`}>
                {feedbackState === 'correct' ? '✓' : '✗'}
              </div>
              <h3 className={`text-2xl font-bold mb-4 ${feedbackState === 'correct' ? 'text-[--success]' : 'text-[--error]'}`}>
                {feedbackState === 'correct' ? 'Correct!' : 'Incorrect'}
              </h3>
              {lastGrade && (
                <div className="space-y-2">
                  <p className="text-lg">
                    <strong>Correct answer:</strong> {lastGrade.correctAnswer}
                  </p>
                  {lastGrade.hint && (
                    <p className="text-[--secondary]">
                      <strong>Hint:</strong> {lastGrade.hint}
                    </p>
                  )}
                  {lastGrade.explanation && <p className="text-[--gray-700]">{lastGrade.explanation}</p>}
                  {feedbackState === 'correct' && <p className="text-[--primary] font-bold">+10 XP</p>}
                </div>
              )}
            </div>
          )}
        </Card>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-[--gray-200] p-4">
        <div className="container mx-auto max-w-2xl">
          {feedbackState === 'idle' ? (
            <Button
              fullWidth
              onClick={handleSubmit}
              disabled={!userAnswer.trim() || gradeMutation.isPending}
            >
              {gradeMutation.isPending ? 'Checking...' : 'Check'}
            </Button>
          ) : (
            <Button
              fullWidth
              variant={feedbackState === 'correct' ? 'success' : 'primary'}
              onClick={handleNext}
              disabled={commitProgressMutation.isPending}
            >
              {currentQuestionIndex < lessonData.questions.length - 1
                ? 'Continue'
                : commitProgressMutation.isPending
                ? 'Finishing...'
                : 'Finish'}
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
