export type SchoolSystemType = 'generic_zf' | 'new_zf' | 'old_zf' | 'zjut_cas_zf';

export type LoginType = 'password' | 'password_captcha';

export type Charset = 'utf-8' | 'gbk' | 'gb2312';

export interface SchoolConfig {
  schoolCode: string;
  schoolName: string;
  baseUrl: string;
  systemType: SchoolSystemType;
  loginType: LoginType;
  charset: Charset;
  endpoints: {
    loginPage: string;
    loginSubmit: string;
    captcha?: string;
    schedulePage?: string;
    profile: string;
    schedule: string;
    grades: string;
    exams: string;
  };
  cas?: {
    ssoEntry: string;
    loginUrl: string;
    publicKeyPath: string;
    usernameField: string;
    passwordField: string;
  };
}

export interface LoginInput {
  schoolCode: string;
  studentId: string;
  password: string;
}

export interface CaptchaLoginInput {
  captchaId: string;
  captcha: string;
}

export type LoginResult =
  | {
      status: 'success';
      token: string;
      expiresIn: number;
    }
  | {
      status: 'need_captcha';
      captchaId: string;
      captchaImageBase64: string;
    }
  | {
      status: 'failed';
      code: import('../../common/errors.js').ErrorCode;
      message: string;
    };
