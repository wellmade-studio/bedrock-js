# @wellmade/bedrock

The foundation toolbox for AI-assisted JavaScript and TypeScript projects, by [Wellmade Studio](https://wellmade.studio).

Tree-shakeable. Isomorphic. Opinionated about safety.

```sh
npm install @wellmade/bedrock
```

Requires Node ≥ 20.10 (uses native `AbortSignal.timeout` and `AbortSignal.any`).

## Why bedrock?

- **Safe by default, dangerous on demand.** Parsers never coerce silently. Async helpers thread `AbortSignal`. `fetchJson` times out and validates. `Result<T, E>` makes failure paths part of the return type.
- **Fail loud.** No `NaN`-instead-of-throw, no swallowed errors, no defaulted-undefined. When something is wrong, the function says so.
- **AI-friendly ergonomics.** Every public symbol has JSDoc, intent-revealing names, and (where it matters) a `@safety` block that tells the caller what they are responsible for. LLMs read these.
- **Tree-shaken to whatever you import.** `sideEffects: false`, per-file modules, named exports throughout.

## Quick tour

```ts
// — Fallible operations return Result<T, E>
import { fetchJson, retry } from '@wellmade/bedrock';

const result = await retry(
  () => fetchJson('/api/users/me', { timeout: 5_000, schema: userSchema }),
  { attempts: 3, shouldRetry: (e) => e.name !== 'HttpError' },
);
if (!result.ok) {
  // Discriminated error — NetworkError | HttpError | HttpDecodeError | TimeoutError | ValidationError
  return logger.error('fetch user failed', { error: result.error });
}
const user = result.value;

// — Parsers have a dual API
import { parseInteger } from '@wellmade/bedrock';

parseInteger('42');                              // 42
parseInteger('abc');                             // null  (ergonomic default)
parseInteger.result('abc');                      // { ok: false, error: ParseError }
parseInteger.orThrow('abc');                     // throws ParseError
parseInteger('1024', { min: 1024, max: 65535 }); // 1024

// — Typed environment variables
import { envSchema } from '@wellmade/bedrock';

const env = envSchema({
  PORT: { kind: 'integer', min: 1, max: 65535, default: 3000 },
  DATABASE_URL: { kind: 'string', required: true },
  LOG_LEVEL: { kind: 'enum', values: ['debug', 'info', 'warn', 'error'] as const },
});
if (!env.ok) { console.error(env.error.issues); process.exit(2); }

// — Branded IDs catch mix-ups at compile time
import { type Brand, createIdFactory } from '@wellmade/bedrock';

type UserId = Brand<string, 'UserId'>;
type OrgId = Brand<string, 'OrgId'>;
const newUserId = createIdFactory<UserId>({ prefix: 'u_' });
function load(id: UserId) { /* ... */ }
load(newUserId());        // ok
load('plain string');     // compile error
```

## Subpath exports

```ts
import { … }                from '@wellmade/bedrock';         // isomorphic; works in Node and browsers
import { downloadBlob }     from '@wellmade/bedrock/browser';
import { AsyncEventEmitter } from '@wellmade/bedrock/node';
```

Browser-only and Node-only helpers live behind subpath exports so bundlers can drop the wrong-environment code automatically.

## Layout

```
src/
├── common/    Isomorphic primitives — main package surface
│   ├── result/        Result<T, E>, ok, err, map, andThen, fromThrowing
│   ├── brand/         Brand<T, Tag> nominal types
│   ├── validator/     Validator<T> interface (Zod-compatible contract)
│   ├── parser/        Number, integer, boolean, enum, bigint (dual API)
│   ├── temporal/      ISO date, instant, local date-time, durations
│   ├── compare/       Composable comparator algebra
│   ├── object/        pojo, frozenDictionary, EMPTY_*, pick, omit, freezeDeep
│   ├── iter/          unique, groupConsecutive, parallelMap, mapSequential
│   ├── string/        truncate, removeDiacritics, normalizeKeyword, escapeForRegExp
│   ├── guard/         isNullish, isObject, isPlainObject, isPromise, isNonEmpty*
│   ├── assert/        assert, assertExists, assertNever, invariant
│   ├── error/         BaseError, ExpectedError, wrapError, throwError
│   ├── format-value/  formatValue (best-effort safe stringifier)
│   ├── json/          parseJson, stringifyJson (schema-aware)
│   ├── async/         AbortSignal helpers, sleep, withTimeout, retry, lazy
│   ├── http/          fetchJson (Result + timeout + schema + typed errors)
│   ├── env/           envSchema (typed env validation)
│   ├── log/           Logger interface, noopLogger, consoleLogger
│   ├── id/            createIdFactory (branded, nanoid-based)
│   └── types/         MaybePromise, NonEmptyArray, JsonValue, …
├── browser/   Browser-only — DOM, storage, forms
└── node/      Node-only — fs, streams, async-event-emitter
```

## Development

```sh
npm install
npm run sync          # regenerate per-folder index.ts files
npm run build         # tsc to ./build
npm test              # vitest
npm run typecheck     # strict TS, no emit
```

Per-file modules are aggregated by [scripts/sync-exports.mjs](scripts/sync-exports.mjs); add or remove a file, then run `npm run sync` to refresh the index.

## Philosophy

bedrock is opinionated; it is not minimal. When you reach for a native API that bedrock wraps, the wrapper is there because the native API has a subtle correctness or AI-safety hazard. Read the wrapper's JSDoc — it explains the *why*.

## Docs

- [docs/safety-rules.md](docs/safety-rules.md) — when to use what, with examples. Read this first.
- [docs/decisions.md](docs/decisions.md) — the load-bearing design choices and *why* they were made. Read before disagreeing with one.
- [docs/contributing.md](docs/contributing.md) — file conventions, JSDoc bar, how to add a new file.
- [docs/glossary.md](docs/glossary.md) — one-paragraph definitions of bedrock-specific concepts (Result, Brand, Validator, pojo, dual API).
- [CLAUDE.md](./CLAUDE.md) — guidance for AI agents writing code that consumes this package.

## License

MIT © Wellmade Studio.
