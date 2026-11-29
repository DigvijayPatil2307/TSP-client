import { requestClassData } from '../classes/class-api';

export interface Note {
  id: string;
  title: string;
  fileName: string;
  fileId: string;
  published: boolean;
  publishedAt: string;
  version: number;
}

function notesPath(role: 'teacher' | 'student', classId: string) {
  return '/' + role + '/classes/' + encodeURIComponent(classId) + '/notes';
}

export function readNotes(role: 'teacher' | 'student', classId: string, signal: AbortSignal) {
  return requestClassData<{ notes: Note[] }>(notesPath(role, classId), { signal });
}

export function saveClassNote(classId: string, title: string, fileId?: string, note?: Note, published?: boolean) {
  const path = notesPath('teacher', classId) + (note ? '/' + note.id : '');
  return requestClassData<{ note: Note }>(path, {
    method: note ? 'PATCH' : 'POST',
    body: JSON.stringify({ title, fileId, version: note?.version, published }),
  });
}