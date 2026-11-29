import { apiBase } from '../../api/base-url';

export class ClassRequestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requestClassData<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    credentials: 'include',
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (!response.ok) {
    const data: { error?: { message?: string } } = await response.json().catch(() => ({}));
    throw new ClassRequestError(response.status, data.error?.message || 'Could not load class information.');
  }
  return response.json();
}

export function redirectFromClassError(error: unknown, home = '/student/classes') {
  if (!(error instanceof ClassRequestError)) return false;
  if (error.status === 401) {
    const returnTo = window.location.pathname + window.location.search + window.location.hash;
    window.location.replace('/sign-in?returnTo=' + encodeURIComponent(returnTo));
  }
  else if (error.status === 403) window.location.replace(home);
  else return false;
  return true;
}