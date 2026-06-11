import { describe, expect, test } from 'vitest';
import { MemorySessionStore } from '../../store/MemorySessionStore.js';

describe('MemorySessionStore', () => {
  test('returns null for expired sessions and removes them', () => {
    const store = new MemorySessionStore();
    store.set({
      token: 'token',
      schoolCode: 'demo',
      studentIdHash: 'hash',
      cookieJarJson: {},
      expiresAt: Date.now() - 1,
      createdAt: Date.now() - 1000
    });

    expect(store.get('token')).toBeNull();
  });

  test('stores and deletes active sessions', () => {
    const store = new MemorySessionStore();
    const record = {
      token: 'token',
      schoolCode: 'demo',
      studentIdHash: 'hash',
      cookieJarJson: {},
      expiresAt: Date.now() + 1000,
      createdAt: Date.now()
    };
    store.set(record);
    expect(store.get('token')).toEqual(record);
    store.delete('token');
    expect(store.get('token')).toBeNull();
  });
});
