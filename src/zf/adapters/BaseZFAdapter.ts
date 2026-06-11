import type { ZFSession } from '../client/ZFSession.js';
import type { ExamItem } from '../types/exam.types.js';
import type { GradeItem } from '../types/grade.types.js';
import type { StudentProfile } from '../types/profile.types.js';
import type { CourseScheduleItem } from '../types/schedule.types.js';
import type { CaptchaLoginInput, LoginInput, LoginResult } from '../types/zf.types.js';

export interface BaseZFAdapter {
  login(input: LoginInput): Promise<LoginResult>;

  continueLoginWithCaptcha(input: CaptchaLoginInput): Promise<LoginResult>;

  getProfile(session: ZFSession): Promise<StudentProfile>;

  getSchedule(session: ZFSession, input: { year: string; term: string }): Promise<CourseScheduleItem[]>;

  getGrades(session: ZFSession, input: { year?: string; term?: string }): Promise<GradeItem[]>;

  getExams(session: ZFSession, input: { year: string; term: string }): Promise<ExamItem[]>;
}
