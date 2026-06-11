import type { FastifyInstance } from 'fastify';
import type { AppServices } from '../app.js';
import { registerAuthRoutes } from './auth.routes.js';
import { registerExamRoutes } from './exam.routes.js';
import { registerGradeRoutes } from './grade.routes.js';
import { registerProfileRoutes } from './profile.routes.js';
import { registerScheduleRoutes } from './schedule.routes.js';

export async function registerRoutes(app: FastifyInstance, services: AppServices): Promise<void> {
  await app.register(async (api) => {
    await registerAuthRoutes(api, services);
    await registerProfileRoutes(api, services);
    await registerScheduleRoutes(api, services);
    await registerGradeRoutes(api, services);
    await registerExamRoutes(api, services);
  }, { prefix: '/api/v1' });
}
