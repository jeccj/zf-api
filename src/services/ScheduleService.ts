import type { SQLiteCacheStore } from '../store/SQLiteCacheStore.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import type { AdapterFactory } from '../zf/adapters/AdapterFactory.js';
import type { CourseScheduleItem } from '../zf/types/schedule.types.js';
import { resolveSession } from './sessionResolver.js';

export class ScheduleService {
  constructor(
    private readonly adapterFactory: AdapterFactory,
    private readonly sessionStore: MemorySessionStore,
    private readonly cacheStore: SQLiteCacheStore
  ) {}

  async getSchedule(
    token: string,
    input: { year: string; term: string; refresh: boolean }
  ): Promise<CourseScheduleItem[]> {
    const session = resolveSession(this.sessionStore, token);
    const cacheKey = `schedule:${session.studentIdHash}:${input.year}:${input.term}`;
    if (!input.refresh) {
      const cached = this.cacheStore.get<CourseScheduleItem[]>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const data = await this.adapterFactory.getAdapter(session.schoolCode).getSchedule(session, input);
    this.cacheStore.set(cacheKey, data, 6 * 60 * 60);
    return data;
  }
}
