import type { CourseScheduleItem } from '../types/schedule.types.js';
import { cleanText, parseSections, parseWeekday, parseWeeks } from './parserUtils.js';

type JsonObject = Record<string, unknown>;

export function parseScheduleJson(payload: unknown): CourseScheduleItem[] {
  const rows = findScheduleRows(payload);
  return rows.flatMap((row) => rowToSchedule(row));
}

function findScheduleRows(payload: unknown): JsonObject[] {
  if (!payload || typeof payload !== 'object') {
    return [];
  }

  const direct = getByPath(payload, 'kbList');
  if (Array.isArray(direct)) {
    return direct.filter(isJsonObject);
  }

  const candidates = collectArrayCandidates(payload);
  const selected = candidates
    .map((rows) => ({
      rows,
      score: rows.slice(0, 5).reduce((sum, row) => sum + scoreScheduleRow(row), 0)
    }))
    .sort((a, b) => b.score - a.score)[0];

  return selected && selected.score > 0 ? selected.rows : [];
}

function rowToSchedule(row: JsonObject): CourseScheduleItem[] {
  const courseName = getString(row, ['kcmc', 'courseName', '课程名称', 'title']);
  const teacher = getString(row, ['xm', 'jsxm', 'teacher', '教师']);
  const weekday = parseWeekday(getString(row, ['xqj', 'skxq', 'weekday', '星期']));
  const sectionText = getString(row, ['jcs', 'jc', 'skjc', 'section', '节次']);
  const sections = parseSections(sectionText);
  const weeksText = getString(row, ['zcd', 'skzc', 'weeks', '周次']);
  const weeks = parseWeeks(weeksText);

  if (!courseName || weekday === null || !sections) {
    return [];
  }

  const classroom = getString(row, ['cdmc', 'jxcdmc', 'classroom', '教室']);
  const campus = getString(row, ['xqmc', 'campus', '校区']);
  const rawText = [courseName, teacher, String(weekday), sectionText, weeksText, classroom, campus]
    .map(cleanText)
    .filter(Boolean)
    .join(' ');

  const item: CourseScheduleItem = {
    courseName,
    teacher: teacher || undefined,
    weekday,
    startSection: sections.startSection,
    endSection: sections.endSection,
    weeks,
    classroom: classroom || undefined,
    campus: campus || undefined,
    rawText
  };

  return [removeUndefined(item)];
}

function scoreScheduleRow(row: JsonObject): number {
  return (
    (getString(row, ['kcmc', 'courseName']) ? 4 : 0) +
    (getString(row, ['xqj', 'weekday']) ? 2 : 0) +
    (getString(row, ['jcs', 'jc', 'section']) ? 2 : 0) +
    (getString(row, ['zcd', 'weeks']) ? 1 : 0)
  );
}

function collectArrayCandidates(value: unknown): JsonObject[][] {
  if (Array.isArray(value)) {
    const current = value.filter(isJsonObject);
    return [
      ...(current.length > 0 ? [current] : []),
      ...value.flatMap((item) => collectArrayCandidates(item))
    ];
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((child) => collectArrayCandidates(child));
  }

  return [];
}

function getByPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    if (!value || typeof value !== 'object') {
      return undefined;
    }
    return (value as Record<string, unknown>)[key];
  }, source);
}

function getString(row: JsonObject, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim()) {
      return cleanText(String(value));
    }
  }
  return '';
}

function isJsonObject(value: unknown): value is JsonObject {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function removeUndefined(item: CourseScheduleItem): CourseScheduleItem {
  return Object.fromEntries(
    Object.entries(item).filter(([, value]) => value !== undefined && value !== '')
  ) as CourseScheduleItem;
}
