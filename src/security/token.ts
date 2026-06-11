import { randomBytes, randomUUID } from 'node:crypto';

export function createToken(): string {
  return `${randomUUID()}.${randomBytes(24).toString('base64url')}`;
}
