import { describe, expect, test } from 'vitest';

import { escapeForRegExp } from './escape-for-regexp.js';
import { normalizeKeyword } from './normalize-keyword.js';
import { removeDiacritics } from './remove-diacritics.js';
import { truncate } from './truncate.js';

describe('removeDiacritics', () => {
  test('strips Latin combining marks', () => {
    expect(removeDiacritics('café')).toBe('cafe');
    expect(removeDiacritics('Crème brûlée')).toBe('Creme brulee');
  });
  test('passes ASCII through', () => {
    expect(removeDiacritics('plain')).toBe('plain');
  });
});

describe('normalizeKeyword', () => {
  test('produces a snake_case keyword by default', () => {
    expect(normalizeKeyword('Crème Brûlée!')).toBe('creme_brulee');
  });
  test('honours custom separator', () => {
    expect(normalizeKeyword('  Hello, World ', '-')).toBe('hello-world');
  });
  test('collapses runs and trims separators', () => {
    expect(normalizeKeyword('---hi---there---')).toBe('hi_there');
  });
});

describe('truncate', () => {
  test('end position trims the tail', () => {
    expect(truncate('hello world', 8)).toBe('hello w…');
  });
  test('start position trims the head', () => {
    expect(truncate('hello world', 8, { position: 'start' })).toBe('…o world');
  });
  test('middle position trims the middle', () => {
    expect(truncate('hello world', 8, { position: 'middle' })).toBe('hell…rld');
  });
  test('short input is returned unchanged', () => {
    expect(truncate('hi', 8)).toBe('hi');
  });
  test('rejects too-short maxLength', () => {
    expect(() => truncate('hello', 1)).toThrow();
  });
});

describe('escapeForRegExp', () => {
  test('escapes special characters', () => {
    expect(new RegExp(escapeForRegExp('a.b*c')).test('a.b*c')).toBe(true);
    expect(new RegExp(escapeForRegExp('a.b*c')).test('axb_c')).toBe(false);
  });
  test('escapes hyphen as \\x2d', () => {
    expect(escapeForRegExp('a-b')).toBe('a\\x2db');
  });
});
