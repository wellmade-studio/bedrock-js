#!/usr/bin/env node
/**
 * Generate per-folder index.ts files for tree-shakeable packages.
 *
 * For each directory under `src/common`, `src/browser`, `src/node`, emits an
 * `index.ts` that re-exports every sibling `.ts` file (skipping tests, types,
 * private files, and platform-overrides). Platform-specific `index.ts` files
 * (`src/browser/index.ts`, `src/node/index.ts`) prefer `*.browser.ts` /
 * `*.node.ts` overrides over the matching `*.ts` in `src/common`.
 *
 * Pass `--check` to fail when an index is out-of-date instead of writing it
 * (useful in CI).
 *
 * Usage: node scripts/sync-exports.mjs <package-src-dir>
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const HERE = import.meta.dirname;
const REPO_ROOT = resolve(HERE, '..');

const args = process.argv.slice(2);
const check = args.includes('--check');
const target = args.find((a) => !a.startsWith('--'));
if (!target) {
  console.error('usage: sync-exports.mjs <package-src-dir> [--check]');
  process.exit(2);
}

const srcRoot = resolve(REPO_ROOT, target);

const BANNER = `// AUTO-GENERATED. Run \`npm run sync\` in the package to regenerate.\n`;

const SKIP_FILE = (name) =>
  name.startsWith('.') ||
  name.startsWith('_') ||
  name.endsWith('.test.ts') ||
  name.endsWith('.spec.ts') ||
  name.endsWith('.types.ts') ||
  name === 'index.ts';

/** Recursively list .ts files relative to `root`, skipping ignored paths. */
async function listTsFiles(root) {
  const entries = await readdir(root, { withFileTypes: true });
  const out = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === '__tests__' || entry.name === 'node_modules') {
      continue;
    }

    const abs = join(root, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await listTsFiles(abs)));
    } else if (entry.isFile() && entry.name.endsWith('.ts') && !SKIP_FILE(entry.name)) {
      out.push(abs);
    }
  }

  return out;
}

function specifierFor(absFile, fromDir) {
  const rel = relative(fromDir, absFile).replaceAll('\\', '/').replace(/\.ts$/, '.js');

  return rel.startsWith('.') ? rel : `./${rel}`;
}

function buildCommonIndex(commonFiles, root) {
  const specs = commonFiles
    .map((file) => specifierFor(file, root))
    .filter((spec) => !spec.endsWith('.browser.js') && !spec.endsWith('.node.js'))
    .sort();

  return `${BANNER + specs.map((s) => `export * from '${s}';`).join('\n')}\n`;
}

function buildPlatformIndex({ commonFiles, commonRoot, platform, platformFiles, root }) {
  // Build a map of base name -> chosen file. Platform overrides win.
  const overrides = new Map();
  for (const file of platformFiles) {
    if (file.endsWith(`.${platform}.ts`)) {
      const base = file.replace(`.${platform}.ts`, '.ts');
      overrides.set(specifierFor(base, commonRoot), specifierFor(file, root));
    }
  }

  const own = platformFiles
    .filter((f) => !f.endsWith(`.${platform}.ts`))
    .map((f) => specifierFor(f, root));

  const commonSpecs = commonFiles
    .map((f) => specifierFor(f, commonRoot))
    .filter((s) => !s.endsWith('.browser.js') && !s.endsWith('.node.js'))
    .map((s) => {
      const overrideKey = s;
      if (overrides.has(overrideKey)) {
        return overrides.get(overrideKey);
      }

      // Re-target the common file from this platform's index dir.
      return `../common/${s.replace(/^\.\//, '')}`;
    });

  const all = [...new Set([...commonSpecs, ...own])].sort((a, b) => a.localeCompare(b));

  return `${BANNER + all.map((s) => `export * from '${s}';`).join('\n')}\n`;
}

async function writeIfChanged(path, content) {
  let prev = null;
  try {
    prev = await readFile(path, 'utf8');
  } catch {
    /* not present */
  }

  if (prev === content) {
    return { changed: false, path };
  }

  if (check) {
    return { changed: true, path };
  }

  await writeFile(path, content);

  return { changed: true, path };
}

const commonRoot = join(srcRoot, 'common');
const browserRoot = join(srcRoot, 'browser');
const nodeRoot = join(srcRoot, 'node');

const commonFiles = await listTsFiles(commonRoot);
const browserFiles = await readdir(browserRoot, { withFileTypes: true }).then((es) =>
  es
    .filter((e) => e.isFile() && e.name.endsWith('.ts') && !SKIP_FILE(e.name))
    .map((e) => join(browserRoot, e.name)),
);

const nodeFiles = await readdir(nodeRoot, { withFileTypes: true }).then((es) =>
  es
    .filter((e) => e.isFile() && e.name.endsWith('.ts') && !SKIP_FILE(e.name))
    .map((e) => join(nodeRoot, e.name)),
);

const indexes = await Promise.all([
  writeIfChanged(join(commonRoot, 'index.ts'), buildCommonIndex(commonFiles, commonRoot)),
  writeIfChanged(
    join(browserRoot, 'index.ts'),
    buildPlatformIndex({
      commonFiles,
      platformFiles: browserFiles,
      platform: 'browser',
      root: browserRoot,
      commonRoot,
    }),
  ),
  writeIfChanged(
    join(nodeRoot, 'index.ts'),
    buildPlatformIndex({
      commonFiles,
      platformFiles: nodeFiles,
      platform: 'node',
      root: nodeRoot,
      commonRoot,
    }),
  ),
]);

const outdated = indexes.filter((r) => r.changed);
if (check && outdated.length > 0) {
  console.error(`stale index files (run \`npm run sync\`):`);
  for (const r of outdated) {
    console.error('  ', relative(REPO_ROOT, r.path));
  }

  process.exit(1);
}

if (!check) {
  for (const r of outdated) {
    console.info(`wrote ${relative(REPO_ROOT, r.path)}`);
  }
}
