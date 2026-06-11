import * as cheerio from 'cheerio';

export function parseHiddenFields(html: string): Record<string, string> {
  const $ = cheerio.load(html);
  const fields: Record<string, string> = {};
  $('input[type="hidden"][name]').each((_, input) => {
    const name = $(input).attr('name');
    if (!name) {
      return;
    }
    fields[name] = $(input).attr('value') ?? '';
  });
  return fields;
}

export function isLoginSuccessful(html: string): boolean {
  const $ = cheerio.load(html);
  const hasPasswordInput = $('input[type="password"], input[name="mm"]').length > 0;
  const text = $('body').text();
  const hasFailureText = /密码错误|用户名|验证码错误|登录失败|invalid/i.test(text);
  return !hasPasswordInput && !hasFailureText;
}
