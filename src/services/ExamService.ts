import type { SQLiteCacheStore } from '../store/SQLiteCacheStore.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import type { AdapterFactory } from '../zf/adapters/AdapterFactory.js';
import type { ExamItem } from '../zf/types/exam.types.js';
import { resolveSession } from './sessionResolver.js';

export class ExamService {
  constructor(
    private readonly adapterFactory: AdapterFactory,
    private readonly sessionStore: MemorySessionStore,
    private readonly cacheStore: SQLiteCacheStore
  ) {}

  async getExams(token: string, input: { year: string; term: string; refresh: boolean }): Promise<ExamItem[]> {
    const session = resolveSession(this.sessionStore, token);
    const cacheKey = `exams:${session.studentIdHash}:${input.year}:${input.term}`;
    if (!input.refresh) {
      const cached = this.cacheStore.get<ExamItem[]>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const data = await this.adapterFactory.getAdapter(session.schoolCode).getExams(session, input);
    this.cacheStore.set(cacheKey, data, 6 * 60 * 60);
    return data;
  }
}
