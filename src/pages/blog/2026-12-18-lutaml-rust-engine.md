---
layout: ../../layouts/BlogPost.astro
title: "Inside the LutaML Rust Engine: Plans, Parsers, LML, and Bindings"
description: "lutaml-rs now executes compiled plans, parses LML through parsanol artifacts, runs a native LML document pipeline, and ships Python, Ruby, and WASM bindings."
authors:
  - Ribose
date: 2026-12-18
---

# Inside the LutaML Rust Engine: Plans, Parsers, LML, and Bindings

The LutaML Rust engine program has moved from architecture to working code. `lutaml-rs` now provides a shared native core for plan execution, grammar-driven parsing, LML documents, portable declarations, and bindings to Python, Ruby, and WebAssembly.

## One crate, many surfaces

The engine is organized as a sequence of composable layers:

- **Plan executor.** Compiled wire plans describe how model rows hydrate and emit. The executor keeps heap-allocated frame stacks so deeply recursive models do not depend on call-stack depth, and it preserves exact integer, decimal, rational, and temporal spellings.
- **Parsanol grammar pipeline.** Grammar artifacts are compiled, verified by checksum and semantics hash, cached, and executed natively. Grammar-defined lenses implement Get and Put, canonical JSON and SHA-256 identity, and a trivia side channel for preserving comments and whitespace.
- **Native LML pipeline.** The document graph mirrors `Lutaml::Lml::Document`, with lossless JSON, YAML, and XML transfers, a canonical LML formatter, a native `.lml` parser with structured diagnostics, and a pure-LML runtime for compiled model accessors and instance hydration.
- **Portable declarations and WebAssembly.** `portable-exact-json-v1` declarations materialize natively, including namespaces, facets, default bindings, polymorphic discriminator cases, and serialization hook slots. WebAssembly exports cover declaration loading, hydration and emission, LML transfers, and canonical JSON and SHA-256 identity.
- **Bindings.** The Python bindings expose the engine through `pyo3`, and the Ruby extension exposes `Lutaml::Native` through `magnus`, including a `PlanHandle` registry, KV hydrate and emit entry points, and feature-gated LML and grammar-lens APIs.
- **Live instance graph.** A language-independent graph kernel provides stable node handles, ordered children, links, complement residue, path-addressed operations, dirty sets, and a JSON request/response operation protocol that host languages can project onto as views.

## Parsing and serialization stay separate

LutaML deliberately keeps parsing and serialization engines as separate libraries. `parsanol-rs` owns grammar parsing and artifacts; `leptris-rs`, `yeptris`, and `teptris` own XML, YAML/JSON, and TOML serialization kernels; and `lutaml-rs` orchestrates them through the plan wire. This separation keeps each engine's release train independent while giving every LutaML binding one semantic model.

## Why it matters

The Rust core lets every runtime share the same validation, casting, dirty-set, and canonical-identity semantics. Ruby keeps its DSL and public API, Python gets the same engine through `pyo3`, and WebAssembly gets a deterministic browser and Node target. The result is a cross-language foundation rather than a collection of independent reimplementations.

## What comes next

The remaining engine milestones include the Ruby gem seam for the native lane, executable model codecs across runtimes, explicit serialization-lane adapters, the `canon-rs` canonical equivalence oracle, binding views over the live instance graph, and the performance ledger. These tracks are tracked in the [lutaml-rs issue tracker](https://github.com/lutaml/lutaml-rs/issues).

## Links

- [lutaml-rs on GitHub](https://github.com/lutaml/lutaml-rs)
- [parsanol-rs](https://github.com/parsanol/parsanol-rs)
- [leptris-rs](https://github.com/leptris/leptris-rs)
- [LutaML](https://www.lutaml.org/)
