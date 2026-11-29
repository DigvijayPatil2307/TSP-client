import { requestClassData } from './class-api';

export type ClassStatus = 'draft' | 'published' | 'archived';
export interface ClassFields { name: string; subject: string; description: string }
export interface TeacherClass extends ClassFields { id: string; status: ClassStatus; version: number }

const base = '/teacher/classes';
export const listTeacherClasses = (signal: AbortSignal) =>
  requestClassData<{ classes: TeacherClass[] }>(base, { signal });
export const readTeacherClass = (id: string, signal: AbortSignal) =>
  requestClassData<{ class: TeacherClass }>(base + '/' + encodeURIComponent(id), { signal });
export const createTeacherClass = (data: ClassFields, requestKey: string) =>
  requestClassData<{ class: TeacherClass }>(base, { method: 'POST', body: JSON.stringify({ ...data, requestKey }) });
export const updateTeacherClass = (id: string, version: number, data: ClassFields, status: ClassStatus) =>
  requestClassData<{ class: TeacherClass }>(base + '/' + encodeURIComponent(id), {
    method: 'PATCH', body: JSON.stringify({ ...data, version, status }),
  });

