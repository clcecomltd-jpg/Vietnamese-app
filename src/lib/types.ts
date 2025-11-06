// Exercise item types
export type ExerciseType =
  | 'mcq'
  | 'translate_en_vi'
  | 'translate_vi_en'
  | 'listen_and_type'
  | 'reorder'
  | 'fill_blanks'
  | 'speak';

export type ItemType = 'word' | 'phrase' | 'sentence';

export interface ExerciseItem {
  vi: string;
  en: string;
  phonetic?: string;
  audio?: string;
  hints: string[];
  tags: string[];
  type: ItemType;
}

export interface ExerciseQuestion {
  id: string;
  type: ExerciseType;
  item: ExerciseItem;
  choices?: string[]; // For MCQ and reorder
  correctAnswer: string;
}

// Lesson types
export interface Lesson {
  id: string;
  skillId: string;
  order: number;
  title: string;
  items: ExerciseItem[];
}

export interface Skill {
  id: string;
  slug: string;
  title: string;
  order: number;
  crownReq: number;
  lessons: Lesson[];
}

// Progress types
export interface Progress {
  id: string;
  userId: string;
  lessonId: string;
  crown: number;
  xp: number;
  lastDone: Date | null;
}

// User types
export interface User {
  id: string;
  email: string;
  createdAt: Date;
  streakDays: number;
  xp: number;
  dailyGoal: number;
  hearts: number;
}

// SRS Card types
export interface Card {
  id: string;
  userId: string;
  vi: string;
  en: string;
  phonetic?: string;
  tags?: string;
  ease: number;
  interval: number;
  due: Date;
  lapses: number;
}

export type SRSGrade = 'again' | 'hard' | 'good' | 'easy';

export interface SRSReview {
  card: Card;
  grade: SRSGrade;
}

// Gamification types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  xpReward: number;
  completed: boolean;
}

// API Response types
export interface LessonStartResponse {
  lesson: Lesson;
  questions: ExerciseQuestion[];
  userHearts: number;
}

export interface GradeResponse {
  correct: boolean;
  hint?: string;
  explanation?: string;
  correctAnswer: string;
  userAnswer: string;
}

export interface ProgressCommitResponse {
  xp: number;
  hearts: number;
  crown: number;
  leveledUp: boolean;
}

export interface ReviewQueueResponse {
  cards: Card[];
  count: number;
}

export interface UserStatsResponse {
  user: User;
  streakDays: number;
  xp: number;
  dailyGoal: number;
  hearts: number;
  dailyQuests: DailyQuest[];
}
