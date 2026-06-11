import { AppError, ErrorCode } from '../common/errors.js';
import type { MemorySessionStore } from '../store/MemorySessionStore.js';
import type { AdapterFactory } from '../zf/adapters/AdapterFactory.js';
import type { CaptchaLoginInput, LoginInput, LoginResult } from '../zf/types/zf.types.js';

export class AuthService {
  constructor(
    private readonly adapterFactory: AdapterFactory,
    private readonly sessionStore: MemorySessionStore
  ) {}

  login(input: LoginInput): Promise<LoginResult> {
    return this.adapterFactory.getAdapter(input.schoolCode).login(input);
  }

  continueLoginWithCaptcha(input: CaptchaLoginInput): Promise<LoginResult> {
    return this.adapterFactory.getAdapter('demo').continueLoginWithCaptcha(input);
  }

  logout(token: string): void {
    if (!token) {
      throw new AppError(ErrorCode.UNAUTHORIZED, 'missing token', 401);
    }
    this.sessionStore.delete(token);
  }
}
