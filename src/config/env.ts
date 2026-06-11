import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  JWT_SECRET: z.string().default('dev_jwt_secret_replace_before_production'),
  SESSION_ENCRYPTION_KEY: z.string().default('0123456789abcdef0123456789abcdef'),
  DATABASE_PATH: z.string().default('./data/zf-api-lite.db'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  DEFAULT_SCHOOL_CODE: z.string().default('demo'),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(7200),
  CAPTCHA_TTL_SECONDS: z.coerce.number().int().positive().default(300),
  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(21600),
  RATE_LIMIT_LOGIN_PER_MINUTE: z.coerce.number().int().positive().default(5),
  RATE_LIMIT_QUERY_PER_MINUTE: z.coerce.number().int().positive().default(30)
});

export type Env = z.infer<typeof envSchema> & {
  DATABASE_PATH_ABSOLUTE: string;
};

export function loadEnv(): Env {
  const parsed = envSchema.parse(process.env);

  if (parsed.NODE_ENV === 'production' && parsed.JWT_SECRET.includes('replace')) {
    throw new Error('JWT_SECRET must be configured in production');
  }

  if (Buffer.byteLength(parsed.SESSION_ENCRYPTION_KEY, 'utf8') !== 32) {
    throw new Error('SESSION_ENCRYPTION_KEY must be exactly 32 bytes');
  }

  const databasePath = resolve(parsed.DATABASE_PATH);
  mkdirSync(dirname(databasePath), { recursive: true });

  return {
    ...parsed,
    DATABASE_PATH_ABSOLUTE: databasePath
  };
}

export const env = loadEnv();
