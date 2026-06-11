export interface SessionRecord {
  token: string;
  schoolCode: string;
  studentIdHash: string;
  cookieJarJson: unknown;
  expiresAt: number;
  createdAt: number;
}

export class MemorySessionStore {
  private readonly records = new Map<string, SessionRecord>();

  set(record: SessionRecord): void {
    this.records.set(record.token, record);
  }

  get(token: string): SessionRecord | null {
    const record = this.records.get(token);
    if (!record) {
      return null;
    }

    if (record.expiresAt <= Date.now()) {
      this.records.delete(token);
      return null;
    }

    return record;
  }

  delete(token: string): void {
    this.records.delete(token);
  }

  cleanupExpired(): void {
    const now = Date.now();
    for (const [token, record] of this.records.entries()) {
      if (record.expiresAt <= now) {
        this.records.delete(token);
      }
    }
  }
}
