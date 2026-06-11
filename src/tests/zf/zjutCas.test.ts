import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { encryptZjutCasPassword, parseCasLoginForm } from '../../zf/cas/zjutCas.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('zjut CAS helpers', () => {
  test('parses CAS login form action and hidden fields', () => {
    expect(parseCasLoginForm(fixture('cas-login.html'), 'https://oauth.zjut.edu.cn/cas/login')).toEqual({
      action:
        'https://oauth.zjut.edu.cn/cas/login;jsessionid=abc?service=http%3A%2F%2Fwww.gdjw.zjut.edu.cn%2Fsso%2Fzfiotlogin',
      fields: {
        execution: 'e1s1',
        _eventId: 'submit'
      }
    });
  });

  test('encrypts password with ZJUT rsa-utils compatible packing', () => {
    expect(encryptZjutCasPassword('abc', { exponent: '1', modulus: 'ffffffff' })).toBe('6263 0061');
  });
});
