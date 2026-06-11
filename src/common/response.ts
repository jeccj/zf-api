import { ErrorCode } from './errors.js';

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
  requestId: string;
}

export function ok<T>(data: T, requestId: string): ApiResponse<T> {
  return {
    code: ErrorCode.OK,
    message: 'ok',
    data,
    requestId
  };
}

export function fail(code: ErrorCode, message: string, requestId: string): ApiResponse<null> {
  return {
    code,
    message,
    data: null,
    requestId
  };
}
