import { expect, test } from '@playwright/test';

test('a student can browse published class pages and see their folders', async ({ page }) => {
  const first = { id: 'abc-0001', name: 'Science 8', subject: 'Science', description: '', teacherName: 'Science Teacher' };
  const second = { ...first, id: 'abc-0002', name: 'Science 9' };
  await page.route('**/api/student/classes*', async (route) => {
    const cursor = new URL(route.request().url()).searchParams.get('cursor');
    await route.fulfill({ status: 200, json: { classes: cursor ? [second] : [first], nextCursor: cursor ? null : 'page-2' } });
  });
  await page.route('**/api/student/classes/' + second.id, (route) =>
    route.fulfill({ status: 200, json: { class: second } }));
  await page.goto('/student/classes');
  await expect(page.getByRole('link', { name: first.name })).toBeVisible();
  await page.getByRole('button', { name: 'Load more classes' }).click();
  await page.getByRole('link', { name: second.name }).click();
  await expect(page.getByRole('heading', { name: second.name })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Notes' })).toBeVisible();
  await page.getByRole('button', { name: 'Assignments' }).click();
  await expect(page.getByRole('heading', { name: 'Assignments' })).toBeVisible();
});