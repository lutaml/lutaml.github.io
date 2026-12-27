---
layout: ../../layouts/BlogPost.astro
title: "canon-rs: Canonicalization and Equivalence for Rust"
description: "The canon contract — canonical forms, SHA-256 digests, and canonical-equivalence comparison with structured differences — is now a Rust crate: canon-rs 0.1.0 on crates.io, consumed by lutaml-rs."
authors:
  - Ribose
date: 2026-12-19
---

# canon-rs: Canonicalization and Equivalence for Rust

The [canon](https://github.com/lutaml/canon) gem has always been the equivalence oracle for the LutaML ecosystem: canonical forms, canonical SHA-256 digests, and canonical-equivalence comparison with structured differences. That contract is now available in Rust as **canon-rs** — published on [crates.io](https://crates.io/crates/canon-rs) as version 0.1.0 and consumed by the [lutaml-rs](https://github.com/lutaml/lutaml-rs) engine, so the Rust lens-laws suite and binding conformance tests can verify equivalence without invoking Ruby.

## What is in the crate

`canon-rs` covers the three canonicalized formats of the Ruby gem:

- **XML** — inclusive C14N 1.1 via `moxml::c14n` (with a comments toggle), with the Ruby Canon `noblanks` whitespace policy, CDATA escaped as text, and relative namespace URIs refused.
- **JSON** — RFC 8785 JCS matching `Canon::Json::JCS`: UTF-16 code-unit key sort, ES6 number serialization, RFC 8785 escapes, `-0.0` → `0`, and refusals for duplicate keys, lone surrogates, non-finite numbers, and integers outside the JCS safe range.
- **YAML** — deterministic key-sorted YAML matching `Canon::Formatters::YamlFormatter` across Psych's plain-scalar resolution, anchors/aliases, merge keys, quoting choices, and block scalars.

On top of the canonical forms, `equivalent`, `diff`, and their `_with_profile` variants compare documents under the Ruby Canon profiles (`Default`, `Strict`, `Rendered`, `SpecFriendly`, `ContentOnly`) and return a structured `ComparisonResult` with per-path differences (dimension, code, reason, values, normative flag). XML comparison mirrors the Ruby DOM comparator — expanded `{uri}local` attribute names, in-scope namespace maps, whitespace rules, `xml:space`, and identity attributes — and JSON/YAML comparison emits the same difference paths and codes.

`ruby_canonical_form` and `ruby_canonical_digest` expose exact `Canon.format` / `Canon.digest` parity (including the distinct Ruby JSON formatter versus JCS). The test corpus is self-contained: copies of the Ruby fixtures plus a `conformance.json` generated from the Ruby gem covering C14N vectors, JCS vectors and refusals, YAML canonical forms, digest stability pins, equivalence outcomes across profiles, and structured diff outcomes.

## Where it came from

- [lutaml/canon#348](https://github.com/lutaml/canon/pull/348) — the canon-rs port
- [lutaml/canon#349](https://github.com/lutaml/canon/pull/349) — workspace root so canon-rs is consumable as a git dependency
- [lutaml/canon#350](https://github.com/lutaml/canon/pull/350) — crate release against published moxml 0.1.10
- [lutaml/lutaml-rs#48](https://github.com/lutaml/lutaml-rs/issues/48) — consume canon-rs as lutaml-rs's Rust-native equivalence oracle

## Known limits

The crate documents its boundaries: the Ruby gem's HTML and String formats, custom match-option hashes, and custom profiles are not implemented; XML document-level comments/PIs are canonicalized but the comparator walks the root element only; and the crate itself ships no C ABI / wasm-bindgen / Python bindings yet (cross-runtime exposure rides the lutaml-rs bindings).

## Links

- [canon-rs on crates.io](https://crates.io/crates/canon-rs)
- [canon-rs README](https://github.com/lutaml/canon/blob/main/canon-rs/README.md)
- [canon on GitHub](https://github.com/lutaml/canon)
- [lutaml-rs](https://github.com/lutaml/lutaml-rs)
