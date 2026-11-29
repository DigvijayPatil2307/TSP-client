import { expect, test } from '@playwright/test';

test('recovers the committed submission receipt after an uncertain response', async ({ page }) => {
  const classId = 'class-12';
  const assignmentId = 'assignment-1';
  const fileId = 'answer-1';
  const assignment = {
    id: assignmentId, title: 'Chapter quiz', instructions: 'Answer the questions.',
    state: 'published', version: 1, dueAt: null, publishedAt: new Date().toISOString(),
    fileId: null, fileName: null, submitted: false,
  };
  await page.route('**/api/student/classes/' + classId, (route) => route.fulfill({
    json: { class: { id: classId, name: 'Science 8', subject: 'Science', description: '', status: 'published', version: 1, teacherName: 'Teacher' } },
  }));
  await page.route('**/api/student/classes/' + classId + '/notes', (route) => route.fulfill({ json: { notes: [] } }));
  await page.route('**/api/student/classes/' + classId + '/assignments', (route) => route.fulfill({ json: { assignments: [assignment] } }));
  let committed = false;
  let submissionsPosted = 0;
  const receipt = { id: 'submission-1', fileId, fileName: 'answer.pdf', submittedAt: new Date().toISOString(), late: true };
  await page.route('**/api/student/classes/' + classId + '/assignments/' + assignmentId + '/submission', (route) => {
    if (route.request().method() === 'POST') {
      committed = true;
      submissionsPosted++;
      return route.fulfill({ status: 503, json: { error: { message: 'Response interrupted.' } } });
    }
    return route.fulfill({ json: { submission: committed ? receipt : null } });
  });
  await page.route('**/api/uploads', (route) => route.fulfill({ status: 201, json: { file: { id: fileId } } }));
  await page.route('**/api/uploads/' + fileId + '/content', (route) => route.fulfill({ status: 204 }));
  await page.route('**/api/uploads/' + fileId + '/complete', (route) => route.fulfill({ json: { file: { id: fileId } } }));

  await page.goto('/student/classes/' + classId);
  await page.getByRole('button', { name: 'Assignments', exact: true }).click();
  await page.getByRole('button', { name: 'Open Chapter quiz' }).click();
  await page.getByLabel('Answer PDF').setInputFiles({
    name: 'answer.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\n%%EOF\n'),
  });
  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(page.getByText('Submitted late')).toBeVisible();
  await expect(page.getByText('answer.pdf', { exact: true })).toBeVisible();
  expect(submissionsPosted).toBe(1);
});
