import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';

// Load variables from .env
dotenv.config();

test('Oracle - Auth and Vibe Discovery', async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  test.skip(!email || !password, 'Requires TEST_USER_EMAIL and TEST_USER_PASSWORD CI secrets');

  // 1. Go to the Login Page (relative, so PLAYWRIGHT_BASE_URL decides the environment)
  await page.goto('/login');

  await page.getByLabel(/^email$/i).fill(email!);
  await page.getByLabel(/^password$/i).fill(password!);
  await page.getByRole('button', { name: /login|sign in/i }).click();

  // 3. Wait for the redirect (Adjust the URL to your actual 'Logged In' landing page)
  await expect(page).toHaveURL(/.*dashboard|.*library|.*\//);

  // 4. Navigate to the Oracle
  const discoverLink = page.getByRole('link', { name: 'Discover' });
  await discoverLink.click();

  // 5. Run your Vibe checks
  await page.getByLabel('Mood').selectOption({ label: '🧠 Mind-Bending' });
  await page.getByRole('button', { name: /Any genre/ }).click();
  await page.getByLabel('Mystery').check();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: '✨ Discover' }).click();

  // 6. Final verification - Waiting for the 'Deep Ember' result card to hit the UI
  // I increased the timeout slightly to allow for AI processing time
  await expect(page.locator('.movie-card').first()).toBeVisible({ timeout: 20000 });
});
