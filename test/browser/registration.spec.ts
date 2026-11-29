import { expect, test } from '@playwright/test';

test('creates an account and offers a verification resend on a phone viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/auth/sign-up/email', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      name: 'Student Test', email: 'student@example.test', password: 'a-test-password',
    });
    await route.fulfill({ status: 200, json: { token: null } });
  });
  await page.route('**/api/auth/send-verification-email', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ email: 'student@example.test' });
    await route.fulfill({ status: 200, json: { status: true } });
  });
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Student Test');
  await page.getByLabel('Email').fill('student@example.test');
  await page.getByLabel('Password').fill('a-test-password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();
  await page.getByRole('button', { name: 'Resend verification email' }).click();
  await expect(page.getByRole('status')).toContainText('a new link is on its way');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('saves a display name while keeping the account email read-only', async ({ page }) => {
  const profile = { id: 'student-id', name: 'Student Test', email: 'student@example.test', emailVerified: true, role: 'student' };
  await page.route('**/api/me', async (route) => {
    if (route.request().method() === 'PATCH') {
      expect(route.request().postDataJSON()).toEqual({ name: 'Updated Student' });
      await route.fulfill({ status: 200, json: { ...profile, name: 'Updated Student' } });
      return;
    }
    await route.fulfill({ status: 200, json: profile });
  });
  await page.goto('/profile/edit');
  await expect(page.getByText('Email: student@example.test')).toBeVisible();
  await page.getByLabel('Display name').fill('Updated Student');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status')).toHaveText('Profile saved.');
  await page.route('**/api/student/classes', (route) => route.fulfill({ status: 200, json: { classes: [], nextCursor: null } }));
  await page.getByRole('link', { name: 'Back to all classes' }).click();
  await expect(page).toHaveURL('/student/classes');
  await expect(page.getByRole('heading', { name: 'All classes' })).toBeVisible();
});
test('opens the workspace when an existing user visits the old profile address', async ({ page }) => {
  await page.route('**/api/me', (route) => route.fulfill({ status: 200, json: { role: 'student' } }));
  await page.route('**/api/student/classes', (route) => route.fulfill({ status: 200, json: { classes: [], nextCursor: null } }));
  await page.goto('/profile');
  await expect(page).toHaveURL('/student/classes');
  await expect(page.getByRole('heading', { name: 'All classes' })).toBeVisible();
});

test('offers sign-in when the old profile address has no valid session', async ({ page }) => {
  await page.route('**/api/me', (route) => route.fulfill({ status: 401, json: {} }));
  await page.goto('/profile');
  await expect(page.getByRole('link', { name: 'Go to sign in' })).toBeVisible();
});
