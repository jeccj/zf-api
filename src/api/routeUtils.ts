import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError, ErrorCode } from '../common/errors.js';
import { fail } from '../common/response.js';
import type { MemoryRateLimitStore } from '../store/MemoryRateLimitStore.js';

export function requestId(request: FastifyRequest): string {
  return request.id;
}

export function bearerToken(request: FastifyRequest): string {
  const header = request.headers.authorization ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match?.[1]) {
    throw new AppError(ErrorCode.UNAUTHORIZED, 'missing bearer token', 401);
  }
  return match[1];
}

export function ensureRateLimit(
  store: MemoryRateLimitStore,
  key: string,
  limit: number,
  windowMs: number
): void {
  if (!store.hit(key, limit, windowMs)) {
    throw new AppError(ErrorCode.RATE_LIMITED, 'too many requests', 429);
  }
}

export function sendError(reply: FastifyReply, code: ErrorCode, message: string, status: number, rid: string): void {
  reply.status(status).send(fail(code, message, rid));
}
