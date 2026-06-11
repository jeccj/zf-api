import { logger } from './common/logger.js';
import { env } from './config/env.js';
import { buildApp } from './app.js';

const app = await buildApp();

try {
  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  logger.info('zf-api started', { port: env.PORT });
} catch (error) {
  logger.error('zf-api failed to start', error);
  process.exit(1);
}
