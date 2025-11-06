import { test, expect } from '@playwright/test';

test.describe('Lesson Flow', () => {
  test('should complete a basic lesson', async ({ page }) => {
    // Navigate to home page
    await page.goto('/');

    // Should redirect to login
    await expect(page).toHaveURL('/login');

    // Sign in with demo account
    await page.fill('input[type="email"]', 'demo@vietnamese-app.com');
    await page.click('button[type="submit"]');

    // Wait for redirect to learn page
    await expect(page).toHaveURL('/learn');

    // Check that skills are loaded
    await expect(page.locator('text=Alphabet & Greetings')).toBeVisible();

    // Click on first lesson
    await page.locator('text=Basic Greetings').first().click();

    // Should be on lesson page
    await expect(page.url()).toContain('/lesson/');

    // Check lesson UI elements
    await expect(page.locator('text=Question')).toBeVisible();

    // Close lesson and go back
    await page.locator('button:has-text("✕")').click();

    // Should be back on learn page
    await expect(page).toHaveURL('/learn');
  });

  test('should display user stats in header', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'demo@vietnamese-app.com');
    await page.click('button[type="submit"]');

    await page.waitForURL('/learn');

    // Check for streak, XP, and hearts display
    await expect(page.locator('text=🔥')).toBeVisible();
    await expect(page.locator('text=⭐')).toBeVisible();
    await expect(page.locator('text=❤️')).toBeVisible();
  });
});
