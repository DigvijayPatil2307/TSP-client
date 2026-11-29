import { expect, test } from '@playwright/test';

test('returns a teacher to an authorized deep link after signing in', async ({ page }) => {
  const classId = 'class-12';
  let classReads = 0;
  let signedIn = false;
  await page.route('**/api/teacher/classes/' + classId, (route) => {
    classReads++;
    return !signedIn
      ? route.fulfill({ status: 401, json: { error: { message: 'Sign in required.' } } })
      : route.fulfill({ json: { class: {
        id: classId, name: 'Science 8', subject: 'Science', description: '',
        status: 'published', version: 1,
      } } });
  });
  await page.route('**/api/teacher/classes/' + classId + '/notes', (route) => route.fulfill({ json: { notes: [] } }));
  await page.route('**/api/auth/sign-in/email', (route) => {
    signedIn = true;
    return route.fulfill({ json: {} });
  });
  await page.route('**/api/me', (route) => route.fulfill({
    json: { id: 'teacher-1', name: 'Teacher', email: 'teacher@example.test', role: 'teacher', emailVerified: true },
  }));

  await page.goto('/teacher/classes/' + classId + '?tab=students');
  await expect(page).toHaveURL(/\/sign-in\?returnTo=/);
  await page.getByLabel('Email').fill('teacher@example.test');
  await page.getByLabel('Password').fill('example-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(new RegExp(`/teacher/classes/${classId}\\?tab=students`));
  await expect(page.getByRole('heading', { name: 'Science 8' })).toBeVisible();
  expect(classReads).toBeGreaterThanOrEqual(2);
});
