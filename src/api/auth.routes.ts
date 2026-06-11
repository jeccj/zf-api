import type { FastifyInstance } from 'fastify';
import { ErrorCode } from '../common/errors.js';
import { fail, ok } from '../common/response.js';
import { env } from '../config/env.js';
import type { AppServices } from '../app.js';
import { captchaLoginSchema, loginSchema } from '../zf/login/loginSchemas.js';
import { bearerToken, ensureRateLimit, requestId } from './routeUtils.js';

export async function registerAuthRoutes(app: FastifyInstance, services: AppServices): Promise<void> {
  app.post('/auth/login', async (request, reply) => {
    const rid = requestId(request);
    ensureRateLimit(
      services.rateLimitStore,
      `login:${request.ip}`,
      env.RATE_LIMIT_LOGIN_PER_MINUTE,
      60_000
    );
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      reply.status(400).send(fail(ErrorCode.PARAM_INVALID, 'invalid login input', rid));
      return;
    }

    const result = await services.authService.login(parsed.data);
    if (result.status === 'success') {
      reply.send(ok({ token: result.token, expiresIn: result.expiresIn }, rid));
      return;
    }

    if (result.status === 'need_captcha') {
      reply.send({
        code: ErrorCode.NEED_CAPTCHA,
        message: 'need captcha',
        data: {
          captchaId: result.captchaId,
          captchaImageBase64: result.captchaImageBase64
        },
        requestId: rid
      });
      return;
    }

    reply.status(401).send(fail(result.code, result.message, rid));
  });

  app.post('/auth/login/captcha', async (request, reply) => {
    const rid = requestId(request);
    ensureRateLimit(
      services.rateLimitStore,
      `login:${request.ip}`,
      env.RATE_LIMIT_LOGIN_PER_MINUTE,
      60_000
    );
    const parsed = captchaLoginSchema.safeParse(request.body);
    if (!parsed.success) {
      reply.status(400).send(fail(ErrorCode.PARAM_INVALID, 'invalid captcha input', rid));
      return;
    }

    const result = await services.authService.continueLoginWithCaptcha(parsed.data);
    if (result.status === 'success') {
      reply.send(ok({ token: result.token, expiresIn: result.expiresIn }, rid));
      return;
    }

    if (result.status === 'need_captcha') {
      reply.send({
        code: ErrorCode.NEED_CAPTCHA,
        message: 'need captcha',
        data: {
          captchaId: result.captchaId,
          captchaImageBase64: result.captchaImageBase64
        },
        requestId: rid
      });
      return;
    }

    reply.status(result.code === ErrorCode.CAPTCHA_INVALID ? 400 : 401).send(fail(result.code, result.message, rid));
  });

  app.post('/auth/logout', async (request, reply) => {
    const token = bearerToken(request);
    services.authService.logout(token);
    reply.send(ok({ success: true }, requestId(request)));
  });
}
