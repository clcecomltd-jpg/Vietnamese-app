'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';

interface Lesson {
  id: string;
  title: string;
  order: number;
  progress: {
    crown: number;
    xp: number;
    lastDone: Date | null;
  } | null;
}

interface Skill {
  id: string;
  slug: string;
  title: string;
  order: number;
  crownReq: number;
  Lessons: Lesson[];
}

export default function LearnPage() {
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: async () => {
      const res = await fetch('/api/skills');
      if (!res.ok) throw new Error('Failed to fetch skills');
      return res.json() as Promise<{ skills: Skill[] }>;
    },
  });

  const { data: userStats } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await fetch('/api/me');
      if (!res.ok) throw new Error('Failed to fetch user stats');
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[--primary] mx-auto"></div>
          <p className="mt-4 text-[--gray-700]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[--gray-100]">
      {/* Header */}
      <header className="bg-white border-b-2 border-[--gray-200] sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-[--primary]">🇻🇳 Vietnamese</h1>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🔥</span>
                <span className="font-bold text-[--warning]">{userStats?.streakDays || 0}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">⭐</span>
                <span className="font-bold text-[--secondary]">{userStats?.xp || 0}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl">❤️</span>
                <span className="font-bold text-[--error]">{userStats?.hearts || 5}</span>
              </div>
              <Button size="sm" variant="outline" onClick={() => router.push('/review')}>
                Review
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Your Learning Path</h2>
          <p className="text-[--gray-700]">Complete lessons to earn crowns and XP!</p>
        </div>

        {userStats && (
          <Card className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold">Daily Goal</h3>
              <span className="text-sm text-[--gray-700]">
                {userStats.xp || 0} / {userStats.dailyGoal} XP
              </span>
            </div>
            <ProgressBar progress={((userStats.xp || 0) / userStats.dailyGoal) * 100} color="success" />
          </Card>
        )}

        <div className="space-y-8">
          {data?.skills.map((skill) => (
            <div key={skill.id}>
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-[--primary] text-white flex items-center justify-center font-bold text-xl">
                  {skill.order}
                </div>
                <h3 className="ml-4 text-2xl font-bold">{skill.title}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-16">
                {skill.Lessons.map((lesson) => {
                  const crowns = lesson.progress?.crown || 0;
                  const maxCrowns = skill.crownReq;

                  return (
                    <Card key={lesson.id} hover onClick={() => router.push(`/lesson/${lesson.id}`)}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-bold text-lg mb-1">{lesson.title}</h4>
                          <div className="flex items-center space-x-1">
                            {Array.from({ length: maxCrowns }).map((_, i) => (
                              <span key={i} className={`text-xl ${i < crowns ? 'text-[--warning]' : 'text-[--gray-300]'}`}>
                                👑
                              </span>
                            ))}
                          </div>
                          {lesson.progress && (
                            <p className="text-sm text-[--gray-700] mt-1">{lesson.progress.xp} XP</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
