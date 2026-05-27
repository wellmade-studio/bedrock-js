# Bedrock — design decisions

A lightweight ADR. Each entry is a load-bearing choice that shaped bedrock; the _why_ is more durable than the _what_, so if you find yourself disagreeing with a decision, read the reasoning before changing it.

Decisions are listed in roughly the order they were made. Numbers are stable; new decisions append.

---

## 1. Single package, flat layout

**Decision:** bedrock-js is one package, `@wellmade/bedrock`, with `src/`, `package.json`, etc. at the repo root. No `packages/` directory. No npm workspaces.

**Why:** ceremony tax. A monorepo with one package is the worst of both worlds — workspace plumbing without parallel-package benefits. With `sideEffects: false`, per-file modules, and modern bundlers, a single package tree-shakes as well as a multi-package split. Folders + subpath exports (`./browser`, `./node`) give the same semantic boundaries that separate packages would.

**Constraint:** if a future package is genuinely warranted (a CLI, a React layer, an AI-safety runtime split), it gets its own repo — not a folder inside this one. The Wellmade story is "many small repos, one purpose each," not "monorepo of everything."

---

## 2. Bedrock is the load-bearing layer for _everything else_

**Decision:** `@wellmade/bedrock` is the foundation. Other Wellmade packages will depend on it; it depends on nothing Wellmade.

**Why:** unambiguous dependency direction. Bedrock can be improved or refactored without orchestrating multiple repos. Downstream packages get a stable base.

**Constraint:** bedrock takes runtime dependencies sparingly. Today: `nanoid`, `type-fest`. Adding one needs a defensible reason — bundle size, peer-dep bloat, and version-coordination cost all multiply across the ecosystem of consumers.

---

## 3. Dual API for fallible operations: `null` default + `.result` + `.orThrow`

**Decision:** every parser exposes three call styles:

- `parseX(input)` returns `T | null` (ergonomic default).
- `parseX.result(input)` returns `Result<T, ParseError>` (when you need the reason).
- `parseX.orThrow(input)` returns `T`, throws `ParseError` on failure (for trusted inputs).

**Why:** Result-only forces verbose `if (!r.ok)` at every call site, even when the failure reason is uninteresting (`parseInteger(input) ?? 3000` is one line; the Result equivalent is three). The null-returning version is what 80% of code wants; `.result` is opt-in when the error reason matters; `.orThrow` is for inputs you trust (config files, one-off scripts).

**Constraint:** all three styles share the same underlying parser, so they agree on what counts as valid. Do not add bespoke validation on top of one style and not the others.

---

## 4. `Result<T, E>` object literals + `Result` namespace

**Decision:** `Result<T, E> = Ok<T> | Err<E>` with `{ ok: boolean, value, error }` literals. The `Result` _value_ (declaration-merged with the type) bundles the helpers as `Result.ok`, `Result.map`, `Result.fromThrowing`, etc.

**Why:** object literals are simpler than classes — no constructor, no method chain, lower learning curve for AI agents that read code. The free helpers (`ok`, `err`, `map`, `andThen`, …) tree-shake; the namespace gives a single ergonomic import when you need several at once.

**Constraint:** do not add methods to Ok/Err. If you want method-chaining ergonomics, write your own thin class in your project — bedrock stays object-literal.

---

## 5. `Validator<T>` interface, no validation library dependency

**Decision:** bedrock declares a minimal `Validator<T>` interface (`{ parse(input): Result<T, ValidationError> }`). It does _not_ depend on Zod, Valibot, or anything else.

**Why:** validation libraries move fast; pinning to one would force every consumer to upgrade in lockstep with bedrock. The interface is four lines; adapters for Zod / Valibot / ArkType are similarly small (and live in consumer projects, not here).

**Constraint:** any bedrock API that accepts schemas (`fetchJson`, `parseJson.withSchema`, `envSchema`) takes a `Validator<T>` — never a concrete schema type.

---

## 6. Branded types instead of nominal classes for IDs

**Decision:** identifiers are `Brand<string, 'UserId'>` (phantom-tag intersection), not classes wrapping a string.

**Why:** zero runtime overhead. Branded strings _are_ strings at runtime — serialization, logging, equality, hashing all work without unwrapping. The type system catches `UserId` vs `OrgId` mix-ups at compile time. Class wrappers are heavier (allocation per ID, `instanceof` checks, serialization boilerplate) without compensating safety.

**Constraint:** brands only protect against accidental mixing if the codebase uses the branded type. Brand at parsers / constructors / db row mappers, then trust the type inside. An ESLint rule to ban `as Brand<…>` casts outside constructor files would harden this further; we have not added one yet.

