---
layout: ../../layouts/BlogPost.astro
title: "Inside the LutaML Rust engine: plans, parsers, LML, and bindings"
description: "lutaml-rs now executes compiled plans, parses LML through parsanol artifacts, runs a native LML document pipeline, and ships Python, Ruby, and WASM bindings."
authors:
  - Ribose
date: 2026-12-18
---

# Inside the LutaML Rust engine: plans, parsers, LML, and bindings

The LutaML Rust engine program has moved from architecture to working code. `lutaml-rs` now provides a shared native core for plan execution, grammar-driven parsing, LML documents, portable declarations, and bindings to Python, Ruby, and WebAssembly. If you build a Rust host or one of those bindings, you get the same rules behind every runtime.

So what makes it an engine rather than a port? The shape of the boundary. Ruby keeps its DSL and its public API; Python gets the same semantics through `pyo3`; a browser or Node process gets them through WebAssembly; and none of the three reimplements the rules. Validation, casting, dirty-set tracking, and canonical identity live once, in Rust, and every runtime reads them through the same plan wire.

## One crate, many surfaces

The engine is organized as a sequence of composable layers:

- **Plan executor.** Compiled wire plans describe how model rows hydrate and emit. The executor keeps heap-allocated frame stacks so deeply recursive models do not depend on call-stack depth, and it preserves exact integer, decimal, rational, and temporal spellings.
- **Parsanol grammar pipeline.** Grammar artifacts are compiled, verified by checksum and semantics hash, cached, and executed natively. Grammar-defined lenses implement Get and Put, canonical JSON and SHA-256 identity, and a trivia side channel for preserving comments and whitespace.
- **Native LML pipeline.** The document graph mirrors `Lutaml::Lml::Document`, with lossless JSON, YAML, and XML transfers, a canonical LML formatter, a native `.lml` parser with structured diagnostics, and a pure-LML runtime for compiled model accessors and instance hydration.
- **Portable declarations and WebAssembly.** `portable-exact-json-v1` declarations materialize natively, including namespaces, facets, default bindings, polymorphic discriminator cases, and serialization hook slots. WebAssembly exports cover declaration loading, hydration and emission, LML transfers, and canonical JSON and SHA-256 identity.
- **Bindings.** The Python bindings expose the engine through `pyo3`, and the Ruby extension exposes `Lutaml::Native` through `magnus`, including a `PlanHandle` registry, KV hydrate and emit entry points, and feature-gated LML and grammar-lens APIs.
- **Live instance graph.** A language-independent graph kernel provides stable node handles, ordered children, links, complement residue, path-addressed operations, dirty sets, and a JSON request/response operation protocol that host languages can project onto as views.

The crate surface follows the same intent. The repository also publishes a bare-name `lutaml` facade crate from `crates/lutaml`, which re-ports the complete `lutaml-rs` API under the ecosystem's own name and forwards feature flags one-to-one, so you can write `lutaml = "0.1.6"` in a Cargo manifest while the root `lutaml-rs` crate remains the implementation package.

## Feature lanes and the compiler floor

The workspace declares `rust-version = "1.85"`, but not every feature can be built on it, and the CI matrix says which. The `native` lane (the default `generator` feature plus `runtime`) and the `native-canon` lane both build on Rust 1.85.0. The `native-xml`, `wasm-xml`, and `native-grammar` lanes build on 1.99.1, and the `wasm-json` lane on 1.85.0.

The reason is stated plainly in the repository: the `xml` and `grammar` features are opt-in partly because their pinned dependencies need a newer compiler than the 1.85 baseline. `grammar` pins `parsanol` 1.8.14, which declares `rust-version = "1.86"`. Keeping those features opt-in keeps the default build installable on the older baseline instead of dragging your toolchain forward for a feature you may never enable. If you enable `xml`, `grammar`, or their lanes, pin the toolchain those lanes use; the default build needs only 1.85.0.

## One XML dependency, and why half of it is not used

The `xml` feature, the `generator` build, and the shared runtime XML tree parser all use the published `moxml` crate, pinned at `=0.1.10`; `xml::tree::parse` converts the moxml document arena into the flat execution tree the executor walks.

The LML XML transfer serializer deliberately does not. We keep its own direct writer, because the moxml `Document::build` plus `to_xml_with` path allocates roughly 4.5x the transfer bytes, which is over the performance ledger's `lml.transfer_xml` budget. The transfer reader likewise keeps byte-offset source spans rather than deriving them, because the live-model contract requires those spans and moxml-rs 0.1.10 does not expose source ranges. Both decisions are the same trade: take the shared dependency where it is cheap, and keep a narrow local path where the shared one costs a measured budget or drops a required guarantee.

