import { describe, expect, test } from 'vitest';
import { sanitizeLog } from '../../security/sanitizeLog.js';

describe('sanitizeLog', () => {
  test('redacts sensitive nested fields', () => {
    expect(
      sanitizeLog({
        password: 'secret',
        headers: {
          cookie: 'sid=1',
          authorization: 'Bearer token'
        },
        captcha: 'abcd',
        profile: {
          phone: '123',
          score: '100'
        }
      })
    ).toEqual({
      password: '[REDACTED]',
      headers: {
        cookie: '[REDACTED]',
        authorization: '[REDACTED]'
      },
      captcha: '[REDACTED]',
      profile: {
        phone: '[REDACTED]',
        score: '[REDACTED]'
      }
    });
  });
});
