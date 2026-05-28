import { EventEmitter } from 'node:events';

/**
 * `EventEmitter` augmented with an async-aware `emitAsync` method. Node's
 * stock emitter silently drops promise rejections from listeners, which is
 * one of the platform's most surprising defaults — async errors vanish into
 * unhandledRejection if you're lucky.
 *
 * `emitAsync` runs every listener (synchronous and asynchronous), awaits the
 * full set via `Promise.allSettled`, and throws an `AggregateError` if any
 * listener failed. The Ok path returns once *all* listeners have settled.
 *
 * Use `emitAsync` whenever listeners can be async; `emit` retains its native
 * fire-and-forget semantics for purely-synchronous handlers (or for fanout
 * where you genuinely do not care about completion).
 *
 * @example
 *   emitter.on('user-created', async (u) => { await sendWelcomeEmail(u); });
 *   await emitter.emitAsync('user-created', user);
 */
export class AsyncEventEmitter<
  Events extends Record<string, unknown[]> = Record<string, unknown[]>,
> extends EventEmitter {
  override on<K extends keyof Events & string>(
    event: K,
    listener: (...args: Events[K]) => unknown,
  ): this {
    return super.on(event, listener as (...args: unknown[]) => unknown);
  }

  override off<K extends keyof Events & string>(
    event: K,
    listener: (...args: Events[K]) => unknown,
  ): this {
    return super.off(event, listener as (...args: unknown[]) => unknown);
  }

  override emit<K extends keyof Events & string>(event: K, ...args: Events[K]): boolean {
    return super.emit(event, ...args);
  }

  /**
   * Invoke every listener for `event`, await all promises, and throw an
   * `AggregateError` if any listener failed. Returns `true` if at least
   * one listener was registered (matching `emit`'s semantics).
   */
  async emitAsync<K extends keyof Events & string>(event: K, ...args: Events[K]): Promise<boolean> {
    const listeners = this.rawListeners(event) as Array<(...a: Events[K]) => unknown>;
    if (listeners.length === 0) {
      return false;
    }

    const results = await Promise.allSettled(
      listeners.map(async (l) => await Promise.resolve(l(...args))),
    );

    const rejected = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    if (rejected.length > 0) {
      throw new AggregateError(
        rejected.map((r) => (r.reason instanceof Error ? r.reason : new Error(String(r.reason)))),
        `${rejected.length} listener(s) for '${event}' rejected`,
      );
    }

    return true;
  }
}
