# Changesets

This folder holds pending changesets — markdown files describing the
intent of a change for `@wellmade/bedrock`. The Release workflow
turns them into version bumps + changelog entries + npm publishes.

## Add a changeset

```sh
npx changeset
```

Picks the bump kind (patch / minor / major) and the summary text.
Commit the generated file with the code change that motivated it.

## See pending

```sh
npx changeset status
```

## Anatomy of the workflow

1. PR with code + at least one `.changeset/*.md` file → merge to `main`.
2. The Release workflow notices the changeset and opens a
   "chore: release packages" PR that applies the version bumps and
   regenerates `CHANGELOG.md`.
3. Merging that PR triggers the actual publish to npm (via OIDC
   trusted publishing + sigstore provenance — no NPM_TOKEN needed).

## Config

See `config.json` for the full schema. Defaults:

- `access: public` — public npm packages.
- `changelog: @changesets/cli/changelog` — standard markdown changelog format.
- `commit: false` — workflow handles commits; we don't auto-commit on `changeset add`.
- `baseBranch: main` — version PRs target main.

For details, see the
[Changesets docs](https://github.com/changesets/changesets).
