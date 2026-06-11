import type { SQLiteCacheStore } from '../store/SQLiteCacheStore.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import type { AdapterFactory } from '../zf/adapters/AdapterFactory.js';
import type { StudentProfile } from '../zf/types/profile.types.js';
import { resolveSession } from './sessionResolver.js';

export class ProfileService {
  constructor(
    private readonly adapterFactory: AdapterFactory,
    private readonly sessionStore: MemorySessionStore,
    private readonly cacheStore: SQLiteCacheStore
  ) {}

  async getProfile(token: string, refresh: boolean): Promise<StudentProfile> {
    const session = resolveSession(this.sessionStore, token);
    const cacheKey = `profile:${session.studentIdHash}`;
    if (!refresh) {
      const cached = this.cacheStore.get<StudentProfile>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const data = await this.adapterFactory.getAdapter(session.schoolCode).getProfile(session);
    this.cacheStore.set(cacheKey, data, 24 * 60 * 60);
    return data;
  }
}
