import { customAlphabet, nanoid } from 'nanoid';

import type { BaseOf, Brand } from '../brand/brand.js';
import { brand } from '../brand/brand.js';

/**
 * Branded-ID factory. Returns a function that generates URL-safe random
 * identifiers branded as the given type. Use one factory per resource
 * so the type system catches mixed-up IDs at compile time.
 *
 * @param options.prefix    Optional human-readable prefix (`'u_'`,
 *                          `'order_'`). Included verbatim in the result.
 * @param options.size      Random suffix length in characters (default 21).
 * @param options.alphabet  Custom alphabet for the random portion. Use
 *                          when the URL-safe default is incompatible with
 *                          a downstream system (e.g. a database column
 *                          that forbids `-`/`_`).
 *
 * @example
 *   type UserId = Brand<string, 'UserId'>;
 *   export const newUserId = createIdFactory<UserId>({ prefix: 'u_' });
 *   const id = newUserId(); // 'u_aR4K8…'
 *
 * @safety Random but not cryptographically secret. For tokens, API keys,
 * and password resets, use a dedicated CSPRNG.
 */
// oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- `B` is the caller-supplied brand anchor (`createIdFactory<UserId>()`); it names the return type and cannot be inlined
export function createIdFactory<B extends Brand<string, string>>(
  options: { prefix?: string; size?: number; alphabet?: string } = {},
): () => B {
  const { alphabet, prefix = '', size = 21 } = options;
  const generate = alphabet === undefined ? () => nanoid(size) : customAlphabet(alphabet, size);

  return () => brand<B>(`${prefix}${generate()}` as BaseOf<B>);
}
