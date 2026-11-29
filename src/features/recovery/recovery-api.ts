import { apiBase } from '../../api/base-url';

export async function submitRecovery(path: string, body: Record<string, string>) {
  const response = await fetch(`${apiBase}/auth/${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (response.ok) return;
  if (response.status === 429) throw new Error('Too many requests. Wait a minute and try again.');
  if (response.status === 400 && path === 'reset-password') {
    const detail: { code?: string } = await response.json().catch(() => ({}));
    if (detail.code === 'INVALID_TOKEN') throw new Error('This link has expired or already been used. Request a new one.');
  }
  throw new Error('The request could not be completed. Check your details and try again.');
}