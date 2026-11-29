import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workspacePath, workspaceReturnPath } from '../../src/features/session/workspace-path.ts';

test('maps each server role to its own class workspace', () => {
  assert.equal(workspacePath('teacher'), '/teacher/classes');
  assert.equal(workspacePath('student'), '/student/classes');
});

test('preserves same-role deep links and rejects external or wrong-role destinations', () => {
  assert.equal(workspaceReturnPath('/teacher/classes/abc?tab=students', 'teacher'), '/teacher/classes/abc?tab=students');
  assert.equal(workspaceReturnPath('https://example.com/teacher/classes', 'teacher'), '/teacher/classes');
  assert.equal(workspaceReturnPath('/teacher/classes/abc', 'student'), '/student/classes');
  assert.equal(workspaceReturnPath('//example.com/teacher/classes', 'teacher'), '/teacher/classes');
});