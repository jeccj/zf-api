import * as cheerio from 'cheerio';
import { AppError, ErrorCode } from '../../common/errors.js';

export interface CasLoginForm {
  action: string;
  fields: Record<string, string>;
}

export interface CasPublicKey {
  modulus: string;
  exponent: string;
}

export function parseCasLoginForm(html: string, pageUrl: string): CasLoginForm {
  const $ = cheerio.load(html);
  const form = $('form')
    .toArray()
    .map((element) => $(element))
    .find((candidate) => candidate.find('input[type="password"]').length > 0);

  if (!form) {
    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'CAS login form not found', 500);
  }

  const fields: Record<string, string> = {};
  form.find('input[name], button[name]').each((_, element) => {
    const name = $(element).attr('name');
    if (!name) {
      return;
    }

    const type = ($(element).attr('type') ?? '').toLowerCase();
    const value = $(element).attr('value') ?? '';
    if (type === 'hidden' || name === '_eventId' || value) {
      fields[name] = value;
    }
  });

  if (!Object.prototype.hasOwnProperty.call(fields, '_eventId')) {
    fields._eventId = 'submit';
  }

  return {
    action: new URL(form.attr('action') ?? pageUrl, pageUrl).toString(),
    fields
  };
}

export function encryptZjutCasPassword(password: string, publicKey: CasPublicKey): string {
  const reversedPassword = password.split('').reverse().join('');
  return rsaUtilsEncryptString(publicKey, reversedPassword);
}

export function isCasLoginUrl(url: string): boolean {
  try {
    return /\/cas\/login/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

function rsaUtilsEncryptString(publicKey: CasPublicKey, value: string): string {
  const modulusHex = normalizeHex(publicKey.modulus);
  const digitCount = Math.ceil(modulusHex.length / 4);
  const chunkSize = 2 * (digitCount - 1);
  if (chunkSize <= 0) {
    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'invalid CAS RSA chunk size', 500);
  }

  const exponent = parseHexBigInt(publicKey.exponent);
  const modulus = parseHexBigInt(modulusHex);
  const chars = Array.from(value).map((char) => char.charCodeAt(0));
  while (chars.length % chunkSize !== 0) {
    chars.push(0);
  }

  const blocks: string[] = [];
  for (let index = 0; index < chars.length; index += chunkSize) {
    let block = 0n;
    for (let offset = 0; offset < chunkSize; offset += 2) {
      const first = chars[index + offset] ?? 0;
      const second = chars[index + offset + 1] ?? 0;
      const digit = first + (second << 8);
      block += BigInt(digit) << BigInt((offset / 2) * 16);
    }
    blocks.push(bigIntToRsaUtilsHex(modPow(block, exponent, modulus)));
  }

  return blocks.join(' ');
}

function normalizeHex(value: string): string {
  return value.trim().replace(/^0x/i, '').toLowerCase();
}

function parseHexBigInt(value: string): bigint {
  const hex = normalizeHex(value);
  if (!/^[0-9a-f]+$/i.test(hex)) {
    throw new AppError(ErrorCode.SCHOOL_ADAPTER_FAILED, 'invalid CAS RSA public key', 500);
  }
  return BigInt(`0x${hex}`);
}

function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  let result = 1n;
  let currentBase = base % modulus;
  let currentExponent = exponent;

  while (currentExponent > 0n) {
    if (currentExponent & 1n) {
      result = (result * currentBase) % modulus;
    }
    currentExponent >>= 1n;
    currentBase = (currentBase * currentBase) % modulus;
  }

  return result;
}

function bigIntToRsaUtilsHex(value: bigint): string {
  const digits: number[] = [];
  let remaining = value;

  while (remaining > 0n) {
    digits.push(Number(remaining & 0xffffn));
    remaining >>= 16n;
  }

  if (digits.length === 0) {
    digits.push(0);
  }

  return digits
    .reverse()
    .map((digit) => digit.toString(16).padStart(4, '0'))
    .join('');
}
