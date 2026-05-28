import { parseJson } from '../common/json/parse-json.js';
import { stringifyJson } from '../common/json/stringify-json.js';
import type { JsonValue } from '../common/types/types.js';
import type { Validator } from '../common/validator/validator.js';

/**
 * Typed wrapper over `Storage` (localStorage / sessionStorage) that
 * serialises every value as JSON. Optional validators narrow reads so
 * stored values cannot drift from the declared shape.
 *
 * Reads that fail to parse or to validate return the default and emit a
 * warning to `console.warn` — corrupted storage is logged once rather
 * than throwing in the middle of a render.
 *
 * @example
 *   const prefs = new JsonStorage(localStorage, 'app.prefs', {
 *     default: { theme: 'light' },
 *     schema: prefsSchema,
 *   });
 *   prefs.get();
 *   prefs.set({ theme: 'dark' });
 *   prefs.subscribe((next) => render(next));
 */
export class JsonStorage<T extends JsonValue = JsonValue> {
  readonly #storage: Storage;
  readonly #key: string;
  readonly #default: T;
  readonly #schema: Validator<T> | undefined;
  readonly #listeners = new Set<(value: T) => void>();

  constructor(storage: Storage, key: string, options: { default: T; schema?: Validator<T> }) {
    this.#storage = storage;
    this.#key = key;
    this.#default = options.default;
    this.#schema = options.schema;

    // Cross-tab updates fire StorageEvent; same-tab uses our own dispatch.
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.#onStorageEvent);
    }
  }

  get(): T {
    const raw = this.#storage.getItem(this.#key);
    if (raw === null) {
      return this.#default;
    }

    const parsed = parseJson(raw);
    if (parsed === null) {
      console.warn(`JsonStorage(${this.#key}): corrupted value, falling back to default`);

      return this.#default;
    }

    if (this.#schema) {
      const validated = this.#schema.parse(parsed);
      if (!validated.ok) {
        console.warn(
          `JsonStorage(${this.#key}): schema mismatch, falling back to default`,
          validated.error,
        );

        return this.#default;
      }

      return validated.value;
    }

    return parsed as T;
  }

  set(value: T): void {
    this.#storage.setItem(this.#key, stringifyJson(value));
    for (const listener of this.#listeners) {
      listener(value);
    }
  }

  remove(): void {
    this.#storage.removeItem(this.#key);
    for (const listener of this.#listeners) {
      listener(this.#default);
    }
  }

  /** Subscribe to changes (same-tab and cross-tab). Returns an unsubscribe. */
  subscribe(listener: (value: T) => void): () => void {
    this.#listeners.add(listener);

    return () => this.#listeners.delete(listener);
  }

  readonly #onStorageEvent = (event: StorageEvent) => {
    if (event.storageArea !== this.#storage || event.key !== this.#key) {
      return;
    }

    const next = this.get();
    for (const listener of this.#listeners) {
      listener(next);
    }
  };
}
