import { expect, test } from '@playwright/test';

test('shows class roster, assignment counts, answer links and version history on small screens', async ({ page }) => {
  const classId = 'class-12';
  const assignmentId = 'assignment-1';
  const entry = {
    id: classId, name: 'Science 8', subject: 'Science', description: '',
    status: 'published', version: 1, teacherName: 'Teacher',
  };
  const assignment = {
    id: assignmentId, title: 'Chapter quiz', instructions: 'Answer the questions.',
    state: 'published', version: 2, dueAt: null, publishedAt: new Date().toISOString(),
    fileId: null, fileName: null, studentCount: 2, submittedCount: 1,
  };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/teacher/classes/' + classId, (route) => route.fulfill({ json: { class: entry } }));
  await page.route('**/api/teacher/classes/' + classId + '/notes', (route) => route.fulfill({ json: { notes: [] } }));
  await page.route('**/api/teacher/classes/' + classId + '/assignments', (route) =>
    route.fulfill({ json: { assignments: [assignment] } }));
  await page.route('**/api/teacher/classes/' + classId + '/students?page=1', (route) => route.fulfill({
    json: {
      assignmentCount: 1, activeCount: 2, rowCount: 2, hasNext: false,
      students: [
        { id: 'student-1', name: 'A Student', active: true, submitted: 1 },
        { id: 'student-2', name: 'B Student', active: true, submitted: 0 },
      ],
    },
  }));
  await page.route('**/api/teacher/classes/' + classId + '/assignments/' + assignmentId + '/submissions?page=1', (route) =>
    route.fulfill({
      json: {
        activeCount: 2, submittedCount: 1, rowCount: 2, hasNext: false,
        students: [
          { id: 'student-1', name: 'A Student', active: true, submission_id: 'submission-1',
            fileId: 'answer-1', fileName: 'answer.pdf', submittedAt: new Date().toISOString(), late: false },
          { id: 'student-2', name: 'B Student', active: true, submission_id: null,
            fileId: null, fileName: null, submittedAt: null, late: null },
        ],
      },
    }));
  await page.route('**/api/teacher/classes/' + classId + '/assignments/' + assignmentId + '/history', (route) =>
    route.fulfill({
      json: {
        history: [{
          version: 2, changedAt: new Date().toISOString(),
          snapshot: { title: assignment.title, instructions: assignment.instructions, state: 'published', dueAt: null, fileName: null },
        }],
      },
    }));

  await page.goto('/teacher/classes/' + classId);
  await page.getByRole('button', { name: 'Assignments', exact: true }).click();
  await expect(page.getByText('1 of 2 active students submitted')).toBeVisible();
  await page.getByRole('button', { name: 'Open Chapter quiz' }).click();
  await expect(page.getByRole('heading', { name: 'Student submissions' })).toBeVisible();
  await expect(page.getByText('Pending', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View answer.pdf' })).toHaveAttribute('href', '/api/files/answer-1');
  await page.getByText('Assignment history', { exact: true }).click();
  await expect(page.getByText('Version 2 · current')).toBeVisible();

  await page.getByRole('button', { name: 'Students', exact: true }).click();
  await expect(page.getByText('A Student')).toBeVisible();
  await expect(page.getByText('0 of 1 assignments submitted')).toBeVisible();
  expect(await page.locator('body').evaluate((element) => element.scrollWidth <= window.innerWidth)).toBe(true);
});
