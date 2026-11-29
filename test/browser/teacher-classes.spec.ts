import { expect, test } from '@playwright/test';

test('a teacher creates a draft, publishes it, and archives it with confirmation', async ({ page }) => {
  const id = '00000000-0000-4000-8000-000000000002';
  let entry = { id, name: 'Science 8', subject: 'Science', description: '', status: 'draft', version: 1 };
  await page.route('**/api/teacher/classes', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, json: { classes: [] } });
      return;
    }
    const args = route.request().postDataJSON();
    expect(args.name).toBe(entry.name);
    expect(args.requestKey).toMatch(/^[a-f0-9-]{36}$/);
    await route.fulfill({ status: 201, json: { class: entry } });
  });
  await page.route('**/api/teacher/classes/' + id, async (route) => {
    if (route.request().method() === 'PATCH') {
      const fields = route.request().postDataJSON();
      expect(fields.version).toBe(entry.version);
      entry = { ...entry, status: fields.status, version: entry.version + 1 };
    }
    await route.fulfill({ status: 200, json: { class: entry } });
  });
  await page.goto('/teacher/classes');
  await page.getByRole('button', { name: 'Create class' }).click();
  await page.getByLabel('Class name').fill(entry.name);
  await page.getByLabel('Subject').fill(entry.subject);
  await page.getByRole('button', { name: 'Create draft' }).click();
  await expect(page.getByRole('heading', { name: entry.name })).toBeVisible();
  await page.getByText('Edit or publish class').click();
  await page.getByRole('button', { name: 'Publish class' }).click();
  await expect(page.getByRole('status')).toHaveText('Class published.');
  await page.getByRole('button', { name: 'Assignments' }).click();
  await expect(page.getByRole('heading', { name: 'Assignments' })).toBeVisible();
  await page.getByRole('button', { name: 'Archive class' }).click();
  await page.getByRole('button', { name: 'Confirm archive' }).click();
  await expect(page.getByRole('status')).toHaveText('Class archived.');
});