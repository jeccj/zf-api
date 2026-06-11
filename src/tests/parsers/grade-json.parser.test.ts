import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseGradeJson } from '../../zf/parsers/gradeJson.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseGradeJson', () => {
  test('parses ZF paged grade JSON rows', () => {
    expect(parseGradeJson(JSON.parse(fixture('grades-zf.json')))).toEqual([
      {
        courseName: '高等数学',
        credit: 4,
        score: '89',
        gradePoint: 3.7,
        courseType: '必修',
        examType: '正常考试',
        year: '2025',
        term: '12'
      },
      {
        courseName: '大学英语',
        credit: 2,
        score: '优秀',
        courseType: '通识课',
        examType: '考查',
        year: '2025-2026',
        term: '第2学期'
      }
    ]);
  });

  test('returns empty array for empty items', () => {
    expect(parseGradeJson({ items: [] })).toEqual([]);
  });
});
