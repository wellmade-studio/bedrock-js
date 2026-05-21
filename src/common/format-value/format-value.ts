/**
 * Produce a short, human-readable representation of any value, suitable
 * for embedding in error messages. Truncated to roughly one line;
 * circular references and unserialisable values are handled without
 * throwing.
 *
 * @safety Output is best-effort and intentionally lossy. Do not use for
 * round-trip serialisation — see {@link stringifyJson} for that.
 */
export function formatValue(value: unknown, maxLength = 120): string {
  const rendered = render(value, new WeakSet());
  return rendered.length > maxLength ? `${rendered.slice(0, maxLength - 1)}…` : rendered;
}

function render(value: unknown, seen: WeakSet<object>): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';

  const t = typeof value;
  if (t === 'string') return JSON.stringify(value);
  if (t === 'number' || t === 'boolean' || t === 'bigint') return String(value);
  if (t === 'symbol') return value.toString();
  if (t === 'function') return `[Function ${(value as { name?: string }).name || 'anonymous'}]`;

  if (value instanceof Date) return value.toISOString();
  if (value instanceof RegExp) return value.toString();
  if (value instanceof Error) return `${value.name}: ${value.message}`;

  if (typeof value === 'object') {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);

    if (Array.isArray(value)) {
      const items = value.slice(0, 5).map((v) => render(v, seen));
      const suffix = value.length > 5 ? `, …${value.length - 5} more` : '';
      return `[${items.join(', ')}${suffix}]`;
    }

    const ctor = (value as object).constructor?.name;
    const entries = Object.entries(value).slice(0, 5);
    const body = entries.map(([k, v]) => `${k}: ${render(v, seen)}`).join(', ');
    const more =
      Object.keys(value).length > entries.length
        ? `, …${Object.keys(value).length - entries.length} more`
        : '';
    return ctor && ctor !== 'Object' ? `${ctor} { ${body}${more} }` : `{ ${body}${more} }`;
  }

  return String(value);
}
