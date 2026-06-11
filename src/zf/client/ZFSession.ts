import { CookieJar, type SerializedCookieJar } from 'tough-cookie';
import type { SessionRecord } from '../../store/MemorySessionStore.js';

export class ZFSession {
  constructor(
    public readonly token: string,
    public readonly schoolCode: string,
    public readonly studentIdHash: string,
    public readonly cookieJar: CookieJar
  ) {}

  static fromRecord(record: SessionRecord): ZFSession {
    return new ZFSession(
      record.token,
      record.schoolCode,
      record.studentIdHash,
      CookieJar.fromJSON(record.cookieJarJson as SerializedCookieJar)
    );
  }
}
