import type { FastifyInstance } from 'fastify';
import { ErrorCode } from '../common/errors.js';
import { fail, ok } from '../common/response.js';
import { env } from '../config/env.js';
import type { AppServices } from '../app.js';
import { termQuerySchema } from '../zf/login/loginSchemas.js';
import { bearerToken, ensureRateLimit, requestId } from './routeUtils.js';

export async function registerGradeRoutes(app: FastifyInstance, services: AppServices): Promise<void> {
  app.get('/grades', async (request, reply) => {
    const rid = requestId(request);
    const token = bearerToken(request);
    ensureRateLimit(
      services.rateLimitStore,
      `query:${token}`,
      env.RATE_LIMIT_QUERY_PER_MINUTE,
      60_000
    );
    const parsed = termQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      reply.status(400).send(fail(ErrorCode.PARAM_INVALID, 'invalid term query', rid));
      return;
    }

    const data = await services.gradeService.getGrades(token, {
      ...parsed.data,
      refresh: parsed.data.refresh ?? false
    });
    reply.send(ok(data, rid));
  });
}
