import { AppError, ErrorCode } from '../common/errors.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import { ZFSession } from '../zf/client/ZFSession.js';

export function resolveSession(sessionStore: MemorySessionStore, token: string): ZFSession {
  const record = sessionStore.get(token);
  if (!record) {
    throw new AppError(ErrorCode.SESSION_EXPIRED, 'session expired', 401);
  }

  return ZFSession.fromRecord(record);
}
