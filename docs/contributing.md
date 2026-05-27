# Contributing to bedrock

A short reference for adding code. The design rationale lives in [decisions.md](./decisions.md); the agent-targeted "when to use what" lives in [../CLAUDE.md](../CLAUDE.md); rules of thumb for using the toolbox live in [safety-rules.md](./safety-rules.md).

## File layout conventions

- One concept per file. `pojo.ts` exports `pojo()`; `omit.ts` exports `omit()`. Two functions that _are the same concept_ (e.g. `lazy`/`lazyAsync`) share a file.
- File names are kebab-case (`parse-iso-date.ts`). Avoid plural names unless the file genuinely exports multiple peers.
- Tests are colocated: `parse-iso-date.ts` and `parse-iso-date.test.ts` live side-by-side. There is no separate `test/` tree.
- Internal helpers used to build public surface go in `_`-prefixed files (`_build-parser.ts`). They are skipped by the sync script and never reach `index.ts`.
- Files ending in `.types.ts` are also excluded from the index (they hold types used internally; if a type is part of the public API, export it from the file that exports the value it describes).

## Folders are topics, not layers

```
src/common/<topic>/        # one folder per topic
   <topic>.ts              # if there's a single primary file
   <topic-thing>.ts        # peer files for related concepts
   <topic>.test.ts         # one combined test file per topic is fine
   _<internal>.ts          # internal helpers
```

Existing topics: `assert`, `async`, `brand`, `compare`, `env`, `error`, `format-value`, `guard`, `http`, `id`, `iter`, `json`, `log`, `object`, `parser`, `result`, `string`, `temporal`, `types`, `validator`.

When in doubt about which topic a new file belongs to, prefer **adding to an existing topic** over creating a new one. Topics with 2-3 files each are healthy; lots of single-file topics are noise.

## Adding a new file

1. Decide on the topic folder. If you genuinely need a new topic, create the folder.
2. Write the file. Public symbols get JSDoc _first_ (intent, params, returns, failure modes, optional `@safety` note); then implement.
3. Write the test (`<thing>.test.ts`). Cover the happy path, the obvious wrong-input path, and any boundary the JSDoc promises (range checks, null handling, etc.).
4. Regenerate the indexes:

   ```sh
   npm run sync
   ```

   This rewrites `src/common/index.ts`, `src/browser/index.ts`, `src/node/index.ts` based on what is on disk. Commit the changes.

5. Run the checks:

   ```sh
   npm run typecheck
   npm test
   ```

## Adding a platform-specific file

Files in `src/browser/` are exposed only via `@wellmade/bedrock/browser`. Files in `src/node/` only via `@wellmade/bedrock/node`. Each subpath also re-exports everything from `common/`, so a browser consumer gets `pojo` _and_ `downloadBlob` from `@wellmade/bedrock/browser`.

When adding a platform-specific file:

- Put it in the right folder (no isomorphic dispatch via filename suffix — keep platform code physically separate from common).
- Run `npm run sync`; the platform's `index.ts` will pick it up automatically.

## JSDoc bar

For every public export, JSDoc must answer at minimum:

1. **What does this do?** One sentence.
2. **When should the caller use it?** When is this the right tool vs the native API or another bedrock helper?
3. **What can go wrong?** What inputs produce `null` / `Result.err` / a throw? Document each.
4. **Optional `@safety` block** — what is _not_ protected against, what the caller is still responsible for.

Look at existing files for examples; the bar is set by [parse-number.ts](../src/common/parser/parse-number.ts), [retry.ts](../src/common/async/retry.ts), and [fetch-json.ts](../src/common/http/fetch-json.ts).

JSDoc that just restates the signature (`@param input the input`) is worse than no JSDoc — it adds noise without information. Skip it.

## Naming

- Symbols are intent-named (`parseInteger`, `withTimeout`), not implementation-named (`parseIntSafe`, `setTimeoutPromise`).
- Boolean-returning predicates start with `is` (`isPlainObject`, `isPromise`).
- Comparators start with `compare` (`compareNumbers`, `compareStrings`).
- Parser factories returning the dual API start with `parse` (`parseNumber`, `parseEnum`).
- Result helpers are short verbs (`ok`, `err`, `map`, `all`); the namespace export `Result` bundles them for ergonomic single-import use.

If a name has competition with a JavaScript builtin or a common library function (e.g. `compose`, `inspect`, `all` outside the Result namespace), rename. Collisions confuse both humans and LLMs reading the code.

## Adding a runtime dependency

The bar is high. Bedrock's dependencies (as of v0.1): `nanoid`, `type-fest`. To add another, the contribution should:

1. Identify what the dependency provides that bedrock cannot reasonably reimplement.
2. Estimate the bundle weight and consider whether tree-shaking actually reduces it for typical use.
3. Note whether the dependency has a stable release cadence (frequent breaking changes propagate to every bedrock consumer).
4. Propose a single-line update to `docs/decisions.md` recording the rationale.

If the proposed dependency only helps a small number of bedrock functions, prefer reimplementing the small slice you need.

## Style

- Prettier handles whitespace and line wrapping; do not fight it.
- TypeScript strict-mode is on, including `noUncheckedIndexedAccess` and `verbatimModuleSyntax`. Type-only imports must use `import type`.
- Avoid comments that just restate the code. Reserve comments for _why_ something is non-obvious — a hidden constraint, a workaround, a subtle invariant.

## Things to avoid

- Adding utility functions for problems the standard library now solves cleanly (ES2024+).
- Writing `console.log` in library code.
- Using `any`; use `unknown` and narrow.
- Catching errors only to log and rethrow without adding context.
- Building lint rules to enforce conventions before the convention has organic uptake.
