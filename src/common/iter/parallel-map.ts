/**
 * Map every element through an async callback, running all callbacks
 * concurrently and resolving when every result is ready. The result order
 * matches the input order regardless of completion order.
 *
 * If any callback rejects, the returned promise rejects with the first
 * rejection (matching `Promise.all` semantics). Use {@link parallelMapSettled}
 * if you need to keep partial results.
 *
 * @safety Spawns *all* callbacks immediately — there is no concurrency cap.
 * For unbounded inputs, batch ahead of time or use {@link mapSequential}.
 */
export async function parallelMap<In, Out>(
  values: Iterable<In>,
  fn: (value: In, index: number) => PromiseLike<Out> | Out,
): Promise<Out[]> {
  return await Promise.all([...values].map((v, i) => fn(v, i)));
}

/**
 * Map every element through an async callback, *one at a time*. Use when
 * the callbacks must not run concurrently — rate-limited APIs, ordered
 * writes, or operations sharing mutable state.
 */
export async function mapSequential<In, Out>(
  values: Iterable<In>,
  fn: (value: In, index: number) => PromiseLike<Out> | Out,
): Promise<Out[]> {
  const out: Out[] = [];
  let i = 0;
  for (const v of values) {
    out.push(await fn(v, i++));
  }

  return out;
}
