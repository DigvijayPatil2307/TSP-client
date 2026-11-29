import { apiBase } from '../../api/base-url';
import { readProfile, type Profile } from '../registration/profile-api';

export async function signIn(email: string, password: string): Promise<Profile> {
  const response = await fetch(`${apiBase}/auth/sign-in/email`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (response.status === 403) {
    const error: { code?: string } = await response.json().catch(() => ({}));
    if (error.code === 'EMAIL_NOT_VERIFIED') throw new Error('Verify your email before signing in.');
  }
  if (response.status === 429) throw new Error('Too many attempts. Wait a minute and try again.');
  if (response.status >= 500 || response.status === 404) throw new Error('Sign-in is unavailable. Try again shortly.');
  if (!response.ok) throw new Error('The email or password is incorrect.');
  return readProfile();
}

export async function signOut() {
  const response = await fetch(`${apiBase}/auth/sign-out`, { method: 'POST', credentials: 'include' });
  if (!response.ok) throw new Error('Could not sign out. Try again.');
}