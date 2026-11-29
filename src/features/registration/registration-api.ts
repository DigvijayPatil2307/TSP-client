import { apiBase } from '../../api/base-url';

async function sendAuthRequest(path: string, body: Record<string, string>) {
  const response = await fetch(`${apiBase}/auth/${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (response.ok) return;
  if (response.status === 429) throw new Error('Too many requests. Wait a minute and try again.');
  if (response.status >= 500 || response.status === 404) {
    throw new Error('Registration is temporarily unavailable. Try again shortly.');
  }
  const data: { message?: string } = await response.json().catch(() => ({}));
  throw new Error(data.message || 'Check the information you entered and try again.');
}

export function registerStudent(name: string, email: string, password: string) {
  return sendAuthRequest('sign-up/email', { name, email, password });
}

export function resendVerification(email: string) {
  return sendAuthRequest('send-verification-email', { email });
}