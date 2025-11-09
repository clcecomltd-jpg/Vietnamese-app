import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateQuestions } from '@/lib/exercise-engine';
import type { ExerciseItem, LessonStartResponse } from '@/lib/types';

const startLessonSchema = z.object({
  lessonId: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { lessonId } = startLessonSchema.parse(body);

    // Get lesson with items
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { Skill: true },
    });

    if (!lesson) {
      return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
    }

    // Parse items from JSON string
    const items: ExerciseItem[] = JSON.parse(lesson.items);

    // Generate questions
    const questions = generateQuestions(items);

    // Get user's hearts
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { hearts: true },
    });

    const response: LessonStartResponse = {
      lesson: {
        id: lesson.id,
        skillId: lesson.skillId,
        order: lesson.order,
        title: lesson.title,
        items,
      },
      questions,
      userHearts: user?.hearts || 5,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error starting lesson:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
