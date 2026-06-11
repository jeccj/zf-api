import type { SQLiteCacheStore } from '../store/SQLiteCacheStore.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import type { AdapterFactory } from '../zf/adapters/AdapterFactory.js';
import type { GradeItem } from '../zf/types/grade.types.js';
import { resolveSession } from './sessionResolver.js';

export class GradeService {
  constructor(
    private readonly adapterFactory: AdapterFactory,
    private readonly sessionStore: MemorySessionStore,
    private readonly cacheStore: SQLiteCacheStore
  ) {}

  async getGrades(token: string, input: { year: string; term: string; refresh: boolean }): Promise<GradeItem[]> {
    const session = resolveSession(this.sessionStore, token);
    const cacheKey = `grades:${session.studentIdHash}:${input.year}:${input.term}`;
    if (!input.refresh) {
      const cached = this.cacheStore.get<GradeItem[]>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const data = await this.adapterFactory.getAdapter(session.schoolCode).getGrades(session, input);
    this.cacheStore.set(cacheKey, data, 60 * 60);
    return data;
  }
}
