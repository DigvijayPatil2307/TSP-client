import { expect, test } from '@playwright/test';

for (const role of ['teacher', 'student'] as const) {
  test(`one sign-in form opens the ${role} workspace and restores it on reload`, async ({ page }) => {

    let active = false;
    await page.route('**/api/auth/sign-in/email', async (route) => {
      active = true;
      await route.fulfill({ status: 200, json: {} });
    });
    await page.route('**/api/me', (route) =>
      route.fulfill({ status: 200, json: { role } }));
    await page.route('**/api/teacher/classes', async (route) => {
      await route.fulfill({ status: !active ? 401 : role === 'teacher' ? 200 : 403, json: { classes: [] } });
    });
    await page.route('**/api/student/classes', async (route) => {
      await route.fulfill({ status: !active ? 401 : role === 'student' ? 200 : 403, json: { classes: [], nextCursor: null } });
    });
    await page.route('**/api/auth/sign-out', async (route) => {
      active = false;
      await route.fulfill({ status: 200, json: {} });
    });

    await page.goto('/');
    await page.getByLabel('Email').fill(role + '@example.test');
    await page.getByLabel('Password').fill('a-test-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/' + role + '/classes');
    if (role === 'teacher') await expect(page.getByRole('heading', { name: 'My classes' })).toBeVisible();
    else await expect(page.getByRole('heading', { name: 'All classes' })).toBeVisible();
    await page.reload();
    if (role === 'teacher') await expect(page.getByRole('heading', { name: 'My classes' })).toBeVisible();
    else await expect(page.getByRole('heading', { name: 'All classes' })).toBeVisible();

    await page.goto('/' + (role === 'teacher' ? 'student' : 'teacher') + '/classes');
    await expect(page).toHaveURL('/' + role + '/classes');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL('/sign-in');
    await page.goto('/' + role + '/classes');
    await expect(page).toHaveURL(/\/sign-in\?returnTo=/);
  });
}