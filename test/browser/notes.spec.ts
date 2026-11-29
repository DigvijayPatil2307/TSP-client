import { expect, test } from '@playwright/test';

test('publishes a note through the teacher upload form and shows student PDF controls', async ({ page }) => {
  const id = 'class-12';
  const fileId = 'file-1';
  const entry = { id, name: 'Science 8', subject: 'Science', description: '', status: 'published', version: 1, teacherName: 'Teacher' };
  const note = { id: 'note-1', title: 'Forces', fileId, fileName: 'forces.pdf', published: true, publishedAt: new Date().toISOString(), version: 1 };
  await page.route('**/api/teacher/classes/' + id, (route) => route.fulfill({ json: { class: entry } }));
  await page.route('**/api/student/classes/' + id, (route) => route.fulfill({ json: { class: entry } }));
  await page.route('**/api/teacher/classes/' + id + '/notes', (route) =>
    route.request().method() === 'POST' ? route.fulfill({ status: 201, json: { note } }) : route.fulfill({ json: { notes: [] } }));
  await page.route('**/api/student/classes/' + id + '/notes', (route) => route.fulfill({ json: { notes: [note] } }));
  await page.route('**/api/uploads', (route) => route.fulfill({ status: 201, json: { file: { id: fileId } } }));
  await page.route('**/api/uploads/' + fileId + '/content', (route) => route.fulfill({ status: 204 }));
  await page.route('**/api/uploads/' + fileId + '/complete', (route) => route.fulfill({ json: { file: { id: fileId } } }));
  await page.goto('/teacher/classes/' + id);
  await page.getByText('Upload notes', { exact: true }).click();
  await page.getByLabel('Note title').fill(note.title);
  await page.getByLabel('PDF file').setInputFiles({
    name: note.fileName, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\n%%EOF\n'),
  });
  await page.getByRole('button', { name: 'Publish note' }).click();
  await expect(page.getByRole('heading', { name: note.title })).toBeVisible();

  await page.goto('/student/classes/' + id);
  await expect(page.getByRole('link', { name: 'View forces.pdf' })).toHaveAttribute('href', '/api/files/' + fileId);
  await expect(page.getByRole('link', { name: 'Download forces.pdf' })).toHaveAttribute('href', '/api/files/' + fileId + '?download=1');
});