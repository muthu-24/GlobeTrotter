import { describe, expect, test } from '@jest/globals';

import { loginSchema } from '../authSchemas';

describe('loginSchema', () => {
  test('rejects empty username and password', () => {
    const result = loginSchema.safeParse({ username: '', password: '' });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual(
        expect.arrayContaining(['username', 'password'])
      );
    }
  });

  test('accepts valid credentials', () => {
    const result = loginSchema.safeParse({
      username: 'traveler',
      password: 'secure-password',
    });

    expect(result.success).toBe(true);
  });
});
