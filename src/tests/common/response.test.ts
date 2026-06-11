import { describe, expect, test } from 'vitest';
import { ErrorCode } from '../../common/errors.js';
import { fail, ok } from '../../common/response.js';

describe('response helpers', () => {
  test('creates stable success response', () => {
    expect(ok({ value: 1 }, 'rid')).toEqual({
      code: ErrorCode.OK,
      message: 'ok',
      data: { value: 1 },
      requestId: 'rid'
    });
  });

  test('creates stable failure response', () => {
    expect(fail(ErrorCode.PARAM_INVALID, 'bad request', 'rid')).toEqual({
      code: ErrorCode.PARAM_INVALID,
      message: 'bad request',
      data: null,
      requestId: 'rid'
    });
  });
});
