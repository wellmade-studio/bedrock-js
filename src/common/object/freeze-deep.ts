import { isPlainObject } from '../guard/is-plain-object.js';

/**
 * Recursively freeze a value's plain-object and array descendants.
 * Class instances, Maps, Sets, Dates, and other non-plain objects are
 * left untouched — freezing them would silently break expected mutation
 * (e.g. `Date.prototype.setHours` requires a writable internal slot).
 *
 * The return type widens to `DeepReadonly<T>`; cast at the boundary if
 * the rest of the program treats the value as mutable.
 */
export function freezeDeep<T>(value: T): DeepReadonly<T> {
  if (Array.isArray(value)) {
    for (const item of value) {
      freezeDeep(item);
    }

    return Object.freeze(value) as DeepReadonly<T>;
  }

  if (isPlainObject(value)) {
    for (const k of Object.keys(value)) {
      freezeDeep(value[k]);
    }

    return Object.freeze(value) as DeepReadonly<T>;
  }

  return value as DeepReadonly<T>;
}

export type DeepReadonly<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends ReadonlyArray<infer E>
    ? ReadonlyArray<DeepReadonly<E>>
    : T extends object
      ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
      : T;
