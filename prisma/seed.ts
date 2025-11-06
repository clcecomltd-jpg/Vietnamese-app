import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Read content data
  const contentPath = path.join(__dirname, 'seeds', 'content.json');
  const contentData = JSON.parse(fs.readFileSync(contentPath, 'utf-8'));

  // Create demo user
  console.log('Creating demo user...');
  const user = await prisma.user.upsert({
    where: { email: 'demo@vietnamese-app.com' },
    update: {},
    create: {
      email: 'demo@vietnamese-app.com',
      streakDays: 0,
      xp: 0,
      dailyGoal: 20,
      hearts: 5,
    },
  });
  console.log(`✓ Created user: ${user.email}`);

  // Create skills and lessons
  for (const skillData of contentData.skills) {
    console.log(`Creating skill: ${skillData.title}...`);

    const skill = await prisma.skill.upsert({
      where: { slug: skillData.slug },
      update: {
        title: skillData.title,
        order: skillData.order,
        crownReq: skillData.crownReq,
      },
      create: {
        slug: skillData.slug,
        title: skillData.title,
        order: skillData.order,
        crownReq: skillData.crownReq,
      },
    });

    // Create lessons for this skill
    for (const lessonData of skillData.lessons) {
      const lesson = await prisma.lesson.upsert({
        where: {
          id: `${skill.id}-${lessonData.order}`,
        },
        update: {
          title: lessonData.title,
          order: lessonData.order,
          items: JSON.stringify(lessonData.items),
        },
        create: {
          id: `${skill.id}-${lessonData.order}`,
          skillId: skill.id,
          title: lessonData.title,
          order: lessonData.order,
          items: JSON.stringify(lessonData.items),
        },
      });
      console.log(`  ✓ Created lesson: ${lesson.title}`);
    }
  }

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
