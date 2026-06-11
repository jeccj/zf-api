import type { GradeItem } from '../types/grade.types.js';
import { extractRows, getNumber, getString, removeEmpty } from './jsonParserUtils.js';

export function parseGradeJson(payload: unknown): GradeItem[] {
  return extractRows(payload).flatMap((row) => {
    const courseName = getString(row, ['kcmc', 'courseName', '课程名称']);
    const score = getString(row, ['cj', 'bfzcj', 'zcj', 'cjmc', 'score', '成绩']);
    if (!courseName || !score) {
      return [];
    }

    const item: GradeItem = {
      courseName,
      credit: getNumber(row, ['xf', 'credit', '学分']),
      score,
      gradePoint: getNumber(row, ['jd', 'gradePoint', '绩点']),
      courseType: getString(row, ['kcxzmc', 'kclbmc', 'courseType', '课程性质']) || undefined,
      examType: getString(row, ['ksxz', 'khfsmc', 'examType', '考试性质']) || undefined,
      year: getString(row, ['xnm', 'xnmc', 'year', '学年']) || undefined,
      term: getString(row, ['xqm', 'xqmmc', 'term', '学期']) || undefined
    };

    return [removeEmpty(item)];
  });
}
