import { requestClassData } from '../classes/class-api';

export type AssignmentState = 'draft' | 'published' | 'withdrawn';
export interface Assignment {
  id: string; title: string; instructions: string; state: AssignmentState; version: number;
  submitted?: boolean;
  dueAt: string | null; publishedAt: string | null; fileId: string | null; fileName: string | null;
}
export type AssignmentInput = Pick<Assignment, 'title' | 'instructions' | 'dueAt' | 'state'> & { fileId?: string | null };

export function assignmentPath(role: 'teacher' | 'student', classId: string, assignmentId?: string) {
  return '/' + role + '/classes/' + encodeURIComponent(classId) + '/assignments' +
    (assignmentId ? '/' + encodeURIComponent(assignmentId) : '');
}
export const readAssignments = (role: 'teacher' | 'student', classId: string, signal: AbortSignal) =>
  requestClassData<{ assignments: Assignment[] }>(assignmentPath(role, classId), { signal });

export const saveAssignment = (classId: string, input: AssignmentInput, prior?: Assignment) =>
  requestClassData<{ assignment: Assignment }>(assignmentPath('teacher', classId, prior?.id), {
    method: prior ? 'PATCH' : 'POST', body: JSON.stringify({ ...input, version: prior?.version }),
  });