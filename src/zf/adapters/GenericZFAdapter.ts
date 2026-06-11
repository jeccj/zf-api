import { randomUUID } from 'node:crypto';
import { CookieJar, type SerializedCookieJar } from 'tough-cookie';
import { AppError, ErrorCode } from '../../common/errors.js';
import { env } from '../../config/env.js';
import { getSchoolConfig } from '../../config/schools.js';
import { hashStudentId } from '../../security/encrypt.js';
import { createToken } from '../../security/token.js';
import type { MemoryCaptchaStore } from '../../store/MemoryCaptchaStore.js';
import type { MemorySessionStore } from '../../store/MemorySessionStore.js';
import { ZFHttpClient } from '../client/ZFHttpClient.js';
import type { ZFSession } from '../client/ZFSession.js';
import { isLoginSuccessful, parseHiddenFields } from '../login/loginStateMachine.js';
import { parseExams } from '../parsers/exam.parser.js';
import { parseGrades } from '../parsers/grade.parser.js';
import { parseProfile } from '../parsers/profile.parser.js';
import { parseSchedule } from '../parsers/schedule.parser.js';
import type { BaseZFAdapter } from './BaseZFAdapter.js';
import type { ExamItem } from '../types/exam.types.js';
import type { GradeItem } from '../types/grade.types.js';
import type { StudentProfile } from '../types/profile.types.js';
import type { CourseScheduleItem } from '../types/schedule.types.js';
import type { CaptchaLoginInput, LoginInput, LoginResult, SchoolConfig } from '../types/zf.types.js';

export class GenericZFAdapter implements BaseZFAdapter {
  constructor(
    private readonly sessionStore: MemorySessionStore,
    private readonly captchaStore: MemoryCaptchaStore
  ) {}

  async login(input: LoginInput): Promise<LoginResult> {
    const school = this.requireSchool(input.schoolCode);
    const cookieJar = new CookieJar();
    const client = this.createClient(school, cookieJar);
    const loginPage = await client.getText(school.endpoints.loginPage);
    const hiddenFields = parseHiddenFields(loginPage);

    if (school.loginType === 'password_captcha') {
      const captchaPath = school.endpoints.captcha;
      if (!captchaPath) {
        throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'captcha endpoint not configured', 500);
      }

      const captchaImage = await client.getBuffer(captchaPath);
      const captchaId = randomUUID();
      this.captchaStore.set({
        captchaId,
        schoolCode: input.schoolCode,
        studentId: input.studentId,
        password: input.password,
        cookieJarJson: cookieJar.toJSON(),
        hiddenFields,
        expiresAt: Date.now() + env.CAPTCHA_TTL_SECONDS * 1000,
        createdAt: Date.now()
      });

      return {
        status: 'need_captcha',
        captchaId,
        captchaImageBase64: `data:image/png;base64,${captchaImage.toString('base64')}`
      };
    }

    return this.submitLogin(school, cookieJar, {
      ...hiddenFields,
      yhm: input.studentId,
      mm: input.password
    });
  }

  async continueLoginWithCaptcha(input: CaptchaLoginInput): Promise<LoginResult> {
    const state = this.captchaStore.get(input.captchaId);
    if (!state) {
      return {
        status: 'failed',
        code: ErrorCode.CAPTCHA_INVALID,
        message: 'captcha expired or invalid'
      };
    }

    const school = this.requireSchool(state.schoolCode);
    const cookieJar = CookieJar.fromJSON(state.cookieJarJson as SerializedCookieJar);
    this.captchaStore.delete(input.captchaId);

    return this.submitLogin(school, cookieJar, {
      ...state.hiddenFields,
      yhm: state.studentId,
      mm: state.password,
      yzm: input.captcha,
      captcha: input.captcha
    });
  }

  async getProfile(session: ZFSession): Promise<StudentProfile> {
    const school = this.requireSchool(session.schoolCode);
    const html = await this.createClient(school, session.cookieJar).getText(school.endpoints.profile);
    return parseProfile(html);
  }

  async getSchedule(
    session: ZFSession,
    input: { year: string; term: string }
  ): Promise<CourseScheduleItem[]> {
    const school = this.requireSchool(session.schoolCode);
    const html = await this.createClient(school, session.cookieJar).postFormText(school.endpoints.schedule, {
      xnm: input.year,
      xqm: input.term
    });
    return parseSchedule(html);
  }

  async getGrades(session: ZFSession, input: { year?: string; term?: string }): Promise<GradeItem[]> {
    const school = this.requireSchool(session.schoolCode);
    const html = await this.createClient(school, session.cookieJar).postFormText(school.endpoints.grades, {
      ...(input.year ? { xnm: input.year } : {}),
      ...(input.term ? { xqm: input.term } : {})
    });
    return parseGrades(html);
  }

  async getExams(session: ZFSession, input: { year: string; term: string }): Promise<ExamItem[]> {
    const school = this.requireSchool(session.schoolCode);
    const html = await this.createClient(school, session.cookieJar).postFormText(school.endpoints.exams, {
      xnm: input.year,
      xqm: input.term
    });
    return parseExams(html);
  }

  private async submitLogin(
    school: SchoolConfig,
    cookieJar: CookieJar,
    form: Record<string, string>
  ): Promise<LoginResult> {
    const html = await this.createClient(school, cookieJar).postFormText(school.endpoints.loginSubmit, form);
    if (!isLoginSuccessful(html)) {
      return {
        status: 'failed',
        code: ErrorCode.INVALID_CREDENTIALS,
        message: 'invalid credentials or captcha'
      };
    }

    const token = createToken();
    const studentId = form.yhm ?? '';
    this.sessionStore.set({
      token,
      schoolCode: school.schoolCode,
      studentIdHash: hashStudentId(studentId),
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

  private createClient(school: SchoolConfig, cookieJar: CookieJar): ZFHttpClient {
    return new ZFHttpClient({
      baseUrl: school.baseUrl,
      charset: school.charset,
      cookieJar,
      timeoutMs: env.REQUEST_TIMEOUT_MS
    });
  }

  private requireSchool(schoolCode: string): SchoolConfig {
    const school = getSchoolConfig(schoolCode);
    if (!school) {
      throw new AppError(ErrorCode.PARAM_INVALID, 'unknown schoolCode', 400);
    }
    return school;
  }
}
