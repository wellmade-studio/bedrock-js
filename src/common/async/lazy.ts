/**
 * A value that is computed on first access and memoised thereafter.
 * Single-threaded JavaScript means there is no race risk — the first
 * read inside the same tick wins.
 *
 * The error path is *not* memoised: if `compute` throws, subsequent
 * reads retry. This matches developer expectations for the common case
 * (configuration loaders that should not stay broken forever).
 *
 * @example
 *   const config = lazy(() => readFileSync('config.json', 'utf8'));
 *   config.value; // reads
 *   config.value; // cached
 *   config.reset(); // forget the cached value
 */
export interface Lazy<T> {
  readonly value: T;
  readonly hasValue: boolean;
  reset(): void;
}

export function lazy<T>(compute: () => T): Lazy<T> {
  let cached: { value: T } | undefined;
  return {
    get value() {
      if (cached === undefined) cached = { value: compute() };
      return cached.value;
    },
    get hasValue() {
      return cached !== undefined;
    },
    reset() {
      cached = undefined;
    },
  };
}

/**
 * Async variant of {@link lazy}. The pending promise is shared between
 * concurrent callers, so `compute` only runs once even under heavy
 * read pressure.
 */
export interface LazyAsync<T> {
  value(): Promise<T>;
  readonly hasValue: boolean;
  reset(): void;
}

export function lazyAsync<T>(compute: () => Promise<T>): LazyAsync<T> {
  let pending: Promise<T> | undefined;
  let resolved: { value: T } | undefined;
  return {
    async value() {
      if (resolved) return resolved.value;
      if (!pending) {
        pending = (async () => {
          try {
            const v = await compute();
            resolved = { value: v };
            return v;
          } finally {
            pending = undefined;
          }
        })();
      }
      return pending;
    },
    get hasValue() {
      return resolved !== undefined;
    },
    reset() {
      resolved = undefined;
      pending = undefined;
    },
  };
}
