#!/usr/bin/env node
/**
 * Enforces a gzip budget on every published bundle. CI runs it after the
 * build, and `prepublishOnly` before a publish.
 */

import { gzipSync } from 'node:zlib';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Raised from 9 KB in 4.1: the release added Standard Schema, schema
 * composition, coercion, discriminated unions and JSON Schema output, taking
 * the bundle from 6.7 KB to 9.7 KB gzip. The instance-based API means none of
 * it can be tree-shaken away by a consumer who does not use it — which is the
 * argument for the 5.0 modularization, not a reason to loosen this further.
 *
 * The class gained ~300 B in 5.0, from the 55 methods that now delegate to
 * `Validators/*` and `Combinators/*`. That is overhead a consumer of the class
 * pays for a split they do not use, and it is the honest price of keeping the
 * instance API working unchanged while the implementations move out.
 *
 * @type {Array<{ file: string, budgetGzip: number }>}
 */
const BUDGETS = [
    { file: 'dist/Typer.esm.mjs', budgetGzip: 11_008 },
    { file: 'dist/Typer.cjs.min.js', budgetGzip: 11_008 },
    { file: 'dist/Typer.min.js', budgetGzip: 11_264 },

    // The `core` entry is the whole argument for the 5.0 split: schema
    // validation without the class, at 3.37 KB against the class's 10.52 KB.
    // Its budget is deliberately tight — this is the number the split exists
    // to protect, and it has to stay under `zod/mini` (4.8 KB) to be worth
    // making. A change that pushes it up is a change worth arguing for.
    // (Raised once, for `parse`/`safeParse` to handle a validator passed
    //  where a schema goes — without that branch they validated nothing,
    //  and again for the inline bounds in type strings, which live in the
    //  compiler and so reach every entry point that compiles a schema.)
    { file: 'dist/core.esm.mjs', budgetGzip: 3_584 },
    { file: 'dist/core.cjs.min.js', budgetGzip: 3_584 },

    // Every validator, for a consumer who wants the lot without the class.
    // On top of `core` the first validator costs ~230 B and each further one
    // ~90 B. Raised from 4.00 KB at the 5.0.0 release, which left 30 B of
    // headroom: the next validator added would have failed the build. 4.25 KB
    // is room for two or three more, not a licence to stop measuring.
    { file: 'dist/validators.esm.mjs', budgetGzip: 4_352 },
    { file: 'dist/validators.cjs.min.js', budgetGzip: 4_352 },

    // The combinators, without the class. Larger than the other entries
    // because `objectOf` and `discriminatedUnion` pull the schema compiler —
    // importing only `optional` and `arrayOf` is 0.88 KB, so the compiler
    // really does drop out when nothing needs it.
    { file: 'dist/combinators.esm.mjs', budgetGzip: 6_656 },
    { file: 'dist/combinators.cjs.min.js', budgetGzip: 6_656 },

    // Async validation, kept out of `core` so a synchronous consumer never
    // pays for the awaited walker.
    // Generated code is text: the generator is mostly string building, and it
    // carries the closure compiler with it for the fields it delegates and for
    // the fallback when `new Function` is refused. Raised from 5.00 KB when
    // `installJit` added the warm-up back end.
    { file: 'dist/jit.esm.mjs', budgetGzip: 5_376 },
    { file: 'dist/jit.cjs.min.js', budgetGzip: 5_376 },
    { file: 'dist/async.esm.mjs', budgetGzip: 4_096 },
    { file: 'dist/async.cjs.min.js', budgetGzip: 4_096 },
];

const kb = (bytes) => `${(bytes / 1024).toFixed(2)} KB`;

let failed = false;

for (const { file, budgetGzip } of BUDGETS) {
    const path = join(root, file);

    let raw;
    try {
        raw = readFileSync(path);
    } catch {
        console.error(`✗ ${file} — not found. Run \`npm run build\` first.`);
        failed = true;
        continue;
    }

    const gzip = gzipSync(raw, { level: 9 }).byteLength;
    const headroom = budgetGzip - gzip;
    const status = headroom >= 0 ? '✓' : '✗';

    console.log(
        `${status} ${relative(root, path)} — ${kb(gzip)} gzip `
        + `(raw ${kb(statSync(path).size)}), budget ${kb(budgetGzip)}, `
        + `${headroom >= 0 ? `${kb(headroom)} to spare` : `${kb(-headroom)} over`}`,
    );

    if (headroom < 0) failed = true;
}

if (failed) {
    console.error('\nBundle size budget exceeded. Either trim the addition or raise the budget deliberately, in the same commit.');
    process.exit(1);
}
