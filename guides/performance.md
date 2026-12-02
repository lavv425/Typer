# Performance

Validation libraries are usually sold on speed. Typer's honest position is
narrower, and worth stating plainly — a library that says where it loses is
easier to trust on where it wins.

## Against the alternatives

From the 4.0.0 audit, against `zod` 4.6.5 and `@sinclair/typebox` 0.34.52 on
Node 26 / darwin arm64, each library measured in its own equivalent-work lane:

| Scenario | Typer | Zod | TypeBox JIT | |
| --- | ---: | ---: | ---: | --- |
| Schema setup | **1.13 µs** | 5.74 µs | 3.43 µs | 🥇 |
| Flat object, valid | 90 ns | 68 ns | 3.3 ns | 🥉 |
| Nested object, 25 items | 1.74 µs | 807 ns | 191 ns | 🥉 |
| Flat object, invalid | 404 ns | 354 ns | 1.05 µs | 🥈 |
| Deep nested, invalid | 2.07 µs | 1.27 µs | 15.19 µs | 🥈 |

**On the hot path Typer is slower than Zod, and about nine times slower than a
compiled TypeBox.** That is not a problem in itself — 90 ns is far below the
point where validation is visible inside an HTTP handler — but it is not the
reason to choose Typer either.

What it does win: **instant setup**, a **small bundle**, and **schemas that read
like the shape they describe**.

## Size

Whole entry points are measured by `npm run size`, which CI enforces. The
partial imports were bundled from source with the same rollup + terser setup.

| Import | gzip |
| --- | ---: |
| `optional` + `arrayOf` only | **0.88 KB** |
| `core` | 3.37 KB |
| `core` + 4 validators | 3.83 KB |
| `core` + `isEmail` + 3 combinators | 5.09 KB |
| all 44 validators, no class | 3.97 KB |
| every combinator, no class | 6.27 KB |
| `async` | 3.66 KB |
| `jit` | 4.93 KB |
| the `Typer` class | 10.52 KB |
| *(reference)* `zod/mini` | 4.8 KB |

The 0.88 KB row is the one that matters: the schema compiler genuinely drops
out when nothing needs it.

## Hoist your schemas

Compiled checkers are cached by schema **object identity**. A literal written
inside a handler is a new object on every call, so it is recompiled every
time — about an order of magnitude slower, and silent, because the code looks
perfectly ordinary:

```typescript
const userSchema = schema({ id: 'number' });          // compiled once
app.post('/u', (req) => parse(userSchema, req.body)); // 78 ns

app.post('/u', (req) => parse({ id: 'number' }, req.body)); // 873 ns
```

It is a cost, not a leak — the cache is a `WeakMap`, so the throwaway schema is
collected normally.

## How it is fast where it is

Schemas compile to closures once: every type name, optional marker and union
alternative is resolved at compile time, so validating is a flat loop over
predicates. Error paths are only built when something actually fails, and a
failed `safeParse` never constructs an `Error` unless you read `.error`.

## Against 4.1.1

5.0 rejects undeclared keys by default, which means enumerating the value's own
keys — work 4.x never did. Like for like, with strict off, the two are level;
with strict on, 5.0 pays for it. The generator more than buys it back.

Nanoseconds per validation, median of five runs, Node 26:

| | 4.1.1 | 5.0 `{strict:false}` | 5.0 default | 5.0 + `compile` |
| --- | ---: | ---: | ---: | ---: |
| flat, 3 keys | 39.4 | 42.1 | 63.1 | **19.2** |
| nested, 6 keys + 3 nested | 121.3 | 125.1 | 203.3 | **57.1** |
| array of 50 numbers | 286.6 | 300.2 | 322.4 | **66.3** |

So: the closure compiler in 5.0 matches 4.1.1 at equal semantics, costs 20-80 ns
more for strict-by-default, and with `compile` ends up 2.1x to 4.3x faster than
4.1.1 while doing strictly more work.

## When closures are not enough

Everything above describes the default back end, which compiles a schema to
closures. `@illavv/run_typer/jit` compiles it to generated source instead and
runs roughly 4x faster, at the cost of needing `unsafe-eval`.

```ts
import { compile } from '@illavv/run_typer/jit';

const user = compile(userSchema);
user.safeParse(payload);
```

See [Generated validators](jit.md) for the measurements, what it does and does
not specialise, and how it behaves under a Content-Security-Policy.

## Run it yourself

```bash
npm run bench
```

Absolute numbers are machine-dependent; the ratios are what to read.
