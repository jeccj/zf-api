import * as cheerio from 'cheerio';
import { AppError, ErrorCode } from '../../common/errors.js';

export type CheerioRoot = cheerio.CheerioAPI;

export function loadHtml(html: string): CheerioRoot {
  const $ = cheerio.load(html);
  if (isLoginPage($)) {
    throw new AppError(ErrorCode.SESSION_EXPIRED, 'session expired', 401);
  }

  return $;
}

export function cleanText(value: string | null | undefined): string {
  return String(value ?? '').replace(/\s+/g, ' ').replace(/\u00a0/g, ' ').trim();
}

export function firstValue(row: Record<string, string>, aliases: string[]): string {
  const entries = Object.entries(row).map(([key, value]) => ({
    key,
    normalized: normalizeHeader(key),
    value
  }));

  for (const alias of aliases.map(normalizeHeader)) {
    const entry = entries.find((item) => item.normalized === alias);
    if (entry && entry.value) {
      return entry.value;
    }
  }

  return '';
}

export function readTables($: CheerioRoot): Record<string, string>[] {
  const rows: Record<string, string>[] = [];

  $('table').each((_, table) => {
    const tableRows = $(table).find('tr').toArray();
    const headers = $(tableRows[0])
      .find('th,td')
      .toArray()
      .map((cell) => cleanText($(cell).text()));

    for (const rowEl of tableRows.slice(1)) {
      const cells = $(rowEl)
        .find('th,td')
        .toArray()
        .map((cell) => cleanText($(cell).text()));
      if (!cells.some(Boolean)) {
        continue;
      }

      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        if (header) {
          row[header] = cells[index] ?? '';
        }
      });
      row.__rawText = cells.filter(Boolean).join(' ');
      rows.push(row);
    }
  });

  return rows;
}

export function readKeyValuePairs($: CheerioRoot): Record<string, string> {
  const output: Record<string, string> = {};

  $('tr').each((_, row) => {
    const cells = $(row)
      .find('th,td')
      .toArray()
      .map((cell) => cleanText($(cell).text()))
      .filter(Boolean);

    for (let index = 0; index < cells.length - 1; index += 2) {
      const key = cells[index];
      const value = cells[index + 1];
      if (key && value) {
        output[key] = value;
      }
    }
  });

  if (Object.keys(output).length === 0) {
    $('dt').each((_, dt) => {
      const key = cleanText($(dt).text());
      const dd = $(dt).next('dd');
      const value = cleanText(dd.text());
      if (key && value) {
        output[key] = value;
      }
    });
  }

  if (Object.keys(output).length === 0) {
    $('label').each((_, label) => {
      const key = cleanText($(label).text()).replace(/[:\s:：]+$/, '');
      if (!key) return;
      const parent = $(label).parent();
      const span = parent.find('span').first();
      if (span.length) {
        const value = cleanText(span.text());
        if (value) {
          output[key] = value;
          return;
        }
      }
      const next = $(label).next();
      if (next.length) {
        const value = cleanText(next.text());
        if (value) {
          output[key] = value;
        }
      }
    });
  }

  if (Object.keys(output).length === 0) {
    $('li').each((_, li) => {
      const spans = $(li).find('span').toArray();
      if (spans.length >= 2) {
        const key = cleanText($(spans[0]).text()).replace(/[:\s:：]+$/, '');
        const value = cleanText($(spans[1]).text());
        if (key && value) {
          output[key] = value;
        }
      }
    });
  }

  return output;
}

export function optionalNumber(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseWeeks(value: string): number[] {
  const text = cleanText(value);
  const segments = text
    .split(/[,\uFF0C;；、]/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  const weeks: number[] = [];

  for (const segment of segments.length ? segments : [text]) {
    const oddOnly = /单/.test(segment) && !/双/.test(segment);
    const evenOnly = /双/.test(segment) && !/单/.test(segment);
    const matches = segment.match(/\d+\s*(?:[-~至]\s*\d+)?/g) ?? [];

    for (const match of matches) {
      const parts = match
        .split(/[-~至]/)
        .map((part) => Number(part.trim()))
        .filter(Number.isFinite);
      const start = parts[0];
      const end = parts[1] ?? start;
      if (!start || !end) {
        continue;
      }

      for (let week = start; week <= end; week += 1) {
        if (oddOnly && week % 2 === 0) {
          continue;
        }
        if (evenOnly && week % 2 !== 0) {
          continue;
        }
        weeks.push(week);
      }
    }
  }

  return weeks.length ? Array.from(new Set(weeks)).sort((a, b) => a - b) : [];
}

export function parseSections(value: string): { startSection: number; endSection: number } | null {
  const match = cleanText(value).match(/\d+\s*(?:[-~至]\s*\d+)?/);
  if (!match) {
    return null;
  }

  const parts = match[0]
    .split(/[-~至]/)
    .map((part) => Number(part.trim()))
    .filter(Number.isFinite);
  const startSection = parts[0];
  const endSection = parts[1] ?? startSection;
  return startSection && endSection ? { startSection, endSection } : null;
}

export function parseWeekday(value: string): number | null {
  const text = cleanText(value).toLowerCase();
  const aliases = new Map<string, number>([
    ['1', 1],
    ['一', 1],
    ['周一', 1],
    ['星期一', 1],
    ['mon', 1],
    ['monday', 1],
    ['2', 2],
    ['二', 2],
    ['周二', 2],
    ['星期二', 2],
    ['tue', 2],
    ['tuesday', 2],
    ['3', 3],
    ['三', 3],
    ['周三', 3],
    ['星期三', 3],
    ['wed', 3],
    ['wednesday', 3],
    ['4', 4],
    ['四', 4],
    ['周四', 4],
    ['星期四', 4],
    ['thu', 4],
    ['thursday', 4],
    ['5', 5],
    ['五', 5],
    ['周五', 5],
    ['星期五', 5],
    ['fri', 5],
    ['friday', 5],
    ['6', 6],
    ['六', 6],
    ['周六', 6],
    ['星期六', 6],
    ['sat', 6],
    ['saturday', 6],
    ['7', 7],
    ['日', 7],
    ['天', 7],
    ['周日', 7],
    ['周天', 7],
    ['星期日', 7],
    ['星期天', 7],
    ['sun', 7],
    ['sunday', 7]
  ]);

  if (aliases.has(text)) {
    return aliases.get(text) ?? null;
  }

  const chinese = text.match(/[一二三四五六日天]/);
  return chinese ? aliases.get(chinese[0]) ?? null : null;
}

function normalizeHeader(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '');
}

function isLoginPage($: CheerioRoot): boolean {
  const passwordInput = $('input[type="password"], input[name="mm"], input[name="password"]').length > 0;
  const loginForm = $('form[action*="login"], form[action*="slogin"]').length > 0;
  return passwordInput && loginForm;
}
