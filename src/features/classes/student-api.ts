import { requestClassData } from './class-api';
import type { ClassFields } from './teacher-api';

export interface PublishedClass extends ClassFields {
  id: string;
  teacherName: string;
}

export interface ClassPage {
  classes: PublishedClass[];
  nextCursor: string | null;
}

export function listPublishedClasses(signal?: AbortSignal, cursor?: string) {
  const query = cursor ? '?' + new URLSearchParams({ cursor }) : '';
  return requestClassData<ClassPage>('/student/classes' + query, { signal });
}

export function readPublishedClass(id: string, signal: AbortSignal) {
  return requestClassData<{ class: PublishedClass }>('/student/classes/' + encodeURIComponent(id), { signal });
}