## Exact numbers on the wire

The crate consumes the `portable-exact-json-v1` profile of the LutaML conformance contract, under which integer, decimal, rational, and float values travel as JSON strings in their plain lexical form — `"0.15"`, never `"0.15e1"`. Ruby's default `to_json` emits a different profile, `ruby-native-v1`, which writes numeric JSON and `BigDecimal#to_json` exponent spellings such as `"0.15e1"`.

That output is refused rather than coerced, and the decode error names both profiles, so if you export with Ruby's defaults the error tells you which profile to select instead of leaving you to debug a value that quietly changed shape. Refusing is what makes the profile a contract; coercing would make it a guess.

## Canonical equivalence, optionally

The optional `canon` feature consumes the published `canon-rs` crate, pinned at `=0.1.2`, as the Rust-native port of the Ruby `canon` contract: XML inclusive C14N 1.1, JSON RFC 8785 JCS, deterministic key-sorted YAML, SHA-256 digests, and structured comparison. It is off by default, so the default build's dependency surface is unchanged and `cargo test --features canon` runs the canon suites.

The `lutaml_rs::canon` module provides `Format` for XML, JSON, and YAML with shared `PlanFormat`, LML `ModelFormat`, and name mapping, plus `parse_profile` for the five canon match profiles. `canonical_form`, `canonical_bytes`, and `canonical_digest` cover the canonical forms, and `ruby_canonical_form` and `ruby_canonical_digest` reach exact `Canon.format` and `Canon.digest` parity. `equivalent` and `equivalent_with_profile` compare, `diff`, `diff_with_profile`, and `compare` return structured differences wrapped in `CanonError` with `ErrorReason` conversion, and `diff_json` and `comparison_json` produce the shared binding comparison object. `tests/canon.rs` pins canonical forms, digests, profile behavior, and error mapping; `tests/canon_lens_laws.rs` is the Rust-native lens-laws oracle.

That last file is the point of the exercise. With canon-rs in the crate, the Rust lens-laws suite and the binding conformance tests can verify equivalence without invoking Ruby, so you can check a law on every platform the engine builds for. Run `cargo test --features canon` to exercise the suites in your own checkout.

## Parsing and serialization stay separate

LutaML deliberately keeps parsing and serialization engines as separate libraries. `parsanol-rs` owns grammar parsing and artifacts; `leptris-rs`, `yeptris`, and `teptris` own XML, YAML/JSON, and TOML serialization kernels; and `lutaml-rs` orchestrates them through the plan wire. This separation keeps each engine's release train independent while giving every LutaML binding one semantic model.

## One matrix instead of four claims

The shared runtime matrix — Ruby `lutaml` 0.12.x, Rust `lutaml-rs` 0.1.x, Python `lutaml` 0.1.x, TypeScript/Node `lutaml` 0.1.x, and the WASM binding — is published in `docs/runtime-matrix.adoc` in lutaml/lutaml, so parity is a table you can check rather than a claim in a post. Capability-level parity across the binding repositories is asserted through shared fixtures in `tests/graph_bindings.rs`, `tests/grammar.rs`, and `tests/registry.rs`, and `docs/parity/inventory.yaml` is the reviewed per-feature join key for Ruby parity.

## Limitations and defaults

A default build does not include the `xml` or `grammar` features, and the `canon` feature is off until you enable it. The `xml` and `grammar` lanes need Rust 1.99.1 rather than the 1.85 baseline, and the LML XML transfer keeps its own writer and source-span reader for the measured reasons above. The engine also does not replace the Ruby runtime: the published runtime matrix in `docs/runtime-matrix.adoc` and the per-feature inventory in `docs/parity/inventory.yaml` are where the current support boundary is recorded. Check those documents before you plan a feature that depends on an opt-in lane.

> The milestones this post originally listed as remaining have landed, including the Ruby gem seam for the native lane, executable model codecs across runtimes, explicit serialization-lane adapters, the `canon-rs` oracle, binding views over the live instance graph, and the performance ledger. The current program status is in [LutaML 0.12.18–0.12.19: lossless editing, the native Ruby lane, and the grammar-lens extensions](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane).

## Links

- [lutaml-rs on GitHub](https://github.com/lutaml/lutaml-rs)
- [parsanol-rs](https://github.com/parsanol/parsanol-rs)
- [leptris-rs](https://github.com/leptris/leptris-rs)
- [canon-rs on crates.io](https://crates.io/crates/canon-rs)
- [LutaML](https://www.lutaml.org/)
