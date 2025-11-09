# Vietnamese Learning App 🇻🇳

A Duolingo-style Vietnamese learning web application built with Next.js, featuring interactive lessons, spaced repetition, and gamification.

## Features

### Language Learning
- 🎯 **Interactive Lessons**: Multiple exercise types (MCQ, translation, listening, reorder)
- 🧠 **Spaced Repetition System**: SM-2 algorithm for optimal vocabulary retention
- 🎮 **Gamification**: XP, streaks, hearts, crowns, and daily goals
- 🔊 **Text-to-Speech**: Web Speech API for Vietnamese pronunciation
- 📱 **Responsive Design**: Mobile-first, accessible UI
- 🌐 **Beginner to Intermediate**: 3 units covering alphabet, family, food, directions, and time

### Network Traffic Monitor
- 🌐 **Real-Time Packet Capture**: Live network traffic monitoring using Wireshark/tshark
- 📊 **Interactive Dashboard**: Comprehensive visualizations with charts and statistics
- 🔍 **Advanced Filtering**: BPF filter support and search capabilities
- 📈 **Traffic Analysis**: Protocol distribution, bandwidth tracking, top talkers
- ⚡ **Live Updates**: Real-time packet streaming via Server-Sent Events

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Auth**: NextAuth.js (simplified for demo)
- **State**: React Query + Zod validation
- **Audio**: Web Speech API (TTS)
- **Testing**: Jest + Playwright

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npm run db:migrate
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

### Demo Account

- **Email**: `demo@vietnamese-app.com`
- (Simplified auth - no password required)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run unit tests
- `npm run test:e2e` - Run Playwright tests
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database
- `npm run db:studio` - Open Prisma Studio

## Content

### Unit 1: Alphabet & Greetings
- Basic Greetings (xin chào, cảm ơn)
- Numbers 1-10 & Days
- Tone Practice (6 Vietnamese tones)

### Unit 2: Family & Food
- Family Members
- Food & Drinks
- Classifiers

### Unit 3: Directions & Time
- Directions (trái, phải, thẳng)
- Time Expressions
- Transportation

**Total**: ~150 Vietnamese vocabulary items with tones

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [CONTENT_GUIDE.md](./CONTENT_GUIDE.md) - Adding new content
- [NETWORK_MONITOR.md](./NETWORK_MONITOR.md) - Network traffic monitoring guide

## License

MIT
