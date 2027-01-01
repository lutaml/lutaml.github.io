---
layout: ../../layouts/BlogPost.astro
title: "Case study: ISO 10303 and STEP EXPRESS with Expressir and Parsanol"
description: "How a Parsanol-generated Rust parser takes EXPRESS raw parsing from 70.0s to 4.3s and end-to-end parsing from 132.47s to 90.87s, with remarks intact."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: ISO 10303 and STEP EXPRESS with Expressir and Parsanol

ISO 10303 (STEP) defines product data schemas in EXPRESS (ISO 10303-11). EXPRESS schemas in the STEPmod Resource Library are large: `mathematical_functions_schema` runs to 15,398 lines and `geometric_model_schema` to 8,993 lines. Expressir, the Ruby EXPRESS parser and toolset, was originally a pure Ruby parser; a Parsanol integration added a Rust parser generated from the same grammar.

## Before

The pure Ruby parser took minutes on the largest schemas. For a workflow that parses several schemas, or the whole STEPmod Resource Library, parsing was the bottleneck. The published benchmark in [Expressir 2.2: faster EXPRESS parsing with Parsanol](/blog/2026-03-17-expressir-parsanol-performance) recorded the baseline on the STEPmod Resource Library (SRL):

| Metric | Pure Ruby parser |
|---|---|
| Schemas parsed | 23 of 23 |
| Total lines | 24,069 |
| Total time | 132.47s |
| Average per schema | 5.76s |
| Lines per second | 182 |
| `geometric_model_schema` (8,993 lines) | about 38.6s per parse |
| `mathematical_functions_schema` (15,398 lines) | about 109s per parse |

Expressir also preserves remarks in their original positions rather than discarding them. An EXPRESS schema in a published standard carries explanatory comments that are part of how readers understand the model, so a parser that drops them produces a technically correct and practically lossy document.

## The change

Expressir declares its EXPRESS grammar once with Parsanol. Parsanol's [PARG grammar language](https://www.parsanol.org/parg) compiles the grammar to a sealed, checksummed portable artifact that parses byte-identically across Rust, Ruby, Python, TypeScript and WebAssembly. Expressir uses both parsers from the same grammar:

- When you have the `parsanol` gem with its native extension installed, Expressir uses the Rust parser automatically.
- When the native extension is unavailable, Expressir falls back to the pure Ruby parser, which reads the same grammar. The fallback is a performance decision rather than a compatibility risk.

```ruby
# Parse a single file - returns ExpFile
exp_file = Expressir::Express::Parser.from_file("geometry.exp")

# Check if the native parser is being used
if Parsanol::Native.available?
  puts "Using Parsanol (Rust parser)"
else
  puts "Using pure Ruby parser"
end
```

The Rust side is a PEG parser library with packrat memoization (linear parsing in the input length) and arena allocation for zero-copy AST construction. The conversion of the native result back into Ruby objects still runs in Ruby.

## After

The measured result on the same SRL benchmark:

| Metric | Pure Ruby | Parsanol native |
|---|---|---|
| Schemas parsed | 23 of 23 | 23 of 23 |
| Total time | 132.47s | 90.87s |
| Average per schema | 5.76s | 3.95s |
| Lines per second | 182 | 265 |
| Overall speedup | — | **1.5x** |
| `geometric_model_schema` (8,993 lines) | about 38.6s | about 2.73s |
| `mathematical_functions_schema` (15,398 lines) | about 109s | about 70s |

The phase breakdown is the important part of the result:

| Phase | Pure Ruby | Native | Speedup |
|---|---|---|---|
| Raw parsing | 70.0s | 4.3s | **16x** |
| Result decoding in Ruby | — | 65.7s | — |
| End-to-end | 132.47s | 90.87s | 1.5x |

Why does a 16x parser show up as 1.5x end to end? The raw Rust parser is 16x faster, but Ruby-side result decoding takes 65.7 seconds, which limits the end-to-end gain to 1.5x. The report states this plainly: making the parse free would have saved at most the 70 seconds the parse took, and the other 65 seconds of decoding was never within the parser's reach. Moving result decoding into Rust is the next optimisation target, not a claim already delivered.

### How the benchmark was measured

The benchmark harness lives in the Expressir repository under `benchmark/`, with `srl_ruby_benchmark.rb` for the pure Ruby parser and `srl_native_benchmark.rb` for the native parser. Each script parses the same 23 `.exp` files from the STEPmod Resource Library, performs a warm-up parse before timing, and calls the parser with `skip_references: true`, so the measured time covers parsing and building the in-memory model rather than reference resolution. The run reports success counts, total time, lines per second and per-file timings; the figures in the tables above come from that run on one machine.

### Limitations of the measurement

The measurement has one clear limitation: it is a single-machine wall-clock run of parse and result construction, not a memory benchmark, and `skip_references: true` leaves reference resolution, pretty-printing and LER package generation outside the timer. Because the Ruby-side decoding of the native result still takes 65.7 seconds, the end-to-end gain is 1.5x even though the raw parser is 16x faster; moving decoding into Rust is the next step, and until then the native extension is a per-job improvement rather than an order-of-magnitude change.

## Related pieces of the EXPRESS stack

- [Expressir](https://github.com/expressir/expressir) is the EXPRESS parser and toolset; it parses complete schemas, preserves remarks, pretty-prints EXPRESS and packages schemas as LER packages. The current release is tracked on the [conformance page](/conformance).
- [Expressir 2.2 performance post](/blog/2026-03-17-expressir-parsanol-performance) records the full methodology and benchmark.
- [lutaml/lutaml-express](https://github.com/lutaml/lutaml-express) and [lutaml/express-grammar](https://github.com/lutaml/express-grammar) hold the EXPRESS grammar and LutaML integration.
- [STEPmod](https://github.com/stepmod) hosts the STEPmod Resource Library that the benchmark uses as its corpus.
- [Parsanol](https://www.parsanol.org/) and [PARG](https://www.parsanol.org/parg) are the grammar toolchain that produces the sealed artifacts.

## Reproduce the check

The original benchmark ran against the STEPmod Resource Library and reported per-schema timing for the 23-schema SRL set. The Expressir repository carries the parser and packing tools; the post documents the schema list and the two parser configurations:

```sh
# Install Expressir and Parsanol in a bundle, then check the parser and the
# native availability flag from the original benchmark:
ruby -e 'require "expressir"; exp = Expressir::Express::Parser.from_file("geometry.exp"); puts exp.class'

# In the same bundle, Parsanol::Native.available? reports whether the Rust
# parser is active; the fallback pure Ruby parser reads the same grammar.
```

The exact benchmark harness and schema set are described in the [original post](/blog/2026-03-17-expressir-parsanol-performance).

## What the case study demonstrates

The before-and-after is measurable: raw parsing 70.0s to 4.3s, end-to-end 132.47s to 90.87s, and single-schema parsing from about 38.6s to about 2.73s on the 8,993-line geometric model. The architecture point is that one grammar comes from Parsanol and produces both the Ruby and the Rust parser, so the fallback path parses the same language; and the report states the remaining 65.7s decoding cost instead of hiding it behind the 16x raw figure.

## Links

- [Expressir 2.2: faster EXPRESS parsing with Parsanol](/blog/2026-03-17-expressir-parsanol-performance)
- [Expressir](https://github.com/expressir/expressir)
- [Parsanol PARG](https://www.parsanol.org/parg)
- [STEPmod](https://github.com/stepmod)
- [Standards and documents use case](/use-cases/standards-and-documents)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
