import { expect, test } from '@playwright/test';

test('shows neutral recovery feedback and keeps the reset token out of the address bar', async ({ page }) => {
  await page.route('**/api/auth/request-password-reset', (route) =>
    route.fulfill({ status: 200, json: { status: true } }));
  await page.route('**/api/auth/reset-password', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ token: 'test-token', newPassword: 'replacement-password' });
    await route.fulfill({ status: 200, json: { status: true } });
  });
  await page.goto('/forgot-password');
  await page.getByLabel('Email').fill('test@example.test');
  await page.getByRole('button', { name: 'Send email' }).click();
  await expect(page.getByRole('status')).toContainText('If the account is eligible');
  await page.goto('/reset-password?token=test-token');
  await expect(page).toHaveURL('/reset-password');
  await page.getByLabel('New password', { exact: true }).fill('replacement-password');
  await page.getByLabel('Confirm password').fill('replacement-password');
  await page.getByRole('button', { name: 'Save new password' }).click();
  await expect(page.getByRole('status')).toContainText('Password updated');
});

test('offers a fresh link when a verification or reset link fails', async ({ page }) => {
  await page.goto('/sign-in?verified=1&error=TOKEN_EXPIRED');
  await expect(page.getByRole('alert')).toContainText('request a new one');
  await page.getByRole('link', { name: 'Resend verification email' }).click();
  await expect(page).toHaveURL('/verify-email');
  await page.goto('/reset-password?error=INVALID_TOKEN');
  await expect(page.getByRole('link', { name: 'Request a new link' })).toBeVisible();
});