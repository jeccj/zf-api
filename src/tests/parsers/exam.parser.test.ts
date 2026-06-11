import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { ErrorCode } from '../../common/errors.js';
import { parseExams } from '../../zf/parsers/exam.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseExams', () => {
  test('parses exam table', () => {
    expect(parseExams(fixture('exams.html'))).toEqual([
      {
        courseName: '大学英语',
        examTime: '2026-01-12 09:00-11:00',
        location: 'B203',
        seatNumber: '15',
        examType: '期末'
      }
    ]);
  });

  test('throws session expired for login page', () => {
    expect(() => parseExams(fixture('login-page.html'))).toThrowError(
      expect.objectContaining({ code: ErrorCode.SESSION_EXPIRED })
    );
  });
});
