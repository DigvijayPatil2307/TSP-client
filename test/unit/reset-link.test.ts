import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readResetLink } from '../../src/features/recovery/reset-link.ts';

test('accepts only reset links with a token and no error', () => {
  assert.deepEqual(readResetLink('?token=abc'), { token: 'abc' });
  assert.deepEqual(readResetLink('?token=abc&error=INVALID_TOKEN'), {});
  assert.deepEqual(readResetLink('?token=%20'), {});
  assert.deepEqual(readResetLink(''), {});
});