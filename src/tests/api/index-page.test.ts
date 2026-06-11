import { describe, expect, test } from 'vitest';
import { buildApp } from '../../app.js';

describe('index test page', () => {
  test('serves the API status console at root', async () => {
    const app = await buildApp();
    const response = await app.inject({ method: 'GET', url: '/' });
    await app.close();

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.body).toContain('zf-api 状态测试台');
    expect(response.body).toContain('/api/v1/auth/login');
  });
});
