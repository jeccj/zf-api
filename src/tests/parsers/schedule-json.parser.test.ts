import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { parseScheduleJson } from '../../zf/parsers/scheduleJson.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseScheduleJson', () => {
  test('parses ZF kbList payload used by ZJUT', () => {
    expect(parseScheduleJson(JSON.parse(fixture('schedule-zjut.json')))).toEqual([
      {
        courseName: '数据结构',
        teacher: '李老师',
        weekday: 1,
        startSection: 1,
        endSection: 2,
        weeks: [1, 2, 3, 4, 5, 6, 7, 8],
        classroom: 'A101',
        campus: '屏峰校区',
        rawText: '数据结构 李老师 1 1-2 1-8周 A101 屏峰校区'
      },
      {
        courseName: '大学英语',
        teacher: '王老师',
        weekday: 3,
        startSection: 5,
        endSection: 6,
        weeks: [2, 4, 6, 8, 10, 12, 14, 16],
        classroom: 'B203',
        rawText: '大学英语 王老师 3 5-6 1-16周(双) B203'
      }
    ]);
  });
});
