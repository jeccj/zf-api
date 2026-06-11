import { CookieJar } from 'tough-cookie';
import { request } from 'undici';
import { AppError, ErrorCode } from '../../common/errors.js';
import { decodeResponse } from '../../common/decodeResponse.js';
import { env } from '../../config/env.js';
import { getSchoolConfig } from '../../config/schools.js';
import { hashStudentId } from '../../security/encrypt.js';
import { createToken } from '../../security/token.js';
import type { MemorySessionStore } from '../../store/MemorySessionStore.js';
import { encryptZjutCasPassword, isCasLoginUrl, parseCasLoginForm } from '../cas/zjutCas.js';
import type { ZFSession } from '../client/ZFSession.js';
import { parseExams } from '../parsers/exam.parser.js';
import { parseExamJson } from '../parsers/examJson.parser.js';
import { parseGradeJson } from '../parsers/gradeJson.parser.js';
import { parseGrades } from '../parsers/grade.parser.js';
import { parseJsonText } from '../parsers/jsonParserUtils.js';
import { parseProfile } from '../parsers/profile.parser.js';
import { parseScheduleJson } from '../parsers/scheduleJson.parser.js';
import type { ExamItem } from '../types/exam.types.js';
import type { GradeItem } from '../types/grade.types.js';
import type { StudentProfile } from '../types/profile.types.js';
import type { CourseScheduleItem } from '../types/schedule.types.js';
import type { CaptchaLoginInput, LoginInput, LoginResult, SchoolConfig } from '../types/zf.types.js';
import type { BaseZFAdapter } from './BaseZFAdapter.js';

interface HttpResult {
  statusCode: number;
  finalUrl: string;
  body: Buffer;
  headers: Record<string, string | string[] | undefined>;
}

export class ZjutCasAdapter implements BaseZFAdapter {
  constructor(private readonly sessionStore: MemorySessionStore) {}

  async login(input: LoginInput): Promise<LoginResult> {
    const school = this.requireZjutSchool(input.schoolCode);
    const cas = school.cas;
    if (!cas) {
      throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'ZJUT CAS config missing', 500);
    }

    const cookieJar = new CookieJar();
    await this.requestWithCookies(new URL(school.endpoints.loginPage, school.baseUrl).toString(), {
      method: 'GET',
      cookieJar
    });

    const casEntry = new URL(cas.ssoEntry, school.baseUrl).toString();
    const casPage = await this.requestWithCookies(casEntry, {
      method: 'GET',
      cookieJar
    });
    const casHtml = decodeResponse(casPage.body, school.charset);
    const form = parseCasLoginForm(casHtml, casPage.finalUrl || cas.loginUrl);
    const publicKey = await this.fetchPublicKey(form.action, cas.publicKeyPath, cookieJar);
    const encryptedPassword = encryptZjutCasPassword(input.password, publicKey);
    const fields = {
      ...form.fields,
      [cas.usernameField]: input.studentId,
      [cas.passwordField]: encryptedPassword
    };

    const loginResult = await this.requestWithCookies(form.action, {
      method: 'POST',
      body: new URLSearchParams(fields).toString(),
      headers: {
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
      },
      cookieJar
    });

    if (loginResult.statusCode >= 400 || isCasLoginUrl(loginResult.finalUrl)) {
      return {
        status: 'failed',
        code: ErrorCode.INVALID_CREDENTIALS,
        message: 'zjut cas login failed'
      };
    }

    const token = createToken();
    this.sessionStore.set({
      token,
      schoolCode: school.schoolCode,
      studentIdHash: hashStudentId(input.studentId),
      cookieJarJson: cookieJar.toJSON(),
      expiresAt: Date.now() + env.SESSION_TTL_SECONDS * 1000,
      createdAt: Date.now()
    });

