import type { ExamItem } from '../types/exam.types.js';
import { firstValue, loadHtml, readTables } from './parserUtils.js';

export function parseExams(html: string): ExamItem[] {
  const $ = loadHtml(html);
  return readTables($).flatMap((row) => {
    const courseName = firstValue(row, ['课程名称', '课程', 'kcmc', 'courseName']);
    if (!courseName) {
      return [];
    }

    const item: ExamItem = {
      courseName,
      examTime: firstValue(row, ['考试时间', '时间', 'examTime']) || undefined,
      location: firstValue(row, ['考试地点', '地点', 'location']) || undefined,
      seatNumber: firstValue(row, ['座位号', '座号', 'seatNumber']) || undefined,
      examType: firstValue(row, ['考试类型', '考试性质', 'examType']) || undefined
    };

    return [removeUndefined(item)];
  });
}

function removeUndefined(item: ExamItem): ExamItem {
  return Object.fromEntries(
    Object.entries(item).filter(([, value]) => value !== undefined && value !== '')
  ) as ExamItem;
}
