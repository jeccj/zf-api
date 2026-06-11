import { z } from 'zod';

export const loginSchema = z.object({
  schoolCode: z.string().min(1),
  studentId: z.string().min(1).max(64),
  password: z.string().min(1).max(256)
});

export const captchaLoginSchema = z.object({
  captchaId: z.string().min(1),
  captcha: z.string().min(1).max(16)
});

export const termQuerySchema = z.object({
  year: z.string().regex(/^\d{4}$/),
  term: z.enum(['1', '2', '3']),
  refresh: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true')
});
