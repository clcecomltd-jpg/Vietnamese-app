# Architecture Documentation

## System Overview

The Vietnamese Learning App is a full-stack web application built with Next.js, following a clean architecture pattern with clear separation between presentation, business logic, and data layers.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (Browser)                         │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │ React UI   │  │ React Query  │  │ TTS/Speech API   │    │
│  └────────────┘  └──────────────┘  └──────────────────┘    │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/JSON
┌────────────────────────────┴────────────────────────────────┐
│               Next.js Server (API Routes)                    │
│  ┌────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │ Auth       │  │ Lesson API   │  │  Review API      │    │
│  │ (NextAuth) │  │ (Grade/Start)│  │  (SRS Queue)     │    │
│  └────────────┘  └──────────────┘  └──────────────────┘    │
└────────────────────────────┬────────────────────────────────┘
                             │ Prisma ORM
┌────────────────────────────┴────────────────────────────────┐
│                   Database (SQLite/Postgres)                 │
│     User | Skill | Lesson | Progress | Card                 │
└──────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/         # NextAuth endpoints
│   │   ├── lesson/       # Lesson operations
│   │   ├── progress/     # Progress tracking
│   │   ├── review/       # SRS review
│   │   ├── skills/       # Skill/lesson data
│   │   └── me/           # User stats
│   ├── learn/            # Main learning path
│   ├── lesson/[id]/      # Lesson runner
│   ├── review/           # SRS review page
│   ├── login/            # Authentication
│   └── settings/         # User settings
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── providers.tsx     # React Query provider
├── lib/                   # Business logic
│   ├── types.ts          # TypeScript definitions
│   ├── utils.ts          # Utility functions
│   ├── exercise-engine.ts # Exercise generation/grading
│   ├── srs.ts            # Spaced repetition algorithm
│   ├── auth.ts           # NextAuth config
│   └── prisma.ts         # Prisma client singleton
└── __tests__/            # Unit tests
```

## Core Modules

### 1. Exercise Engine (`lib/exercise-engine.ts`)

Responsible for generating questions and grading answers.

**Key Functions:**
- `generateQuestions(items)` - Creates varied exercises from lesson items
- `gradeAnswer(question, userAnswer)` - Validates and provides feedback
- `calculateXP(question, correct)` - Awards points based on difficulty

**Exercise Types:**
- MCQ: Multiple choice (VI↔EN)
- Translate EN→VI: Type Vietnamese translation
- Translate VI→EN: Type English translation
- Listen and Type: Dictation with TTS
- Reorder: Sentence construction (future)
- Speak: Pronunciation check (feature-flagged)

**Grading Logic:**
1. Exact match check (case-insensitive)
2. Diacritics-tolerant comparison (close match)
3. Hint generation for tone errors
4. Feedback with explanations

### 2. Spaced Repetition System (`lib/srs.ts`)

Implements SM-2 algorithm variant for optimal review scheduling.

**Key Functions:**
- `calculateNextReview(card, grade)` - Updates interval and ease
- `getDueCards(cards)` - Filters cards needing review
- `prioritizeCards(cards)` - Sorts by urgency

**Algorithm:**
```
Initial: ease = 2.5, interval = 0

On grade:
  - Again: interval = 0, ease -= 0.2, lapses++
  - Hard:  interval *= 1.2, ease -= 0.15
  - Good:  interval *= ease (or 1→3→...)
  - Easy:  interval *= ease * 1.3, ease += 0.15

