/**
 * Bedrock-js dogfoods @wellmade/eslint-config.
 *
 * Layering:
 *   - basePreset everywhere
 *   - nodePreset for src/common/** (runs on Node + the build/test
 *     infrastructure) and src/node/** (Node-only sub-path)
 *   - browserPreset for src/browser/** (the browser sub-path)
 *   - vitestPreset for *.test.ts files
 *
 * Bedrock-specific rule overrides MAY land here later, but only as
 * principled, permanent decisions tied to the library's defensive
 * design (e.g. boundary functions that legitimately need `any`,
 * `?? []` guards on TS-narrowed values that runtime untrusted input
 * can still violate). Don't add overrides as a transitional
 * relaxation — bedrock is the foundational library and any
 * relaxation here propagates the wrong message to consumers.
 */
import {
  basePreset,
  browserPreset,
  ignoreBuildDir,
  nodePreset,
  vitestPreset,
} from '@wellmade/eslint-config';
import tseslint from 'typescript-eslint';

export default [
  ignoreBuildDir,
  ...basePreset(import.meta.dirname),
  {
    files: ['src/common/**/*.ts', 'src/node/**/*.ts', 'scripts/**/*.{ts,mjs,cjs}'],
    ...nodePreset,
  },
  {
    // Scripts under scripts/ are CLI entry points — process.exit() is
    // the right way to signal failure. The n/no-process-exit rule
    // (inherited from nodePreset) is correct for library code but
    // wrong for scripts; carve it out here.
    files: ['scripts/**/*.{ts,mjs,cjs}'],
    rules: {
      'n/no-process-exit': 'off',
    },
  },
  {
    files: ['src/browser/**/*.ts'],
    ...browserPreset,
  },
  {
    // vitest.config.ts lives outside src/ and outside tsconfig.json's
    // rootDir. The typescript preset's projectService can't see it and
    // produces a parsing error. Just ignore it — it's vitest's own
    // config, not bedrock source code.
    ignores: ['vitest.config.ts'],
  },
  vitestPreset,
  {
    // Auto-generated barrel indexes (produced by `npm run sync`). The
    // generator re-exports everything under each sub-tree with
    // `export * from '...'` and can't statically distinguish
    // type-only modules from value modules. The rule's intent is
    // sound but the cost of teaching the generator to detect
    // type-only modules isn't worth it for a barrel file.
    files: ['src/common/index.ts', 'src/browser/index.ts', 'src/node/index.ts'],
    rules: {
      '@typescript-eslint/consistent-type-exports': 'off',
    },
  },
  {
    // Bedrock-specific test-file overrides — apply only to test files.
    name: 'bedrock/test-overrides',
    files: ['**/*.test.ts', '**/*.spec.ts'],
    rules: {
      // Bedrock tests narrow Result<T, E> via `if (!r.ok) { expect(...) }`
      // before accessing `r.error` — the conditional is type-narrowing,
      // not test-skipping. The expect always runs (the preceding assert
      // already verified `r.ok` is false). The rule's intent ("don't
      // have tests that pass without asserting anything") is fully
      // satisfied; the narrowing pattern is just how Result<T, E>
      // types are unwrapped safely.
      'vitest/no-conditional-expect': 'off',

      // Bedrock tests stub async interfaces (fetch, sleep, etc.) with
      // `async () => stubValue` regularly — the `async` keyword is part
      // of the interface contract being stubbed, not a signal that the
      // body should await something. Forcing `() => Promise.resolve(...)`
      // everywhere is noisier and obscures intent.
      '@typescript-eslint/require-await': 'off',

      // Test fixtures use `new Promise((resolve) => setTimeout(resolve, ms))`
      // — passing setTimeout's return value to the executor is harmless
      // (the executor ignores its return), and the alternative
      // `new Promise((resolve) => { setTimeout(resolve, ms); })` is the
      // same pattern with an extra block for no semantic gain.
      'no-promise-executor-return': 'off',
    },
  },
  {
    // Bedrock-specific principled overrides. Each entry is a permanent
    // design call, not a transitional relaxation — re-enabling any of
    // these requires a corresponding bedrock API change.
    name: 'bedrock/design-overrides',
    files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
    // Re-register the @typescript-eslint plugin in this block's scope so
    // the rule overrides below can address its rules. Required by flat
    // config: rules must be set in a block that has access to the plugin.
    plugins: { '@typescript-eslint': tseslint.plugin },
    settings: {
      jsdoc: {
        // Bedrock's `@safety` tag marks contracts an implementer must
        // hold (e.g. "must be pure", "must not throw"). It's not a
        // standard JSDoc tag but it carries real meaning in bedrock's
        // API contracts; treat it as recognized.
        definedTags: ['safety'],
      },
    },
    rules: {
      // Belt-and-braces: register `safety` directly on the rule as well
      // as via settings, since flat-config block scope + settings
      // inheritance is sometimes finicky depending on plugin version.
      'jsdoc/check-tag-names': ['error', { definedTags: ['safety'] }],

      // TypeScript files: TS itself is the authority on scope. ESLint's
      // no-undef can't see TS type-only globals (NodeJS.ErrnoException
      // and friends) and produces false positives. typescript-eslint
      // explicitly recommends disabling no-undef on TS. The AI-
      // railguard intent (catch hallucinated identifiers) is fully
      // handled by TS's noImplicitAny / strict-mode checks.
      'no-undef': 'off',
      // Bedrock interfaces use deliberate semantic grouping (e.g. `Lazy<T>`
      // exposes `value` first, then `hasValue` — the value matters more
      // than the existence flag). Alphabetical sorting would reorder
      // these against intent. Keep the rule on for classes (which still
      // benefit from the `field → constructor → method` shape), turn it
      // off for interfaces/typeLiterals only.
      '@typescript-eslint/member-ordering': [
        'error',
        {
          default: {
            memberTypes: [
              'signature',
              'call-signature',
              ['static-field', 'static-get', 'static-set'],
              'static-initialization',
              ['instance-field', 'instance-get', 'instance-set'],
              'constructor',
              'static-method',
              'instance-method',
            ],
          },
          // Skip ordering checks for interfaces and type literals;
          // bedrock orders these semantically, not alphabetically.
          interfaces: 'never',
          typeLiterals: 'never',
        },
      ],
    },
  },
];
