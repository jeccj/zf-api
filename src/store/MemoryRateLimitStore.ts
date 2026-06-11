interface RateLimitWindow {
  count: number;
  resetAt: number;
}

export class MemoryRateLimitStore {
  private readonly windows = new Map<string, RateLimitWindow>();

  hit(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const current = this.windows.get(key);

    if (!current || current.resetAt <= now) {
      this.windows.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (current.count >= limit) {
      return false;
    }

    current.count += 1;
    return true;
  }
}
