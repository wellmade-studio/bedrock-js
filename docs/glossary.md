# Bedrock — glossary

One-paragraph definitions for the load-bearing concepts. For deeper "why," see [decisions.md](./decisions.md); for "when to use what," see [safety-rules.md](./safety-rules.md).

---

### Result

`Result<T, E> = Ok<T> | Err<E>` — a discriminated union returned by operations that can fail in _expected_, recoverable ways. The error type `E` is part of the function's type, so callers cannot ignore it. Bedrock provides free helpers (`ok`, `err`, `map`, `all`, `fromThrowing`, …) and a `Result` namespace value that bundles them for single-import ergonomics.

**Use Result when:** the failure reason matters (e.g. a fetch can fail with `NetworkError | HttpError | TimeoutError`, each of which the caller might log or branch on differently).

**Don't use Result for:** programmer errors (invariants — use `invariant`), or uninteresting null-checks (use the dual-API `parseX(input) ?? fallback`).

---

### Dual API (`parseX`, `parseX.result`, `parseX.orThrow`)

Every parser exposes three call styles consulting the _same_ underlying logic:

- `parseX(input): T | null` — ergonomic default. One-line guard with `??`.
- `parseX.result(input): Result<T, ParseError>` — when you need the failure reason.
- `parseX.orThrow(input): T` — for trusted inputs (config files, one-off scripts). Throws `ParseError` on failure.

The pattern is implemented by the internal `_build-parser.ts` helper and is enforced by convention. Adding new parsers should expose all three styles.

---

### Brand

`Brand<Base, Tag>` — a phantom-tag intersection that gives nominal typing to primitives at zero runtime cost. `type UserId = Brand<string, 'UserId'>` is structurally still a string, but the type system refuses to mix it with a plain `string` or with `type OrgId = Brand<string, 'OrgId'>`. Used with `createIdFactory<UserId>(...)` to mint new branded values.

**Use Brand when:** you have multiple primitive types that must not be confused (entity IDs, hashed-vs-raw passwords, sanitized-vs-raw URLs).

**Don't use Brand for:** types that already have a structural identity (`User`, `Order`).

---

### Validator

`Validator<T>` — a minimal interface (`{ parse(input: unknown): Result<T, ValidationError> }`) that any schema library can satisfy. Bedrock APIs that accept schemas (`fetchJson`, `parseJson.withSchema`, `envSchema`) take a `Validator<T>` so bedrock does not depend on a specific validation library.

**Use Validator when:** you want a typed view of untrusted input (JSON responses, env vars, query strings, form data).

**Adapting Zod / Valibot / ArkType:** a four-line wrapper that calls the library's `safeParse` (or equivalent) and maps the result onto `{ ok, value }` / `{ ok, error: new ValidationError(...) }`. The adapter belongs in _consumer_ code, not in bedrock.

---

### ValidationError

A `BaseError` subclass with an `issues: ReadonlyArray<ValidationIssue>` field. Each issue has a `path` (array of keys / indexes pinpointing the field) and a `message` (human-readable description).

**Use ValidationError when:** writing a Validator implementation or aggregating multiple validation failures (the way `envSchema` does).

---

### Logger

A minimal structured-logging interface — `debug`/`info`/`warn`/`error`, each taking a stable message identifier and an attributes object. Bedrock ships only `noopLogger` (drops everything) and `consoleLogger` (forwards to `console.*`). Production loggers (pino, winston, native cloud loggers) are the consumer's choice; they plug in by implementing the interface.

**Convention:** library code accepts an optional `Logger` parameter and defaults to `noopLogger`. Never `console.log` directly inside library code.

---

### pojo / frozenDictionary

`pojo(initial?)` builds a plain object whose prototype is `null` instead of `Object.prototype`. Keys like `__proto__` cannot pollute, and `'toString' in obj` reports the literal truth. `frozenDictionary(...)` is `pojo(...)` + `Object.freeze(...)`.

**Use pojo when:** keys come from outside the program (JSON, query strings, form data, untrusted input).

**Don't use pojo for:** trusted literals (`const config = { port: 3000 }`). The protection is unnecessary, and over-using `pojo` trains cargo-cult security — see [decisions.md §7](./decisions.md).

---

### AssertionError vs invariant vs assert

- `assert(condition, message)` — input contract violation. Use for caller-provided values that must satisfy a precondition.
- `invariant(condition, message)` — internal invariant. Use for "this can't happen if the code is correct" — failure means a bug.
- `assertNever(value)` — for the `default` branch of an exhaustive switch on a discriminated union. Makes adding a new case to the union a compile error.
- `assertExists(value, name?)` — narrow `T | null | undefined` to `T` or throw.

All four throw `AssertionError` on failure. The semantic distinction is for the reader; the runtime behavior is identical.

---

### `Ok` / `Err` (capitalized) vs `ok` / `err` (lowercase)

`Ok<T>` and `Err<E>` are _types_ — the two branches of `Result<T, E>`. `ok(value)` and `err(error)` are _constructor functions_ that build them. You almost never write `Ok<T>` directly; you write `Result<T, E>` and use `ok(value)` / `err(reason)` to construct.

---

### Subpath exports

`@wellmade/bedrock` (default): isomorphic primitives.
`@wellmade/bedrock/browser`: everything from default _plus_ browser-only helpers (`downloadBlob`, `JsonStorage`, `getFormValues`). Imports requiring `window` / `document` live here.
`@wellmade/bedrock/node`: everything from default _plus_ Node-only helpers (`AsyncEventEmitter`, `readJson`, `streamToBuffer`). Imports requiring `node:*` modules live here.

Bundlers use the `exports` field in [package.json](../package.json) to drop the wrong-environment code automatically.

---

### Tree-shakeability

Bedrock is `sideEffects: false`, every public symbol lives in its own file, and every export is named (no default exports). A consumer who imports `parseInteger` pulls only `parseInteger` and its transitive dependencies. Bundlers (esbuild, Rollup, Vite, webpack 5+) honor this; CommonJS-era tooling does not.

---

### Sync-exports script

[scripts/sync-exports.mjs](../scripts/sync-exports.mjs) regenerates the three `index.ts` files (`src/common/`, `src/browser/`, `src/node/`) from disk. Runs via `npm run sync`. Pass `--check` to verify indexes are up to date without writing — useful in CI.

Files starting with `_` or `.`, files ending in `.test.ts` or `.types.ts`, and `index.ts` itself are skipped.

---

### "Safe by default, dangerous on demand"

Bedrock's north-star principle. Every API's _default_ path should be the _safe_ path. Unsafe escape hatches exist (`unwrap` throws, `orThrow` throws, `pojo` is opt-in) but require deliberate opt-in — the caller has to _type_ the unsafe verb.

This applies to:

- `fetchJson` times out by default; raw `fetch` does not.
- Parsers return `null` (loud, distinguishable) on failure; native coercions silently produce `NaN`.
- `AbortSignal` is threaded through every async helper; cancellation is one parameter away.
- `Result<T, E>` makes the error type part of the function signature.

If an API can be unsafe by default, it's a bedrock bug.
