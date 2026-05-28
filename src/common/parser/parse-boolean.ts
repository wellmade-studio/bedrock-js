import { formatValue } from '../format-value/format-value.js';
import { buildParser } from './_build-parser.js';

const TRUE_VALUES = new Set(['true', '1', 'yes', 'on']);
const FALSE_VALUES = new Set(['false', '0', 'no', 'off']);

/**
 * Parse a boolean from a string, with a small set of common synonyms
 * accepted case-insensitively: `true`, `1`, `yes`, `on` → `true`; `false`,
 * `0`, `no`, `off` → `false`. Anything else, including the literal strings
 * `'TRUE'` mid-sentence or other phrasings, returns `null`.
 *
 * Native booleans are passed through unchanged.
 *
 * @safety Does **not** coerce truthy/falsy values — `parseBoolean('')`
 * returns `null`, not `false`. Use a native `Boolean(x)` cast at the call
 * site if you want JavaScript's truthy semantics.
 */
export const parseBoolean = buildParser(
  (input: unknown): boolean | null => {
    if (typeof input === 'boolean') {
      return input;
    }

    if (typeof input !== 'string') {
      return null;
    }

    const k = input.trim().toLowerCase();
    if (TRUE_VALUES.has(k)) {
      return true;
    }

    if (FALSE_VALUES.has(k)) {
      return false;
    }

    return null;
  },
  (input) => `expected a boolean (true/false/1/0/yes/no/on/off), got ${formatValue(input)}`,
);
