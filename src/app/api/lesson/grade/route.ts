import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { gradeAnswer } from '@/lib/exercise-engine';
import type { ExerciseQuestion, GradeResponse } from '@/lib/types';

const gradeSchema = z.object({
  question: z.object({
    id: z.string(),
    type: z.enum(['mcq', 'translate_en_vi', 'translate_vi_en', 'listen_and_type', 'reorder', 'fill_blanks', 'speak']),
    item: z.object({
      vi: z.string(),
      en: z.string(),
      phonetic: z.string().optional(),
      audio: z.string().optional(),
      hints: z.array(z.string()),
      tags: z.array(z.string()),
      type: z.enum(['word', 'phrase', 'sentence']),
    }),
    correctAnswer: z.string(),
    choices: z.array(z.string()).optional(),
  }),
  userAnswer: z.string(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { question, userAnswer } = gradeSchema.parse(body);

    // Grade the answer
    const result: GradeResponse = gradeAnswer(question as ExerciseQuestion, userAnswer);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error grading answer:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
