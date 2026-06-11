import type { CourseScheduleItem } from '../types/schedule.types.js';
import {
  firstValue,
  loadHtml,
  parseSections,
  parseWeekday,
  parseWeeks,
  readTables
} from './parserUtils.js';

export function parseSchedule(html: string): CourseScheduleItem[] {
  const $ = loadHtml(html);
  return readTables($).flatMap((row) => {
    const courseName = firstValue(row, ['课程名称', '课程', 'kcmc', 'courseName', 'title']);
    const weekday = parseWeekday(firstValue(row, ['星期', '上课星期', 'xqj', 'weekday', 'day']));
    const sections = parseSections(firstValue(row, ['节次', '课节', 'jcs', 'skjc', 'section']));
    const weeks = parseWeeks(firstValue(row, ['周次', '上课周次', 'zcd', 'skzc', 'weeks']));

    if (!courseName || weekday === null || !sections) {
      return [];
    }

    const item: CourseScheduleItem = {
      courseName,
      teacher: firstValue(row, ['教师', '老师', '任课老师', 'jsxm', 'teacher']) || undefined,
      weekday,
      startSection: sections.startSection,
      endSection: sections.endSection,
      weeks,
      classroom: firstValue(row, ['教室', '地点', '上课地点', 'jxcdmc', 'classroom']) || undefined,
      campus: firstValue(row, ['校区', 'campus']) || undefined,
      rawText: row.__rawText || undefined
    };

    return [removeUndefined(item)];
  });
}

function removeUndefined(item: CourseScheduleItem): CourseScheduleItem {
  return Object.fromEntries(
    Object.entries(item).filter(([, value]) => value !== undefined && value !== '')
  ) as CourseScheduleItem;
}
