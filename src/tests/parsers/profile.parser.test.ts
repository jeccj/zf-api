import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { ErrorCode } from '../../common/errors.js';
import { parseProfile } from '../../zf/parsers/profile.parser.js';

const fixture = (name: string): string => readFileSync(join('src/tests/fixtures', name), 'utf8');

describe('parseProfile', () => {
  test('parses normal profile html', () => {
    expect(parseProfile(fixture('profile.html'))).toEqual({
      studentId: '20240001',
      name: '张三',
      college: '计算机学院',
      major: '软件工程',
      className: '软工2401',
      grade: '2024',
      campus: '主校区'
    });
  });

  test('tolerates missing optional fields', () => {
    expect(parseProfile('<table><tr><th>学号</th><td>1</td><th>姓名</th><td>李四</td></tr></table>')).toEqual({
      studentId: '1',
      name: '李四'
    });
  });

  test('throws session expired for login page', () => {
    expect(() => parseProfile(fixture('login-page.html'))).toThrowError(
      expect.objectContaining({ code: ErrorCode.SESSION_EXPIRED })
    );
  });
});
