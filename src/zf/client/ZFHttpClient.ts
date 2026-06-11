import { request } from 'undici';
import { CookieJar } from 'tough-cookie';
import { AppError, ErrorCode } from '../../common/errors.js';
import { decodeResponse } from '../../common/decodeResponse.js';
import type { Charset } from '../types/zf.types.js';

interface ZFHttpClientOptions {
  baseUrl: string;
  charset: Charset;
  cookieJar: CookieJar;
  timeoutMs: number;
}

export class ZFHttpClient {
  constructor(private readonly options: ZFHttpClientOptions) {}

  async getText(path: string): Promise<string> {
    const buffer = await this.requestBuffer(path, { method: 'GET' });
    return decodeResponse(buffer, this.options.charset);
  }

  async postFormText(path: string, form: Record<string, string>): Promise<string> {
    const body = new URLSearchParams(form);
    const buffer = await this.requestBuffer(path, {
      method: 'POST',
      body: body.toString(),
      headers: {
        'content-type': 'application/x-www-form-urlencoded;charset=UTF-8'
      }
    });
    return decodeResponse(buffer, this.options.charset);
  }

  async getBuffer(path: string): Promise<Buffer> {
    return this.requestBuffer(path, { method: 'GET' });
  }

  private async requestBuffer(
    path: string,
    options: {
      method: 'GET' | 'POST';
      body?: string;
      headers?: Record<string, string>;
    }
  ): Promise<Buffer> {
    const url = new URL(path, this.options.baseUrl).toString();
    const cookie = await this.options.cookieJar.getCookieString(url);

    try {
      const response = await request(url, {
        method: options.method,
        body: options.body,
        headers: {
          accept: 'text/html,application/xhtml+xml,application/json;q=0.8,*/*;q=0.7',
          'user-agent': 'Mozilla/5.0 zf-api/0.1',
          ...(cookie ? { cookie } : {}),
          ...(options.headers ?? {})
        },
        bodyTimeout: this.options.timeoutMs,
        headersTimeout: this.options.timeoutMs
      });

      const setCookieHeaders = response.headers['set-cookie'];
      for (const header of Array.isArray(setCookieHeaders)
        ? setCookieHeaders
        : setCookieHeaders
          ? [setCookieHeaders]
          : []) {
        await this.options.cookieJar.setCookie(String(header), url);
      }

      const arrayBuffer = await response.body.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(ErrorCode.ZF_REQUEST_TIMEOUT, 'zf request failed or timed out', 504);
    }
  }
}
