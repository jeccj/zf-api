import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseExamJson } from '../../zf/parsers/examJson.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseExamJson', () => {
  test('parses ZJUT ZF paged exam JSON rows', () => {
    expect(parseExamJson(JSON.parse(fixture('exams-zjut.json')))).toEqual([
      {
        courseName: '大学英语',
        examTime: '2026-01-12 09:00-11:00',
        location: 'B203',
        seatNumber: '15',
        examType: '期末考试'
      },
      {
        courseName: '数据结构',
        examTime: '2026-01-14 13:30-15:30',
        location: 'A101',
        examType: '闭卷'
      }
    ]);
  });

  test('returns empty array for empty items', () => {
    expect(parseExamJson({ items: [] })).toEqual([]);
  });
});
