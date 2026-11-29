import { apiBase } from '../../api/base-url';

export interface Profile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: 'student' | 'teacher';
}

export async function readProfile(signal?: AbortSignal): Promise<Profile> {
  const response = await fetch(`${apiBase}/me`, {
    credentials: 'include',
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12_000)]) : AbortSignal.timeout(12_000),
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error('Sign in with a verified account to view your profile.');
  }
  if (!response.ok) throw new Error('Could not load your profile. Reload and try again.');
  return response.json();
}

export async function saveProfile(name: string): Promise<Profile> {
  const response = await fetch(`${apiBase}/me`, {
    method: 'PATCH',
    signal: AbortSignal.timeout(12_000),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!response.ok) throw new Error('Could not save your profile. Try again.');
  return response.json();
}