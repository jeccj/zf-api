import Fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { AppError, ErrorCode, statusCodeForError } from './common/errors.js';
import { fail } from './common/response.js';
import { env } from './config/env.js';
import { openSQLite } from './db/sqlite.js';
import { AuthService } from './services/AuthService.js';
import { ExamService } from './services/ExamService.js';
import { GradeService } from './services/GradeService.js';
import { ProfileService } from './services/ProfileService.js';
import { ScheduleService } from './services/ScheduleService.js';
import { MemoryCaptchaStore } from './store/MemoryCaptchaStore.js';
import { MemoryRateLimitStore } from './store/MemoryRateLimitStore.js';
import { MemorySessionStore } from './store/MemorySessionStore.js';
import { SQLiteCacheStore } from './store/SQLiteCacheStore.js';
import { AdapterFactory } from './zf/adapters/AdapterFactory.js';
import { registerRoutes } from './api/routes.js';
import { finalHtml as indexPageHtml } from './ui/indexPage.js';

export interface AppServices {
  sessionStore: MemorySessionStore;
  captchaStore: MemoryCaptchaStore;
  rateLimitStore: MemoryRateLimitStore;
  cacheStore: SQLiteCacheStore;
  authService: AuthService;
  profileService: ProfileService;
  scheduleService: ScheduleService;
  gradeService: GradeService;
  examService: ExamService;
}

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    genReqId: () => randomUUID(),
    logger: false
  });
  const services = buildServices();

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode || statusCodeForError(error.code)).send(fail(error.code, error.message, request.id));
      return;
    }

    reply.status(500).send(fail(ErrorCode.INTERNAL_ERROR, 'internal error', request.id));
  });

  app.get('/', async (_request, reply) => reply.type('text/html; charset=utf-8').send(indexPageHtml));
  app.get('/index.html', async (_request, reply) => reply.type('text/html; charset=utf-8').send(indexPageHtml));
  app.get('/health', async () => ({ ok: true }));
  await registerRoutes(app, services);
  return app;
}

function buildServices(): AppServices {
  const sessionStore = new MemorySessionStore();
  const captchaStore = new MemoryCaptchaStore();
  const rateLimitStore = new MemoryRateLimitStore();
  const cacheStore = new SQLiteCacheStore(openSQLite(env.DATABASE_PATH_ABSOLUTE));
  const adapterFactory = new AdapterFactory(sessionStore, captchaStore);

  return {
    sessionStore,
    captchaStore,
    rateLimitStore,
    cacheStore,
    authService: new AuthService(adapterFactory, sessionStore),
    profileService: new ProfileService(adapterFactory, sessionStore, cacheStore),
    scheduleService: new ScheduleService(adapterFactory, sessionStore, cacheStore),
    gradeService: new GradeService(adapterFactory, sessionStore, cacheStore),
    examService: new ExamService(adapterFactory, sessionStore, cacheStore)
  };
}
