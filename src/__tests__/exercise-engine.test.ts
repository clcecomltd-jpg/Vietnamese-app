import { gradeAnswer, calculateXP } from '@/lib/exercise-engine';
import type { ExerciseQuestion, ExerciseItem } from '@/lib/types';

describe('Exercise Engine', () => {
  const sampleItem: ExerciseItem = {
    vi: 'xin chào',
    en: 'hello',
    phonetic: 'sin chào',
    audio: '/audio/xin-chao.mp3',
    hints: ['xin = polite', 'chào = greet'],
    tags: ['greeting'],
    type: 'phrase',
  };

  describe('gradeAnswer', () => {
    it('should mark exact answers as correct', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'translate_en_vi',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const result = gradeAnswer(question, 'xin chào');
      expect(result.correct).toBe(true);
    });

    it('should handle case-insensitive matching', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'translate_en_vi',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const result = gradeAnswer(question, 'Xin Chào');
      expect(result.correct).toBe(true);
    });

    it('should provide hints for close matches with wrong tones', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'translate_en_vi',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const result = gradeAnswer(question, 'xin chao');
      expect(result.correct).toBe(false);
      expect(result.hint).toBeDefined();
    });

    it('should mark wrong answers as incorrect', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'translate_en_vi',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const result = gradeAnswer(question, 'tạm biệt');
      expect(result.correct).toBe(false);
    });

    it('should handle MCQ questions', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'mcq',
        item: sampleItem,
        correctAnswer: 'hello',
        choices: ['hello', 'goodbye', 'thank you', 'please'],
      };

      const correctResult = gradeAnswer(question, 'hello');
      expect(correctResult.correct).toBe(true);

      const incorrectResult = gradeAnswer(question, 'goodbye');
      expect(incorrectResult.correct).toBe(false);
    });
  });

  describe('calculateXP', () => {
    it('should return 0 XP for incorrect answers', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'mcq',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const xp = calculateXP(question, false);
      expect(xp).toBe(0);
    });

    it('should return base XP for correct MCQ answers', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'mcq',
        item: sampleItem,
        correctAnswer: 'xin chào',
      };

      const xp = calculateXP(question, true);
      expect(xp).toBeGreaterThan(0);
    });

    it('should return bonus XP for translation exercises', () => {
      const question: ExerciseQuestion = {
        id: '1',
        type: 'translate_vi_en',
        item: sampleItem,
        correctAnswer: 'hello',
      };

      const xp = calculateXP(question, true);
      expect(xp).toBeGreaterThanOrEqual(15); // Base 10 + 5 bonus
    });
  });
});
