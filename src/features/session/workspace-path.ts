import type { Profile } from '../registration/profile-api';

export function workspacePath(role: Profile['role']) {
  return role === 'teacher' ? '/teacher/classes' : '/student/classes';
}

export function workspaceReturnPath(path: string | null, role: Profile['role']) {
  const fallback = workspacePath(role);
  if (!path) return fallback;
  try {
    const target = new URL(path, 'http://portal.local');
    if (target.origin !== 'http://portal.local' || !target.pathname.startsWith(`/${role}/`)) return fallback;
    return target.pathname + target.search + target.hash;
  } catch {
    return fallback;
  }
}