---

## 7. `pojo()` is a tool, not a policy

**Decision:** `pojo()` (and `frozenDictionary()`, `EMPTY_OBJECT`) exist as primitives. There is **no lint rule** that forces `{}` literals to use them.

**Why:** the previous codebase forced `pojo({})` on every literal via lint. Result: developers (and AI agents) wrapped blindly, learning cargo-cult security instead of understanding when prototype pollution matters. Bedrock documents the _when_ (untrusted-keys dictionaries: JSON, query strings, form data) and trusts callers to read.

**Constraint:** if a downstream consumer wants to enforce `pojo()` for their own untrusted-input zones, that lint rule lives in _their_ eslint-config, not bedrock.

---

## 8. AbortSignal is pervasive

**Decision:** every async helper that can block accepts `signal?: AbortSignal`. `fetchJson` and `retry` combine the caller's signal with internal ones (e.g. timeout).

**Why:** zombie async work is the most common cause of memory leaks and stale state in modern UIs. Threading `AbortSignal` from entry points to every layer means cancellation works without per-function bespoke logic.

**Constraint:** when adding a new async API, accept `signal?: AbortSignal`. Combine it via `combineAbortSignals` if you also have internal signals (timeouts).

---

## 9. Logger is an interface, not an implementation

**Decision:** bedrock declares `Logger` (`debug`/`info`/`warn`/`error` with `(message: string, attrs?: Record<string, unknown>)`) and ships `noopLogger` and `consoleLogger`. It does **not** ship pino, winston, or any structured logger.

**Why:** logger choice is application-specific (production observability stack, dev convenience, test isolation). Shipping one creates either a peer-dep tax or a forced choice. The interface lets bedrock APIs accept a logger without coupling to any backend.

**Constraint:** library code in bedrock (and downstream Wellmade packages) accepts an optional `Logger` parameter and defaults to `noopLogger`. Never `console.log` in library code.

---

## 10. Timezone-explicit temporal parsing

**Decision:** three ISO parsers with intent-revealing names:

- `parseIsoDate` — calendar date only.
- `parseIsoInstant` — moment in time, must carry tz (`Z` or `±HH:mm`).
- `parseIsoLocalDateTime` — wall clock, _returns a struct_, not a `Date` (because `Date` cannot represent a TZ-free moment).

**Why:** `new Date(string)` and the previous codebase's six parsers each silently flipped between local-time and UTC interpretations depending on input shape. AI agents in particular got these wrong. The three-name vocabulary mirrors TC39 Temporal proposal; LLMs trained on recent JS understand it.

**Constraint:** when native `Temporal` ships in target runtimes, bedrock's three parsers will gain `.toTemporal()` adapters or be deprecated in favor of `Temporal.PlainDate.from(...)` etc. The conceptual split (date / instant / local-datetime) will not change — only the return types.

---

## 11. Internal helpers are prefixed with `_`

**Decision:** files like `_build-parser.ts` are skipped by the sync-exports script and never appear in `index.ts`. Same goes for files starting with `.`.

**Why:** a public `index.ts` is a contract. Helpers used to build other public symbols (the `buildParser` factory, for example) should not be public — they tempt downstream consumers to depend on internals.

**Constraint:** if a `_`-prefixed file's symbol _needs_ to leak to consumers, that is a signal to extract a different abstraction, not to rename the file.

---

## 12. Tests live next to source, not in `test/`

**Decision:** `parse-number.ts` and `parse-number.test.ts` are siblings. There is no top-level `test/` directory.

**Why:** colocation makes broken-test feedback faster (the test is one keystroke away in any tree view), and forces a deletion discipline — when you delete a source file, the matching test file is right there to delete too.

**Constraint:** `tsconfig.build.json` excludes `**/*.test.ts`. The build output never contains tests.

---

## 13. JSDoc on every public export — non-negotiable

**Decision:** every exported function, class, type, and constant has JSDoc. Many include a `@safety` block describing what the caller is responsible for.

**Why:** LLMs read JSDoc reliably; READMEs less so. Bedrock's value proposition is partly about steering AI-generated code toward safe defaults, and the JSDoc is the most reliable surface for that.

**Constraint:** when adding a new public symbol, write the JSDoc _first_ — what does this exist for, what does the caller need to know, what's the failure mode. Then write the body.

---

## When to revisit a decision

A decision should be reopened when its _premise_ changes — not because the consequences are inconvenient. If you find yourself wanting to bypass one of these, the question to ask is: "has the reason behind this gone away?" If yes, write a new entry below the old one (do not delete history). If no, the decision stands.
