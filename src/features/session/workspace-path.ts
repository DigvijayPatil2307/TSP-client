import type { Profile } from '../registration/profile-api';

export function workspacePath(role: Profile['role']) {
  return role === 'teacher' ? '/teacher/classes' : '/student/classes';
}