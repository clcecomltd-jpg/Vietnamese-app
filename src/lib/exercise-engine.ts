import type { ExerciseItem, ExerciseQuestion, ExerciseType, GradeResponse } from './types';
import { compareAnswers, findDifferences, getToneName, generateId, shuffleArray } from './utils';

/**
 * Generate exercise questions from lesson items
 */
export function generateQuestions(items: ExerciseItem[]): ExerciseQuestion[] {
  const questions: ExerciseQuestion[] = [];

  items.forEach((item) => {
    // Vary exercise types based on item type
    const exerciseTypes = getExerciseTypesForItem(item);
    const exerciseType = exerciseTypes[Math.floor(Math.random() * exerciseTypes.length)];

    questions.push({
      id: generateId(),
      type: exerciseType,
      item,
      correctAnswer: getCorrectAnswer(item, exerciseType),
      choices: exerciseType === 'mcq' ? generateChoices(item, items, exerciseType) : undefined,
    });
  });

  return shuffleArray(questions);
}

/**
 * Get appropriate exercise types for an item based on its type
 */
function getExerciseTypesForItem(item: ExerciseItem): ExerciseType[] {
  const types: ExerciseType[] = ['mcq', 'translate_en_vi', 'translate_vi_en'];

  // Add listen exercises if audio is available
  if (item.audio) {
    types.push('listen_and_type');
  }

  // Add reorder for phrases and sentences
  if (item.type === 'phrase' || item.type === 'sentence') {
    types.push('reorder');
  }

  // Speech recognition (feature-flagged)
  if (process.env.NEXT_PUBLIC_ENABLE_SPEECH_RECOGNITION === 'true') {
    types.push('speak');
  }

  return types;
}

/**
 * Get the correct answer based on exercise type
 */
function getCorrectAnswer(item: ExerciseItem, type: ExerciseType): string {
  switch (type) {
    case 'translate_en_vi':
    case 'listen_and_type':
    case 'speak':
      return item.vi;
    case 'translate_vi_en':
      return item.en;
    case 'mcq':
      // For MCQ, randomly choose VI or EN as the question
      return Math.random() > 0.5 ? item.vi : item.en;
    case 'reorder':
      return item.vi;
    case 'fill_blanks':
      return item.vi;
    default:
      return item.vi;
  }
}

/**
 * Generate multiple choice options
 */
function generateChoices(
  correctItem: ExerciseItem,
  allItems: ExerciseItem[],
  exerciseType: ExerciseType
): string[] {
  const correctAnswer = getCorrectAnswer(correctItem, exerciseType);
  const isVietnamese = correctAnswer === correctItem.vi;

  // Get other items as wrong answers
  const otherItems = allItems.filter((item) => item !== correctItem);
  const wrongAnswers = shuffleArray(otherItems)
    .slice(0, 3)
    .map((item) => (isVietnamese ? item.vi : item.en));

  // Ensure we have 4 unique choices
  const choices = [correctAnswer, ...wrongAnswers].slice(0, 4);
  return shuffleArray(choices);
}

/**
 * Grade a user's answer
 */
export function gradeAnswer(
  question: ExerciseQuestion,
  userAnswer: string
): GradeResponse {
  const { correctAnswer, type, item } = question;

  // For MCQ, exact match required
  if (type === 'mcq') {
    const correct = userAnswer === correctAnswer;
    return {
      correct,
      correctAnswer,
      userAnswer,
      explanation: correct ? undefined : `The correct answer is: ${correctAnswer}`,
    };
  }

  // For typed answers, allow close matches with hints
  const comparison = compareAnswers(userAnswer, correctAnswer, true);

  if (comparison.exact) {
    return {
      correct: true,
      correctAnswer,
      userAnswer,
    };
  }

  // If close but not exact (missing diacritics)
  if (comparison.close && !comparison.exact) {
    const differences = findDifferences(userAnswer.toLowerCase(), correctAnswer.toLowerCase());
    const hints: string[] = [];

    // Find which characters have wrong tones
    differences.forEach((pos) => {
      const userChar = userAnswer[pos] || '';
      const correctChar = correctAnswer[pos] || '';
      const toneName = getToneName(correctChar);
      if (toneName !== 'no tone') {
        hints.push(`Position ${pos + 1}: '${correctChar}' has tone ${toneName}`);
      }
    });

    return {
      correct: false,
      correctAnswer,
      userAnswer,
      hint: hints.length > 0 ? hints[0] : 'Check your tone marks',
      explanation: 'Your answer is close, but the tone marks are not correct.',
    };
  }

  // Completely wrong
  return {
    correct: false,
    correctAnswer,
    userAnswer,
    hint: item.hints[0] || 'Try again!',
    explanation: `The correct answer is: ${correctAnswer}`,
  };
}

/**
 * Calculate XP earned for a correct answer
 */
export function calculateXP(question: ExerciseQuestion, correct: boolean): number {
  if (!correct) return 0;

  // Base XP
  let xp = 10;

  // Bonus for harder exercise types
  if (question.type === 'translate_vi_en' || question.type === 'translate_en_vi') {
    xp += 5;
  }
  if (question.type === 'speak') {
    xp += 10;
  }

  return xp;
}

/**
 * Determine if hearts should be deducted
 */
export function shouldDeductHeart(attempts: number, teachMode: boolean): boolean {
  if (teachMode && attempts === 1) {
    return false; // First attempt in teach mode doesn't deduct hearts
  }
  return true;
}