Due date = now + interval (days)
```

**Ease Bounds:** [1.3, 2.5]

### 3. Data Flow

#### Lesson Flow
```
1. User clicks lesson → API: POST /api/lesson/start
2. Server generates questions → Returns lesson + questions
3. User answers → API: POST /api/lesson/grade
4. Server validates → Returns correct/incorrect + hints
5. Lesson complete → API: POST /api/progress/commit
6. Server updates XP, crowns, creates SRS cards
```

#### Review Flow
```
1. User starts review → API: GET /api/review/queue
2. Server finds due cards → Returns prioritized cards
3. User grades recall → API: POST /api/review/grade
4. Server updates intervals → Returns next card
```

## Data Models

### User
- Profile: email, xp, streakDays, dailyGoal, hearts
- Relationships: Progress[], Card[]

### Skill
- Metadata: slug, title, order, crownReq
- Relationships: Lesson[]

### Lesson
- Content: title, order, items (JSON)
- Relationships: Skill, Progress[]

### Progress
- Tracking: crown, xp, lastDone
- Relationships: User, Lesson
- Constraint: Unique(userId, lessonId)

### Card
- Content: vi, en, phonetic, tags
- SRS: ease, interval, due, lapses
- Relationships: User

## API Endpoints

### Authentication
- `POST /api/auth/[...nextauth]` - NextAuth handlers (GET/POST)

### Lessons
- `POST /api/lesson/start` - Start a lesson
  - Body: `{ lessonId }`
  - Returns: `{ lesson, questions, userHearts }`

- `POST /api/lesson/grade` - Grade an answer
  - Body: `{ question, userAnswer }`
  - Returns: `{ correct, hint?, explanation?, correctAnswer }`

### Progress
- `POST /api/progress/commit` - Save lesson progress
  - Body: `{ lessonId, earnedXP, correctAnswers, totalQuestions, items }`
  - Returns: `{ xp, hearts, crown, leveledUp }`

### Reviews
- `GET /api/review/queue` - Get due cards
  - Returns: `{ cards[], count }`

- `POST /api/review/grade` - Update card after review
  - Body: `{ cardId, grade }`
  - Returns: `{ success, card, xp }`

### User
- `GET /api/me` - Get user stats
  - Returns: `{ user, streakDays, xp, dailyGoal, hearts, dailyQuests[] }`

- `GET /api/skills` - Get all skills with progress
  - Returns: `{ skills[] }` (includes user progress per lesson)

## State Management

### React Query

Used for server state management with automatic caching.

**Query Keys:**
- `['skills']` - All skills with lessons
- `['lesson', lessonId]` - Lesson data
- `['review-queue']` - Due SRS cards
- `['me']` - User stats

**Mutations:**
- Lesson grading
- Progress commits
- Review grading

**Configuration:**
```typescript
{
  staleTime: 60000, // 1 minute
  refetchOnWindowFocus: false
}
```

### Local State

Component-level state for UI interactions:
- Form inputs (answers, selections)
- Feedback states (correct/incorrect)
- Progress counters (XP, current question)

## Audio/TTS

Uses Web Speech API for Vietnamese pronunciation:

```typescript
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'vi-VN';
utterance.rate = 0.9;
window.speechSynthesis.speak(utterance);
```

Fallback: Audio files in `/public/audio/` (currently stub files).

## Vietnamese Language Support

### Diacritics Handling

**6 Tones:**
- `sắc` (á) - rising
- `huyền` (à) - falling
- `hỏi` (ả) - asking
- `ngã` (ã) - tumbling
- `nặng` (ạ) - heavy
- `ngang` (a) - level

**Normalization:**
```typescript
// Remove diacritics for "close match"
str.normalize('NFD')
   .replace(/[\u0300-\u036f]/g, '')
   .replace(/đ/g, 'd')
```

**Comparison Strategy:**
1. Exact match (with tones) → ✓ Correct
2. Close match (wrong tones) → ⚠️ Hint
3. Different text → ✗ Incorrect

## Gamification System

### XP Rewards
- MCQ correct: 10 XP
- Translation correct: 15 XP
- Review Good: 3 XP
- Review Easy: 5 XP

### Hearts (Lives)
- Start with 5 hearts
- Lose 1 per incorrect answer
- Regenerate over time (not implemented)

### Crowns
- Progress levels per skill (0-3)
- Earned based on lesson accuracy:
  - 90%+ → +1 crown
  - 70-89% → +0.5 crown

### Streaks
- Consecutive days of learning
- Displayed with 🔥 emoji
- Reset if a day is missed (not implemented)

### Daily Quests
- Complete 1 lesson → +10 XP
- Earn daily goal XP → +20 XP
- Review 10 cards → +15 XP

## Performance Optimizations

1. **React Query Caching**: Reduces redundant API calls
2. **Prisma Connection Pooling**: Singleton client prevents connection leaks
3. **SSR for Auth**: Initial auth check server-side
4. **Lazy Loading**: Dynamic imports for large components
5. **Tailwind Purging**: Removes unused CSS in production

## Security Considerations

1. **Authentication**: NextAuth with session management
2. **API Protection**: All routes check user session
3. **Input Validation**: Zod schemas on all API endpoints
4. **SQL Injection**: Prisma ORM with parameterized queries
5. **XSS**: React escapes all user input by default

## Scalability

**Current Limits (SQLite):**
- Suitable for demo/small deployments
- Single-file database

**Production Migration (PostgreSQL):**
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**Horizontal Scaling:**
- Stateless API routes → Multiple instances
- External DB → Shared state
- Redis for session store (optional)

## Testing Strategy

### Unit Tests (Jest)
- Exercise grading logic
- SRS algorithm calculations
- Utility functions (diacritics, normalization)

### E2E Tests (Playwright)
- Complete lesson flow
- Authentication
- Review sessions
- Navigation

**Coverage Goals:**
- Core logic: >80%
- API routes: >70%
- UI components: >60%

## Deployment

**Recommended Platform:** Vercel

1. Connect Git repository
2. Set environment variables
3. Deploy (automatic builds on push)

**Environment Variables:**
```
DATABASE_URL=<postgres-connection-string>
NEXTAUTH_SECRET=<random-secret>
NEXTAUTH_URL=<production-url>
```

## Future Enhancements

1. **Offline Mode**: Service workers + IndexedDB
2. **Leaderboards**: Weekly XP rankings
3. **Social Features**: Friends, sharing
4. **Admin CMS**: Content management UI
5. **Mobile Apps**: React Native version
6. **Voice Recording**: Compare pronunciation with native
7. **AI Hints**: GPT-powered explanations
8. **Adaptive Learning**: Personalized difficulty

## Monitoring & Analytics

**Recommended Tools:**
- Vercel Analytics (built-in)
- Sentry (error tracking)
- PostHog (user analytics)
- Prisma Accelerate (query performance)

**Key Metrics:**
- Lesson completion rate
- Average session duration
- XP distribution
- Card retention rates
- Daily/weekly active users
