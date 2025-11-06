import { type ClassValue, clsx } from 'clsx';

/**
 * Utility function for merging Tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Normalize a string for comparison (lowercase, trim, normalize punctuation)
 */
export function normalizeForComparison(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:"""'']/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Remove Vietnamese diacritics from a string
 * Used for "close match" checking while still encouraging correct accent usage
 */
export function removeDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/**
 * Compare two strings with optional diacritics tolerance
 */
export function compareAnswers(
  userAnswer: string,
  correctAnswer: string,
  tolerateDiacritics = false
): { exact: boolean; close: boolean } {
  const normalizedUser = normalizeForComparison(userAnswer);
  const normalizedCorrect = normalizeForComparison(correctAnswer);

  const exact = normalizedUser === normalizedCorrect;

  if (exact) {
    return { exact: true, close: true };
  }

  if (tolerateDiacritics) {
    const userNoDiacritics = removeDiacritics(normalizedUser);
    const correctNoDiacritics = removeDiacritics(normalizedCorrect);
    const close = userNoDiacritics === correctNoDiacritics;
    return { exact: false, close };
  }

  return { exact: false, close: false };
}

/**
 * Get tone mark name from Vietnamese character
 */
export function getToneName(char: string): string {
  const toneMap: { [key: string]: string } = {
    á: 'sắc (rising)',
    à: 'huyền (falling)',
    ả: 'hỏi (asking)',
    ã: 'ngã (tumbling)',
    ạ: 'nặng (heavy)',
    é: 'sắc (rising)',
    è: 'huyền (falling)',
    ẻ: 'hỏi (asking)',
    ẽ: 'ngã (tumbling)',
    ẹ: 'nặng (heavy)',
    ế: 'sắc (rising)',
    ề: 'huyền (falling)',
    ể: 'hỏi (asking)',
    ễ: 'ngã (tumbling)',
    ệ: 'nặng (heavy)',
    í: 'sắc (rising)',
    ì: 'huyền (falling)',
    ỉ: 'hỏi (asking)',
    ĩ: 'ngã (tumbling)',
    ị: 'nặng (heavy)',
    ó: 'sắc (rising)',
    ò: 'huyền (falling)',
    ỏ: 'hỏi (asking)',
    õ: 'ngã (tumbling)',
    ọ: 'nặng (heavy)',
    ố: 'sắc (rising)',
    ồ: 'huyền (falling)',
    ổ: 'hỏi (asking)',
    ỗ: 'ngã (tumbling)',
    ộ: 'nặng (heavy)',
    ớ: 'sắc (rising)',
    ờ: 'huyền (falling)',
    ở: 'hỏi (asking)',
    ỡ: 'ngã (tumbling)',
    ợ: 'nặng (heavy)',
    ú: 'sắc (rising)',
    ù: 'huyền (falling)',
    ủ: 'hỏi (asking)',
    ũ: 'ngã (tumbling)',
    ụ: 'nặng (heavy)',
    ứ: 'sắc (rising)',
    ừ: 'huyền (falling)',
    ử: 'hỏi (asking)',
    ữ: 'ngã (tumbling)',
    ự: 'nặng (heavy)',
    ý: 'sắc (rising)',
    ỳ: 'huyền (falling)',
    ỷ: 'hỏi (asking)',
    ỹ: 'ngã (tumbling)',
    ỵ: 'nặng (heavy)',
  };

  return toneMap[char] || 'no tone';
}

/**
 * Find differences between user answer and correct answer
 * Returns positions where characters differ
 */
export function findDifferences(
  userAnswer: string,
  correctAnswer: string
): number[] {
  const differences: number[] = [];
  const maxLen = Math.max(userAnswer.length, correctAnswer.length);

  for (let i = 0; i < maxLen; i++) {
    if (userAnswer[i] !== correctAnswer[i]) {
      differences.push(i);
    }
  }

  return differences;
}

/**
 * Format XP number with commas
 */
export function formatXP(xp: number): string {
  return xp.toLocaleString();
}

/**
 * Get streak flame emoji based on streak days
 */
export function getStreakEmoji(streakDays: number): string {
  if (streakDays === 0) return '🔥';
  if (streakDays < 7) return '🔥';
  if (streakDays < 30) return '🔥🔥';
  if (streakDays < 100) return '🔥🔥🔥';
  return '🔥🔥🔥🔥';
}

/**
 * Calculate progress percentage
 */
export function calculateProgress(current: number, total: number): number {
  if (total === 0) return 0;
  return Math.min(Math.round((current / total) * 100), 100);
}

/**
 * Shuffle array (Fisher-Yates algorithm)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Generate random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}
