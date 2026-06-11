export interface CaptchaPendingState {
  captchaId: string;
  schoolCode: string;
  studentId: string;
  password: string;
  cookieJarJson: unknown;
  hiddenFields: Record<string, string>;
  expiresAt: number;
  createdAt: number;
}

export class MemoryCaptchaStore {
  private readonly records = new Map<string, CaptchaPendingState>();

  set(state: CaptchaPendingState): void {
    this.records.set(state.captchaId, state);
  }

  get(captchaId: string): CaptchaPendingState | null {
    const state = this.records.get(captchaId);
    if (!state) {
      return null;
    }

    if (state.expiresAt <= Date.now()) {
      this.records.delete(captchaId);
      return null;
    }

    return state;
  }

  delete(captchaId: string): void {
    this.records.delete(captchaId);
  }

  cleanupExpired(): void {
    const now = Date.now();
    for (const [captchaId, state] of this.records.entries()) {
      if (state.expiresAt <= now) {
        this.records.delete(captchaId);
      }
    }
  }
}
