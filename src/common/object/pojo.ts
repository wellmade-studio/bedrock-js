/**
 * Build a "plain old JavaScript object" without `Object.prototype`. The
 * result has no inherited keys (`toString`, `hasOwnProperty`, etc. are
 * absent), which is what you want when the keys come from untrusted
 * input: a key named `__proto__` cannot pollute, and `'hasOwnProperty' in
 * obj` reports the literal answer rather than the inherited method.
 *
 * Use this for dictionaries derived from JSON, query strings, form data,
 * or any source the program does not control. For local literals where
 * keys are known at write-time (`const config = { port: 3000 }`), the
 * protection is not needed and plain `{}` is fine.
 *
 * @example
 *   const lookup = pojo<string, number>();
 *   lookup[userInput] = 1;        // safe, even if userInput === '__proto__'
 *   'toString' in lookup;         // false (Object.prototype is absent)
 */
export function pojo<K extends PropertyKey = string, V = unknown>(
  initial?: Readonly<Record<K, V>>,
): Record<K, V> {
  const obj = Object.create(null) as Record<K, V>;
  if (initial) {
    Object.assign(obj, initial);
  }

  return obj;
}
