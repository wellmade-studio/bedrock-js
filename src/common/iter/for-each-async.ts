/**
 * Iterate sequentially through an async iterable, awaiting the callback
 * between elements. Prefer the native `for await ... of` at call sites
 * where the body fits inline; reach for this helper when the body is a
 * named function being reused elsewhere.
 *
 * @safety Sequential by design. For parallel iteration, see
 * {@link parallelMap}.
 */
export async function forEachAsync<T>(
  values: AsyncIterable<T> | Iterable<T>,
  fn: (value: T, index: number) => PromiseLike<unknown> | unknown,
): Promise<void> {
  let i = 0;
  for await (const v of values) {
    await fn(v, i++);
  }
}
