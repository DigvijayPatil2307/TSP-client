import { apiBase } from '../../api/base-url';
import { requestClassData } from '../classes/class-api';

export async function uploadPdf(classId: string, purpose: 'note' | 'assignment' | 'answer', file: File, assignmentId?: string) {
  if (!file.name.toLowerCase().endsWith('.pdf') || file.size < 1 || file.size > 20 * 1024 * 1024) {
    throw new Error('Choose a PDF file up to 20 MiB.');
  }
  const { file: intent } = await requestClassData<{ file: { id: string } }>('/uploads', {
    method: 'POST', body: JSON.stringify({ classId, assignmentId, purpose, filename: file.name, size: file.size }),
  });
  const path = '/uploads/' + intent.id;
  const stored = await fetch(apiBase + path + '/content', {
    method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/pdf' }, body: file,
  });
  if (!stored.ok) {
    const detail: { error?: { message?: string } } = await stored.json().catch(() => ({}));
    throw new Error(detail.error?.message || 'The PDF could not be uploaded.');
  }
  await requestClassData(path + '/complete', { method: 'POST' });
  return intent.id;
}