import { sanitizeLog } from '../security/sanitizeLog.js';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levelRank: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
};

function currentLevel(): LogLevel {
  const value = process.env.LOG_LEVEL;
  return value === 'debug' || value === 'warn' || value === 'error' ? value : 'info';
}

function write(level: LogLevel, message: string, meta?: unknown): void {
  if (levelRank[level] < levelRank[currentLevel()]) {
    return;
  }

  const line = JSON.stringify({
    level,
    message,
    ...(meta === undefined ? {} : { meta: sanitizeLog(meta) }),
    time: new Date().toISOString()
  });

  if (level === 'error') {
    console.error(line);
    return;
  }

  console.log(line);
}

export const logger = {
  debug: (message: string, meta?: unknown): void => write('debug', message, meta),
  info: (message: string, meta?: unknown): void => write('info', message, meta),
  warn: (message: string, meta?: unknown): void => write('warn', message, meta),
  error: (message: string, meta?: unknown): void => write('error', message, meta)
};
