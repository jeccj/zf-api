const sensitiveKeys = new Set([
  'password',
  'cookie',
  'set-cookie',
  'authorization',
  'captcha',
  'idcard',
  'phone',
  'email',
  'score'
]);

export function sanitizeLog(input: unknown): unknown {
  if (input === null || input === undefined) {
    return input;
  }

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeLog(item));
  }

  if (typeof input !== 'object') {
    return input;
  }

  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    output[key] = sensitiveKeys.has(key.toLowerCase()) ? '[REDACTED]' : sanitizeLog(value);
  }

  return output;
}
