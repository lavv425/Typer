# CLAUDE.md — Typer

> Stack: TypeScript 6 (strict), rollup + terser, Jest (ts-jest), ESLint (type-aware). Node 20+.

For working **on** the library. To learn how to **use** it, read
[`llms.txt`](llms.txt); it is the same contract a consumer's assistant gets.

## Commands

| | |
| --- | --- |
| `npm test` | Jest suite, then the type-level suite (`tests/types/*.types.ts`) |
| `npm run typecheck` | `tsc` over the whole repository |
| `npm run lint` | ESLint, type-aware, no stylistic rules |
| `npm run build` | rollup, then `scripts/resolve-aliases.mjs` rewrites `@/` in the `.d.ts` files |
| `npm run size` | gzip budgets per entry point; run after `build` |
| `npm run test:dist` | builds, then checks the published bundles against each other |
| `npm run llms` | regenerates `llms-full.txt` from `llms.txt`, the README and the guides |
| `npm run bench` | benchmarks in `benchmarks/bench.ts` |

`prepublishOnly` runs all of them except `bench`. CI runs the tests on Node
20/22/24, a build, the coverage floors and the size budgets, but not lint,
typecheck or `test:dist`, so run those before pushing. ts-jest does not fail on
type errors in test files; only `npm run typecheck` catches them.

## Layout

- `src/core.ts`, `validators.ts`, `combinators.ts`, `async.ts`, `jit.ts` are the
  subpath entry points. `src/index.ts` exports the `Typer` class and a shared
  instance. Each one is bundled independently, and none may import another.
- `src/Typer.ts` is a **facade**. Its methods delegate to the modules below.
  Implementations go in a module, never in the class. The exceptions are
  methods that act on the instance's own alias table (`isArrayOf`, `extend`,
  `registerType`).
- `src/Core/` contains the schema compiler (`Compile`), entry points (`Parse`),
  registries, predicates, the async walker, and the code generator behind
  `/jit` (`Jit`, selected through `Backend`).
- `src/Validators/`, `src/Combinators/` hold one module per group.
- `src/Utils/` holds issues, paths, key sanitising, and JSON Schema output.
- `tests/docs-examples.test.ts` executes every runnable snippet in the README,
  the guides and `llms.txt`. `tests/jit-parity.test.ts` requires both back ends
  to produce identical issues.

## Rules that are not obvious from the code

- **Import through `@/`**, as in `@/Core/Compile`, not as a relative path. The
  build rewrites the alias in the emitted declarations and fails if one is left.
- **Annotate a module-level map built by a call with `/*#__PURE__*/`.**
  Otherwise rollup keeps it in every bundle that imports anything from that
  module. This happened once, and it cost 624 B per validator import.
- **Raise a size budget only on purpose,** in the same commit as the change that
  needs it, with a comment in `scripts/check-bundle-size.mjs` saying why.
- **Look aliases up in null-prototype maps only.** Through 4.1.1, a slot typed
  `constructor` resolved to `Object.prototype.constructor` and accepted
  anything. See `.github/SECURITY.md`.
- **Never put the rejected value in an error message.** Bounds guard PINs and
  amounts, and messages end up in logs. The value goes on `issue.value`, and
  `standard()` drops it.
- **Give every failure a structured `code`.** Consumers branch on `code` and
  `path`. A new kind of failure needs an `IssueCode`, not new prose.
- **Strict is the default everywhere** a schema is compiled: `parse`, `objectOf`,
  `standard`, `compile`, `checkStructure`, and `toJSONSchema` through
  `additionalProperties`.
- **A change to the generator in `Core/Jit` must keep `jit-parity.test.ts`
  green.** Any disagreement between the two back ends is a generator bug.
- **When a public behaviour changes,** update the guide, `llms.txt` if the rule
  is one an assistant would get wrong, then run `npm run llms`. The suite fails
  if `llms-full.txt` is stale.

## Style

Four-space indentation and semicolons; follow the quote style of the file you
edit. JSDoc on every exported symbol, comments that explain *why*, not
line-by-line narration.
Commits follow Conventional Commits, in English. Changelog entries go under the
topmost heading in `CHANGELOG.md`.
