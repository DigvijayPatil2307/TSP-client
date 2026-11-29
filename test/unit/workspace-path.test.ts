import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workspacePath } from '../../src/features/session/workspace-path.ts';

test('maps each server role to its own class workspace', () => {
  assert.equal(workspacePath('teacher'), '/teacher/classes');
  assert.equal(workspacePath('student'), '/student/classes');
});