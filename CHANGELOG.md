# @wellmade/bedrock

## 0.1.3

### Patch Changes

- 9447b3c: Internal toolchain modernization. No runtime behavior change (all 137 tests pass unchanged); one minor type-signature tidy on a public export, noted below.

  **Lint/format toolchain migrated from ESLint + Prettier to oxlint + oxfmt.** `npm run lint` now runs `oxlint`, `npm run format` runs `oxfmt`, backed by `.oxlintrc.json` (extends `@wellmade/oxlint-config`) and `oxfmt.config.ts` (imports `@wellmade/oxfmt-config`). Bedrock is the first Wellmade-owned project to run fully on Oxc. Two rules have no oxlint equivalent (`@typescript-eslint/member-ordering`, `n/no-process-exit`) — not enforced under oxlint, but interface ordering stays semantic by convention and `scripts/` uses `process.exit` deliberately.

  **Compiler upgraded to TypeScript 7** (`7.0.1-rc`, the native typescript-go compiler). Emitted declarations verified consumable by TypeScript 6. One real narrowing fix in `streamToBuffer` (discriminate the `AsyncIterable | ReadableStream` union on `getReader`, since modern lib types make `ReadableStream` async-iterable) — behavior unchanged.

  **Type-aware linting adopted** (`options.typeAware`, via `oxlint-tsgolint`). Fixing its findings produced two public type-signature tidy-ups: `uniqueBy` dropped its unused `K` type parameter (`uniqueBy<T, K>(…, getKey: (v: T) => K)` → `uniqueBy<T>(…, getKey: (v: T) => unknown)`) and `forEachAsync`'s callback return simplified to `unknown`. Both preserve inference; the only observable change is that an explicit second type argument to `uniqueBy<T, K>(…)` — rarely written — no longer type-checks. Runtime output is identical.

## 0.1.2

### Patch Changes

- bfb1784: First release through the automated CI + Changesets + sigstore
  trusted-publishing pipeline.

  No source changes. The previous version (0.1.1) was published
  manually before any CI existed; this patch bump exists so the new
  pipeline has something concrete to publish on its first run,
  verifying end-to-end that:

  - The `Release` workflow's OIDC trust path to npm works.
  - Sigstore provenance is attached to the tarball.
  - The Changesets PR → merge → publish flow does the right thing
    for `@wellmade/bedrock` (a single-package repo, unlike standards-js).

  Re-flag for the maintainer: before merging the Changesets release PR
  this generates, add `wellmade-studio/bedrock-js` + `release.yml` as a
  **trusted publisher** for `@wellmade/bedrock` on npmjs.com. Without
  that, the publish step will fail with a permissions error.
