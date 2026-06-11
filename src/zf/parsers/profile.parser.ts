import { AppError, ErrorCode } from '../../common/errors.js';
import type { StudentProfile } from '../types/profile.types.js';
import { firstValue, loadHtml, readKeyValuePairs } from './parserUtils.js';

export function parseProfile(html: string): StudentProfile {
  const $ = loadHtml(html);
  const pairs = readKeyValuePairs($);
  const studentId = firstValue(pairs, ['学号', '账号', '学生学号', 'xh', 'studentId', '学　号', '学 号']);
  const name = firstValue(pairs, ['姓名', '学生姓名', 'xm', 'name', '姓　名', '姓 名']);

  if (!studentId || !name) {
    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'profile fields not found', 500);
  }

  return removeUndefined({
    studentId,
    name,
    college: firstValue(pairs, ['学院', '院系', 'college', '所在学院', '学　院', '所属学院']),
    major: firstValue(pairs, ['专业', 'major', '所学专业', '专　业']),
    className: firstValue(pairs, ['班级', '行政班', 'className', '班　级', '所在班级']),
    grade: firstValue(pairs, ['年级', 'grade', '年　级']),
    campus: firstValue(pairs, ['校区', 'campus', '所在校区', '校　区'])
  });
}

function removeUndefined(profile: StudentProfile): StudentProfile {
  return Object.fromEntries(
    Object.entries(profile).filter(([, value]) => value !== undefined && value !== '')
  ) as StudentProfile;
}
