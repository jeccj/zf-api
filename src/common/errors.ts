export enum ErrorCode {
  OK = 0,

  NEED_CAPTCHA = 1001,
  INVALID_CREDENTIALS = 1002,
  SESSION_EXPIRED = 1003,
  CAPTCHA_INVALID = 1004,
  ZF_SYSTEM_MAINTENANCE = 1005,
  ZF_REQUEST_TIMEOUT = 1006,
  SCHOOL_ADAPTER_FAILED = 1007,

  PARAM_INVALID = 2001,
  UNAUTHORIZED = 2002,
  FORBIDDEN = 2003,
  RATE_LIMITED = 2004,

  INTERNAL_ERROR = 5000
}

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function statusCodeForError(code: ErrorCode): number {
  switch (code) {
    case ErrorCode.NEED_CAPTCHA:
      return 200;
    case ErrorCode.INVALID_CREDENTIALS:
    case ErrorCode.SESSION_EXPIRED:
      return 401;
    case ErrorCode.CAPTCHA_INVALID:
    case ErrorCode.PARAM_INVALID:
      return 400;
    case ErrorCode.RATE_LIMITED:
      return 429;
    case ErrorCode.ZF_REQUEST_TIMEOUT:
      return 504;
    default:
      return 500;
  }
}