    return {
      status: 'success',
      token,
      expiresIn: env.SESSION_TTL_SECONDS
    };
  }

  async continueLoginWithCaptcha(_input: CaptchaLoginInput): Promise<LoginResult> {
    return {
      status: 'failed',
      code: ErrorCode.CAPTCHA_INVALID,
      message: 'zjut cas login does not use local captcha flow'
    };
  }

  async getProfile(session: ZFSession): Promise<StudentProfile> {
    const school = this.requireZjutSchool(session.schoolCode);
    const result = await this.requestWithCookies(new URL(school.endpoints.profile, school.baseUrl).toString(), {
      method: 'GET',
      cookieJar: session.cookieJar
    });
    const html = decodeResponse(result.body, school.charset);
    return parseProfile(html);
  }

  async getSchedule(
    session: ZFSession,
    input: { year: string; term: string }
  ): Promise<CourseScheduleItem[]> {
    const school = this.requireZjutSchool(session.schoolCode);
    if (school.endpoints.schedulePage) {
      await this.requestWithCookies(new URL(school.endpoints.schedulePage, school.baseUrl).toString(), {
        method: 'GET',
        cookieJar: session.cookieJar
      });
    }

    const result = await this.requestWithCookies(new URL(school.endpoints.schedule, school.baseUrl).toString(), {
      method: 'POST',
      body: new URLSearchParams({
        xnm: input.year,
        xqm: mapZjutTerm(input.term)
      }).toString(),
      headers: {
        accept: 'application/json,*/*',
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
      },
      cookieJar: session.cookieJar
    });
    return parseScheduleJson(JSON.parse(decodeResponse(result.body, school.charset)));
  }

  async getGrades(session: ZFSession, input: { year?: string; term?: string }): Promise<GradeItem[]> {
    const school = this.requireZjutSchool(session.schoolCode);
    const result = await this.requestWithCookies(new URL(school.endpoints.grades, school.baseUrl).toString(), {
      method: 'POST',
      body: new URLSearchParams({
        ...(input.year ? { xnm: input.year } : {}),
        ...(input.term ? { xqm: mapZjutTerm(input.term) } : {})
      }).toString(),
      headers: {
        accept: 'application/json,text/html,*/*',
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
      },
      cookieJar: session.cookieJar
    });
    const text = decodeResponse(result.body, school.charset);
    const json = parseJsonText(text);
    return json ? parseGradeJson(json) : parseGrades(text);
  }

  async getExams(session: ZFSession, input: { year: string; term: string }): Promise<ExamItem[]> {
    const school = this.requireZjutSchool(session.schoolCode);
    const result = await this.requestWithCookies(new URL(school.endpoints.exams, school.baseUrl).toString(), {
      method: 'POST',
      body: new URLSearchParams({
        xnm: input.year,
        xqm: mapZjutTerm(input.term)
      }).toString(),
      headers: {
        accept: 'application/json,text/html,*/*',
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
      },
      cookieJar: session.cookieJar
    });
    const text = decodeResponse(result.body, school.charset);
    const json = parseJsonText(text);
    return json ? parseExamJson(json) : parseExams(text);
  }

  private async fetchPublicKey(
    formAction: string,
    publicKeyPath: string,
    cookieJar: CookieJar
  ): Promise<{ modulus: string; exponent: string }> {
    const url = new URL(publicKeyPath, formAction).toString();
    const result = await this.requestWithCookies(url, {
      method: 'GET',
      headers: {
        accept: 'application/json,*/*'
      },
      cookieJar
    });
    const payload = JSON.parse(result.body.toString('utf8')) as Partial<{
      modulus: unknown;
      exponent: unknown;
    }>;
    if (!payload.modulus || !payload.exponent) {
      throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'CAS public key invalid', 500);
    }
    return {
      modulus: String(payload.modulus),
      exponent: String(payload.exponent)
    };
  }

  private async requestWithCookies(
    url: string,
    options: {
      method: 'GET' | 'POST';
      cookieJar: CookieJar;
      body?: string;
      headers?: Record<string, string>;
    },
    redirectLimit = 8
  ): Promise<HttpResult> {
    let currentUrl = url;
    let currentMethod = options.method;
    let currentBody = options.body;
    let currentHeaders = options.headers ?? {};

    for (let redirectCount = 0; redirectCount <= redirectLimit; redirectCount += 1) {
      const cookie = await options.cookieJar.getCookieString(currentUrl);
      const response = await request(currentUrl, {
        method: currentMethod,
        body: currentBody,
        headers: {
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.7',
          'user-agent': 'Mozilla/5.0 zf-api/0.1',
          ...(cookie ? { cookie } : {}),
          ...currentHeaders
        },
        bodyTimeout: env.REQUEST_TIMEOUT_MS,
        headersTimeout: env.REQUEST_TIMEOUT_MS
      });

      await this.storeSetCookies(options.cookieJar, currentUrl, response.headers);
      const location = headerValue(response.headers, 'location');
      if (response.statusCode >= 300 && response.statusCode < 400 && location) {
        await response.body.text();
        currentUrl = new URL(location, currentUrl).toString();
        if (response.statusCode !== 307 && response.statusCode !== 308) {
          currentMethod = 'GET';
          currentBody = undefined;
          currentHeaders = {};
        }
        continue;
      }

      const body = Buffer.from(await response.body.arrayBuffer());
      return {
        statusCode: response.statusCode,
        finalUrl: currentUrl,
        body,
        headers: response.headers as Record<string, string | string[] | undefined>
      };
    }

    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'too many CAS redirects', 500);
  }

  private async storeSetCookies(
    cookieJar: CookieJar,
    url: string,
    headers: Record<string, string | string[] | undefined>
  ): Promise<void> {
    const setCookie = headers['set-cookie'];
    const values = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
    for (const value of values) {
      await cookieJar.setCookie(String(value), url);
    }
  }

  private requireZjutSchool(schoolCode: string): SchoolConfig {
    const school = getSchoolConfig(schoolCode);
    if (!school || school.systemType !== 'zjut_cas_zf') {
      throw new AppError(ErrorCode.PARAM_INVALID, 'unknown zjut schoolCode', 400);
    }
    return school;
  }
}

function mapZjutTerm(term: string): string {
  return (
    {
      '1': '3',
      '2': '12',
      '3': '16'
    }[term] ?? term
  );
}

function headerValue(headers: Record<string, string | string[] | undefined>, name: string): string {
  const value = headers[name] ?? headers[name.toLowerCase()] ?? headers[name.toUpperCase()];
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}
