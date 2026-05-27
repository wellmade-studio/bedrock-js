/**
 * bedrock-js's own commitlint config. Eats the dogfood
 * (`@wellmade/commitlint-config`) and enforces a small wellmade-internal
 * scope-enum.
 *
 * Consumer projects don't need this file. They `extends` the published
 * package and either let any scope through (default in 0.2+) or set
 * their own scope-enum with their own service names.
 *
 * @type {import('@commitlint/types').UserConfig}
 */
export default {
  extends: ['@wellmade/commitlint-config'],
  rules: {
    // Override the wellmade-package-only scope list from the published
    // @wellmade/commitlint-config@0.1.x — we only need the cross-cutting
    // scopes plus `bedrock` here. Once the package's 0.2.x ships (which
    // drops the default scope-enum entirely), this override becomes the
    // sole source of truth and the override-vs-default distinction
    // disappears.
    'scope-enum': [
      2,
      'always',
      [
        // Cross-cutting (every wellmade-internal repo)
        'deps',
        'release',
        'ci',
        'docs',
        'repo',

        // This repo's surface
        'bedrock',
      ],
    ],

    // Disable subject-case while the published @wellmade/commitlint-config
    // (0.1.x) still ships it as an error. Real-world subjects need proper
    // nouns and acronyms (README, JSON, NestJS, etc.) — the rule mis-fires
    // on them constantly. The package's 0.2.x release drops this default;
    // once that's published and this repo bumps the peer-dep range, this
    // override becomes a no-op and can be removed.
    'subject-case': [0],
  },
};
