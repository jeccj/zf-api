import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { ErrorCode } from '../../common/errors.js';
import { parseGrades } from '../../zf/parsers/grade.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseGrades', () => {
  test('parses grade table', () => {
    expect(parseGrades(fixture('grades.html'))).toEqual([
      {
        courseName: '高等数学',
        credit: 4,
        score: '89',
        gradePoint: 3.7,
        courseType: '必修',
        examType: '正常考试',
        year: '2025',
        term: '1'
      }
    ]);
  });

  test('throws session expired for login page', () => {
    expect(() => parseGrades(fixture('login-page.html'))).toThrowError(
      expect.objectContaining({ code: ErrorCode.SESSION_EXPIRED })
    );
  });
});
