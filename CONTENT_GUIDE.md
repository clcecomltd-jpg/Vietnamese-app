# Content Guide

Guide for adding new lessons and vocabulary to the Vietnamese Learning App.

## Content Structure

All lesson content is stored in `prisma/seeds/content.json` and loaded into the database via the seed script.

## JSON Schema

```json
{
  "skills": [
    {
      "slug": "unique-skill-slug",
      "title": "Skill Display Name",
      "order": 1,
      "crownReq": 3,
      "lessons": [
        {
          "order": 1,
          "title": "Lesson Title",
          "items": [
            {
              "vi": "Vietnamese text",
              "en": "English translation",
              "phonetic": "pronunciation guide",
              "audio": "/audio/filename.mp3",
              "hints": ["hint 1", "hint 2"],
              "tags": ["tag1", "tag2"],
              "type": "word|phrase|sentence"
            }
          ]
        }
      ]
    }
  ]
}
```

## Field Definitions

### Skill Object

- **slug** (string, required): Unique identifier (lowercase-with-hyphens)
- **title** (string, required): Display name shown to users
- **order** (number, required): Sort order in path (1, 2, 3, ...)
- **crownReq** (number, default: 3): Number of crowns to master skill
- **lessons** (array, required): Array of lesson objects

### Lesson Object

- **order** (number, required): Position within skill (1, 2, 3, ...)
- **title** (string, required): Lesson name (e.g., "Basic Greetings")
- **items** (array, required): Array of vocabulary/exercise items

### Item Object

- **vi** (string, required): Vietnamese text with proper diacritics
- **en** (string, required): English translation
- **phonetic** (string, optional): Pronunciation guide (IPA or simplified)
- **audio** (string, optional): Path to audio file (e.g., "/audio/xin-chao.mp3")
- **hints** (array, required): Array of hint strings for learners
- **tags** (array, required): Tags for categorization/search
- **type** (string, required): One of "word", "phrase", or "sentence"

## Adding a New Skill

1. Open `prisma/seeds/content.json`
2. Add a new skill object to the `skills` array:

```json
{
  "slug": "animals",
  "title": "Animals",
  "order": 4,
  "crownReq": 3,
  "lessons": [
    {
      "order": 1,
      "title": "Common Animals",
      "items": [
        {
          "vi": "chó",
          "en": "dog",
          "phonetic": "chó",
          "audio": "/audio/cho.mp3",
          "hints": ["Common pet", "Uses 'con' classifier"],
          "tags": ["animal", "pet"],
          "type": "word"
        }
      ]
    }
  ]
}
```

3. Run the seed script:
```bash
npm run db:seed
```

## Adding a Lesson to Existing Skill

Find the skill by slug and add a lesson to its `lessons` array:

```json
{
  "order": 2,
  "title": "Wild Animals",
  "items": [...]
}
```

## Vietnamese Diacritics Reference

### Vowels with Tone Marks

**Base vowels:** a, ă, â, e, ê, i, o, ô, ơ, u, ư, y

**Tones:**
- **sắc** (rising): á, ắ, ấ, é, ế, í, ó, ố, ớ, ú, ứ, ý
- **huyền** (falling): à, ằ, ầ, è, ề, ì, ò, ồ, ờ, ù, ừ, ỳ
- **hỏi** (asking): ả, ẳ, ẩ, ẻ, ể, ỉ, ỏ, ổ, ở, ủ, ử, ỷ
- **ngã** (tumbling): ã, ẵ, ẫ, ẽ, ễ, ĩ, õ, ỗ, ỡ, ũ, ữ, ỹ
- **nặng** (heavy): ạ, ặ, ậ, ẹ, ệ, ị, ọ, ộ, ợ, ụ, ự, ỵ

**Special consonant:** đ (d with stroke)

### How to Type Vietnamese

**macOS:**
1. System Settings → Keyboard → Input Sources
2. Add "Vietnamese"
3. Switch input with Cmd+Space or Globe key

**Windows:**
1. Settings → Time & Language → Language
2. Add Vietnamese keyboard
3. Switch with Win+Space

