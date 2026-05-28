import { describe, expect, it } from 'vitest';

import { AsyncEventEmitter } from './async-event-emitter.js';

type Events = {
  'user-created': [{ id: string }];
  ping: [];
};

describe('AsyncEventEmitter', () => {
  it('emitAsync awaits all listeners', async () => {
    const e = new AsyncEventEmitter<Events>();
    const order: string[] = [];
    e.on('user-created', async (u) => {
      await new Promise((r) => setTimeout(r, 10));
      order.push(`first:${u.id}`);
    });

    e.on('user-created', async (u) => {
      await new Promise((r) => setTimeout(r, 5));
      order.push(`second:${u.id}`);
    });

    const had = await e.emitAsync('user-created', { id: 'a' });
    expect(had).toBe(true);
    expect(order.sort()).toEqual(['first:a', 'second:a']);
  });

  it('emitAsync surfaces listener failures as AggregateError', async () => {
    const e = new AsyncEventEmitter<Events>();
    e.on('ping', async () => {
      throw new Error('one');
    });

    e.on('ping', async () => {
      throw new Error('two');
    });

    await expect(e.emitAsync('ping')).rejects.toBeInstanceOf(AggregateError);
  });

  it('emitAsync returns false when no listeners', async () => {
    const e = new AsyncEventEmitter<Events>();
    await expect(e.emitAsync('ping')).resolves.toBe(false);
  });
});
