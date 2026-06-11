import { describe, expect, test } from 'vitest';
import { MemoryCaptchaStore } from '../../store/MemoryCaptchaStore.js';

describe('MemoryCaptchaStore', () => {
  test('returns null for expired captcha state', () => {
    const store = new MemoryCaptchaStore();
    store.set({
      captchaId: 'captcha',
      schoolCode: 'demo',
      studentId: '20240001',
      password: 'secret',
      cookieJarJson: {},
      hiddenFields: {},
      expiresAt: Date.now() - 1,
      createdAt: Date.now() - 1000
    });

    expect(store.get('captcha')).toBeNull();
  });

  test('stores and deletes active captcha state', () => {
    const store = new MemoryCaptchaStore();
    const state = {
      captchaId: 'captcha',
      schoolCode: 'demo',
      studentId: '20240001',
      password: 'secret',
      cookieJarJson: {},
      hiddenFields: {},
      expiresAt: Date.now() + 1000,
      createdAt: Date.now()
    };
    store.set(state);
    expect(store.get('captcha')).toEqual(state);
    store.delete('captcha');
    expect(store.get('captcha')).toBeNull();
  });
});
