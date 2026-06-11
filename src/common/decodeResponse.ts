import iconv from 'iconv-lite';
import { AppError, ErrorCode } from './errors.js';
import type { Charset } from '../zf/types/zf.types.js';

export function decodeResponse(buffer: Buffer, charset: Charset): string {
  try {
    if (charset === 'utf-8') {
      return buffer.toString('utf8');
    }

    return iconv.decode(buffer, charset);
  } catch {
    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'response decode failed', 500);
  }
}
