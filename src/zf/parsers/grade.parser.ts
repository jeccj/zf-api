import type { GradeItem } from '../types/grade.types.js';
import { firstValue, loadHtml, optionalNumber, readTables } from './parserUtils.js';

export function parseGrades(html: string): GradeItem[] {
  const $ = loadHtml(html);
  return readTables($).flatMap((row) => {
    const courseName = firstValue(row, ['课程名称', '课程', 'kcmc', 'courseName']);
    const score = firstValue(row, ['成绩', '总评成绩', 'cj', 'score']);
    if (!courseName || !score) {
      return [];
    }

    const item: GradeItem = {
      courseName,
      credit: optionalNumber(firstValue(row, ['学分', 'xf', 'credit'])),
      score,
      gradePoint: optionalNumber(firstValue(row, ['绩点', 'jd', 'gradePoint'])),
      courseType: firstValue(row, ['课程性质', '课程类别', 'courseType']) || undefined,
      examType: firstValue(row, ['考试性质', '考试类型', 'examType']) || undefined,
      year: firstValue(row, ['学年', 'year']) || undefined,
      term: firstValue(row, ['学期', 'term']) || undefined
    };

    return [removeUndefined(item)];
  });
}

function removeUndefined(item: GradeItem): GradeItem {
  return Object.fromEntries(
    Object.entries(item).filter(([, value]) => value !== undefined && value !== '')
  ) as GradeItem;
}
