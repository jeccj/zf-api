import { cleanText, optionalNumber } from './parserUtils.js';

export type JsonObject = Record<string, unknown>;

export function extractRows(payload: unknown): JsonObject[] {
  if (!payload || typeof payload !== 'object') {
    return [];
  }

  const items = (payload as JsonObject).items;
  if (Array.isArray(items)) {
    return items.filter(isJsonObject);
  }

  return collectArrayCandidates(payload)
    .map((rows) => ({
      rows,
      score: rows.length
    }))
    .sort((a, b) => b.score - a.score)[0]?.rows ?? [];
}

export function getString(row: JsonObject, keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && cleanText(String(value))) {
      return cleanText(String(value));
    }
  }
  return '';
}

export function getNumber(row: JsonObject, keys: string[]): number | undefined {
  return optionalNumber(getString(row, keys));
}

export function removeEmpty<T extends object>(item: T): T {
  return Object.fromEntries(
    Object.entries(item).filter(([, value]) => value !== undefined && value !== '')
  ) as T;
}

export function parseJsonText(text: string): unknown | null {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function collectArrayCandidates(value: unknown): JsonObject[][] {
  if (Array.isArray(value)) {
    const current = value.filter(isJsonObject);
    return [
      ...(current.length > 0 ? [current] : []),
      ...value.flatMap((item) => collectArrayCandidates(item))
    ];
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((child) => collectArrayCandidates(child));
  }

  return [];
}

function isJsonObject(value: unknown): value is JsonObject {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}
