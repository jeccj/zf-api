import type { ExamItem } from '../types/exam.types.js';
import { extractRows, getString, removeEmpty } from './jsonParserUtils.js';

export function parseExamJson(payload: unknown): ExamItem[] {
  return extractRows(payload).flatMap((row) => {
    const courseName = getString(row, ['kcmc', 'courseName', '课程名称']);
    if (!courseName) {
      return [];
    }

    const item: ExamItem = {
      courseName,
      examTime: getString(row, ['kssj', 'sksj', 'examTime', '考试时间']) || undefined,
      location: getString(row, ['cdmc', 'jxdd', 'cdjc', 'location', '考试地点']) || undefined,
      seatNumber: getString(row, ['zwh', 'seatNumber', '座位号']) || undefined,
      examType: getString(row, ['ksmc', 'ksfs', 'khfs', 'examType', '考试类型']) || undefined
    };

    return [removeEmpty(item)];
  });
}