**Online:** Use [Vietnamese Keyboard](https://www.lexilogos.com/keyboard/vietnamese.htm)

## Content Best Practices

### 1. Item Difficulty Progression

Lessons should increase in complexity:

```json
[
  { "vi": "chó", "en": "dog", "type": "word" },
  { "vi": "con chó", "en": "a dog", "type": "phrase" },
  { "vi": "Con chó này rất đẹp.", "en": "This dog is very beautiful.", "type": "sentence" }
]
```

### 2. Tone Pairs (Minimal Pairs)

Include words that differ only by tone to teach distinctions:

```json
[
  { "vi": "ma", "en": "ghost", "tags": ["tone-practice"] },
  { "vi": "má", "en": "mother", "tags": ["tone-practice"] },
  { "vi": "mà", "en": "but", "tags": ["tone-practice"] }
]
```

### 3. Thematic Grouping

Group related vocabulary:

```json
{
  "title": "In the Kitchen",
  "items": [
    { "vi": "bếp", "en": "kitchen/stove" },
    { "vi": "dao", "en": "knife" },
    { "vi": "đĩa", "en": "plate" },
    { "vi": "ly", "en": "glass" }
  ]
}
```

### 4. Cultural Context

Add cultural notes in hints:

```json
{
  "vi": "cơm",
  "en": "rice/meal",
  "hints": [
    "Staple food in Vietnam",
    "Also means 'meal' in general",
    "Often asked: 'Ăn cơm chưa?' (Have you eaten?)"
  ]
}
```

### 5. Useful Tags

Suggested tags for filtering/search:

- **Grammar:** `noun`, `verb`, `adjective`, `particle`, `classifier`
- **Topic:** `food`, `family`, `time`, `place`, `action`
- **Difficulty:** `basic`, `intermediate`, `advanced`
- **Feature:** `tone-practice`, `minimal-pair`, `idiom`

## Audio Files

### File Naming Convention

Use lowercase with hyphens:
- `xin-chao.mp3` for "xin chào"
- `cam-on.mp3` for "cảm ơn"
- `mot-hai-ba.mp3` for "một hai ba"

### Recording Tips

1. **Native Speaker**: Ideally record native Vietnamese speakers
2. **Clear Pronunciation**: Speak slowly and clearly
3. **Format**: MP3, 44.1kHz, mono, 64-96 kbps
4. **Length**: Keep recordings short (1-3 seconds for words, 3-5 for sentences)

### TTS Fallback

If no audio file, the app uses Web Speech API:

```javascript
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'vi-VN';
utterance.rate = 0.9;
window.speechSynthesis.speak(utterance);
```

Place audio files in `/public/audio/`.

## Example: Complete Lesson

```json
{
  "order": 1,
  "title": "Greetings and Farewells",
  "items": [
    {
      "vi": "xin chào",
      "en": "hello",
      "phonetic": "sin chào",
      "audio": "/audio/xin-chao.mp3",
      "hints": [
        "'xin' adds politeness",
        "'chào' means to greet",
        "Used throughout the day"
      ],
      "tags": ["greeting", "basic", "phrase"],
      "type": "phrase"
    },
    {
      "vi": "tạm biệt",
      "en": "goodbye",
      "phonetic": "tam biet",
      "audio": "/audio/tam-biet.mp3",
      "hints": [
        "Formal farewell",
        "'tạm' = temporary",
        "'biệt' = separate"
      ],
      "tags": ["greeting", "basic", "phrase"],
      "type": "phrase"
    },
    {
      "vi": "Xin chào, bạn khỏe không?",
      "en": "Hello, how are you?",
      "phonetic": "sin chào, ban khwe khome?",
      "audio": "/audio/xin-chao-ban-khoe-khong.mp3",
      "hints": [
        "'khỏe' = healthy/well",
        "Question formed with 'không' at end",
        "Common greeting phrase"
      ],
      "tags": ["greeting", "question", "sentence"],
      "type": "sentence"
    }
  ]
}
```

## Updating Content

After editing `content.json`:

1. **Validate JSON**: Use a JSON validator to check syntax
2. **Test locally**: Run seed script and check app
3. **Commit**: Add to version control

```bash
# Reseed database
npm run db:seed

# Test in browser
npm run dev
```

## Content Guidelines

### Do's ✓

- Use correct Vietnamese diacritics
- Provide clear, accurate translations
- Include multiple hints per item
- Group related vocabulary
- Progress from simple to complex
- Test all content in the app

### Don'ts ✗

- Don't use ambiguous translations
- Don't skip diacritics
- Don't create lessons that are too long (max 15 items)
- Don't repeat items across lessons (unless for review)
- Don't use informal/slang without context
- Don't leave items without hints

## Recommended Lesson Length

- **Beginner**: 8-10 items per lesson
- **Intermediate**: 10-12 items per lesson
- **Advanced**: 12-15 items per lesson

Aim for 5-7 minutes per lesson.

## Content Sources

Suggested resources for creating content:

1. **Vietnamese Dictionary**: [Wiktionary Vietnamese](https://en.wiktionary.org/wiki/Category:Vietnamese_language)
2. **Phrasebooks**: Travel and beginner phrasebooks
3. **Textbooks**: "Elementary Vietnamese", "Teach Yourself Vietnamese"
4. **Frequency Lists**: 1000 most common Vietnamese words
5. **Cultural Resources**: Vietnamese language blogs and forums

## Quality Checklist

Before adding content, verify:

- [ ] All Vietnamese text has proper diacritics
- [ ] English translations are accurate
- [ ] Phonetic transcriptions are helpful
- [ ] At least 2 hints per item
- [ ] Relevant tags added
- [ ] Type (word/phrase/sentence) is correct
- [ ] Audio files exist or TTS will work
- [ ] Items progress logically
- [ ] No duplicates in lesson
- [ ] JSON syntax is valid

## Getting Help

For questions about Vietnamese language, consult:

- [r/Vietnamese](https://reddit.com/r/Vietnamese) on Reddit
- [Vietnamese StackExchange](https://vietnamese.stackexchange.com/)
- Native speakers or language tutors

For technical issues:
- Check `ARCHITECTURE.md` for system details
- Review existing lessons in `content.json`
- Test changes with `npm run db:seed`
