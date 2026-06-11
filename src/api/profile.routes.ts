import type { FastifyInstance } from 'fastify';
import type { AppServices } from '../app.js';
import { env } from '../config/env.js';
import { bearerToken, ensureRateLimit, requestId } from './routeUtils.js';
import { ok } from '../common/response.js';

export async function registerProfileRoutes(app: FastifyInstance, services: AppServices): Promise<void> {
  app.get('/profile', async (request, reply) => {
    const token = bearerToken(request);
    ensureRateLimit(
      services.rateLimitStore,
      `query:${token}`,
      env.RATE_LIMIT_QUERY_PER_MINUTE,
      60_000
    );
    const query = request.query as { refresh?: string };
    const data = await services.profileService.getProfile(token, query.refresh === 'true');
    reply.send(ok(data, requestId(request)));
  });
}
