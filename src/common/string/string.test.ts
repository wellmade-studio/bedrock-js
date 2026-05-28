import { describe, expect, it } from 'vitest';

import { escapeForRegExp } from './escape-for-regexp.js';
import { normalizeKeyword } from './normalize-keyword.js';
import { removeDiacritics } from './remove-diacritics.js';
import { truncate } from './truncate.js';

describe('removeDiacritics', () => {
  it('strips Latin combining marks', () => {
    expect(removeDiacritics('café')).toBe('cafe');
    expect(removeDiacritics('Crème brûlée')).toBe('Creme brulee');
  });

  it('passes ASCII through', () => {
    expect(removeDiacritics('plain')).toBe('plain');
  });
});

describe('normalizeKeyword', () => {
  it('produces a snake_case keyword by default', () => {
    expect(normalizeKeyword('Crème Brûlée!')).toBe('creme_brulee');
  });

  it('honours custom separator', () => {
    expect(normalizeKeyword('  Hello, World ', '-')).toBe('hello-world');
  });

  it('collapses runs and trims separators', () => {
    expect(normalizeKeyword('---hi---there---')).toBe('hi_there');
  });
});

describe('truncate', () => {
  it('end position trims the tail', () => {
    expect(truncate('hello world', 8)).toBe('hello w…');
  });

  it('start position trims the head', () => {
    expect(truncate('hello world', 8, { position: 'start' })).toBe('…o world');
  });

  it('middle position trims the middle', () => {
    expect(truncate('hello world', 8, { position: 'middle' })).toBe('hell…rld');
  });

  it('short input is returned unchanged', () => {
    expect(truncate('hi', 8)).toBe('hi');
  });

  it('rejects too-short maxLength', () => {
    expect(() => truncate('hello', 1)).toThrow();
  });
});

describe('escapeForRegExp', () => {
  it('escapes special characters', () => {
    expect(new RegExp(escapeForRegExp('a.b*c')).test('a.b*c')).toBe(true);
    expect(new RegExp(escapeForRegExp('a.b*c')).test('axb_c')).toBe(false);
  });

  it('escapes hyphen as \\x2d', () => {
    expect(escapeForRegExp('a-b')).toBe('a\\x2db');
  });
});
