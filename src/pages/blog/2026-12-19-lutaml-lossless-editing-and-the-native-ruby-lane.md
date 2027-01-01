---
layout: ../../layouts/BlogPost.astro
title: "LutaML 0.12.18–0.12.19: lossless editing, the native Ruby lane, and the grammar-lens extensions"
description: "LutaML 0.12.18–0.12.19 in one place: the rename, editing laws, the first-class Complement, the native Ruby lane, canon-rs and grammar lenses."
authors:
  - Ribose
date: 2026-12-19
---

# LutaML 0.12.18–0.12.19: lossless editing, the native Ruby lane, and the grammar-lens extensions

The nine days between 2026-12-11 and 2026-12-19 were the densest stretch of the LutaML 0.12 line. In that window we renamed the core gem, landed the four editing guarantees the 0.12 editing programme set out to build, made a document's unmodeled residue a first-class value, connected the Ruby gem to a Rust plan executor, published its equivalence oracle as a Rust crate, and closed every open issue in the current program. This post is the single record of that wave.

Two of the December stories are technical enough to stand on their own and are kept as feature articles: [CDATA is text](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip) explains the content-mapping fix in 0.12.16 and the NISO/ISO STS round trip, and [Inside the LutaML Rust engine](/blog/2026-12-18-lutaml-rust-engine) walks the `lutaml-rs` architecture layer by layer. The moxml independence announcement is also separate. Everything else is here.

## The lutaml rename

The library previously published as `lutaml-model` — declarative data models that serialize to XML, JSON, YAML, TOML, and Hash — is now published as **`lutaml`** on [RubyGems](https://rubygems.org/gems/lutaml), and the repository `lutaml/lutaml-model` is now [lutaml/lutaml](https://github.com/lutaml/lutaml). The library's entry point did not change: every `require "lutaml/model"` keeps working exactly as before, so you do not need to change any source to migrate.

The rename resolved three older gems rather than leaving them orphaned. `lutaml-model` is retired at version 0.8.219, its final release, so existing `~> 0.8` pins in your Gemfiles and gemspecs continue to resolve with no action required. A compatibility shim is published on the `lutaml-model` 0.9.x line that simply depends on `lutaml ~> 0.12`, so you can migrate with a single bundle update. The old `lutaml` umbrella gem and `lutaml-lml` were subsumed into the renamed repository: the umbrella's repository became [lutaml/lutaml-legacy](https://github.com/lutaml/lutaml-legacy) and is archived, the `lutaml-lml` repository is archived, and the 128 issues from both were transferred into `lutaml/lutaml`. The umbrella's command-line interface is planned to return inside the `lutaml` gem itself, tracked in [lutaml/lutaml#1573](https://github.com/lutaml/lutaml/issues/1573).

The migration is already complete across the Metanorma ecosystem — metanorma, metanorma-standoc, metanorma-cli, metanorma-plugin-lutaml, relaton, pubid, and their fleets of dependent gems all moved to `lutaml ~> 0.12.0`. The master migration issue is [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409).

> Releases have continued well past the first 0.12.x versions; see the [lutaml versions](https://rubygems.org/gems/lutaml/versions) page for the current release line. The compatibility shim is published.

## Executable lens laws

A lens is only as trustworthy as the laws it satisfies, so the 0.12 line turned those laws into tests that run across XML adapters and key-value serializers. **GetPut** confirms that parsing a document and serializing the parsed model reproduces an equivalent document. **PutGet** confirms that serializing a model and parsing the result returns the original model. **PutPut** confirms that repeated serialization is idempotent. **Edit-aware put** confirms that programmatic edits survive a round trip. **Complement stability** confirms that unmodeled residue survives an edit-and-put cycle.

The suite runs with Canon as the equivalence oracle over deterministic corpora and generated shapes. The design rule it enforces is that a lane which cannot satisfy a law must say so: it records an explicit `opt_out!` clause and the suite asserts the documented fallback, rather than silently dropping data. You can run the complete suite locally with `rake lens:laws`; CI runs the same suite through the lens laws workflow.

## Incremental projection and path editing

When you mutate a large model and emit the whole document again, the work is wasteful when a handful of attributes changed. The new delta-put path tracks a dirty set on compiled key-value lanes and splices only the affected subtrees into the previously emitted document. The guarantee is exact: `Model.delta_put(previous, current)` matches a full emission byte for byte, and accumulated deltas equal a single full put. Formats that cannot be projected incrementally raise `DeltaUnsupportedError` naming the opt-out clause instead of producing a partial document.

Addressing a value and editing it in place were separate operations until the `lutaml-path` library joined the `lutaml` gem as `Lutaml::Path`. Views bind to a source model and support reading, writing, and nested addressing through compiled lenses. Patches compose immutable put and delete operations, apply in order, and serialize to a stable JSON wire format.

## LML as a normative source

LML stopped being only an interchange language. `Lutaml::Lml.generate_ruby` generates Ruby model files that load, validate, and round-trip like hand-written models, and `Lutaml::Lml.from_xsd` imports XSD element and complex-type declarations into LML source. Plan IR documents now carry a version stamp, and stale or mismatched plan versions are refused rather than interpreted silently.

The 0.12 line also carried targeted fixes found during the campaign, including the CDATA content-mapping fix described in [CDATA is text](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip), caching of failed type resolutions invalidated by a per-name registration epoch, plain-string emission for string subclasses on JSON and YAML, quoted comma-decimal YAML strings, and a freeze in three-segment namespace type names.

## The first-class Complement

A model never describes every byte of a document. Comments, processing instructions, unknown children, namespace declarations, prefix spellings, and text residue all belong to a document's identity — but what happens to them when you edit a modeled value? Editing must not discard them. 0.12.19 completes the first rung of the editing programme by making that residue a first-class value, `Lutaml::Model::Complement`.

Parse now yields both the model and its complement, and every parsed model carries it as `model.complement`; explicit `from_<format>_with_complement` and `to_<format>_with_complement` methods expose the pair directly. Put is a merge rather than a replacement, so residue survives your model edits, programmatic appends, and namespace additions, and unknown children and processing instructions keep their place in ordered output. The XML interpretive lane, the leptris compiled lane, and the key-value lanes all participate, and where a compiled lane cannot thread a nested residue shape it records a named `PLAN_COMPILE_STATS` opt-out clause instead of dropping the data. Self-contained OSCAL catalog and uniword shared-schemas fixtures verify Canon-equivalent round trips through parse, edit, and put. The work landed in [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704) and [lutaml/lutaml#1705](https://github.com/lutaml/lutaml/pull/1705), closing [lutaml/lutaml#1690](https://github.com/lutaml/lutaml/issues/1690).

## The native Ruby lane

0.12.19 also wires `Lutaml::Native` into the gem's key-value lane. The plan builder compiles existing key-value mapping metadata into the Rust plan graph — scalars, models, child maps, unmapped keys, absent actions, defaults, `render_nil`, and aliases — so the native lane reads the same declarations the Ruby lane does rather than a parallel schema. You control lane selection with `Lutaml::Model::Config`: set `native_kv_lane`, which defaults to `:auto` and accepts `:native` or `:ruby`, and use `native_strict` for CI fallback detection; there are no environment-variable switches. Native execution constructs real Ruby model instances through the existing construction seam and preserves `using_default?` marks, parent and root wiring, and empty-child pruning. Engine failures warn and fall back per parse unless strict mode is enabled. The Rust extension releases the GVL around pure-Rust work and ships precompiled platform packaging configuration.

The Ruby seam is [lutaml/lutaml#1703](https://github.com/lutaml/lutaml/pull/1703); the extension host seam and packaging are [lutaml/lutaml-rs#63](https://github.com/lutaml/lutaml-rs/pull/63).

## canon-rs: the equivalence oracle in Rust

The [canon](https://github.com/lutaml/canon) gem has always been the ecosystem's equivalence oracle: canonical forms, canonical SHA-256 digests, and canonical-equivalence comparison with structured differences. That contract is now available in Rust as **canon-rs**, so the Rust lens-laws suite and binding conformance tests can verify equivalence without invoking Ruby.

The crate covers the gem's three canonicalized formats. XML is inclusive C14N 1.1 via `moxml::c14n` with a comments toggle, the Ruby Canon `noblanks` whitespace policy, CDATA escaped as text, and relative namespace URIs refused. JSON is RFC 8785 JCS matching `Canon::Json::JCS`, with UTF-16 code-unit key sort, ES6 number serialization, RFC 8785 escapes, `-0.0` mapped to `0`, and refusals for duplicate keys, lone surrogates, non-finite numbers, and integers outside the JCS safe range. YAML is deterministic key-sorted output matching `Canon::Formatters::YamlFormatter` across Psych's plain-scalar resolution, anchors and aliases, merge keys, quoting choices, and block scalars.

On top of the canonical forms, `equivalent`, `diff`, and their `_with_profile` variants compare documents under the Ruby Canon profiles and return a structured `ComparisonResult` with per-path differences — dimension, code, reason, values, and a normative flag. XML comparison mirrors the Ruby DOM comparator, including expanded `{uri}local` attribute names, in-scope namespace maps, whitespace rules, `xml:space`, and identity attributes. `ruby_canonical_form` and `ruby_canonical_digest` expose exact `Canon.format` and `Canon.digest` parity, including the distinct Ruby JSON formatter versus JCS, and the test corpus is self-contained: copies of the Ruby fixtures plus a `conformance.json` generated from the gem.

The crate documents its limits. If you use it, note that the gem's HTML and String formats, custom match-option hashes, and custom profiles are not implemented. XML document-level comments and processing instructions are canonicalized, but the comparator walks the root element only. The crate itself ships no C ABI, wasm-bindgen, or Python bindings; cross-runtime exposure rides the `lutaml-rs` bindings. The port is [lutaml/canon#348](https://github.com/lutaml/canon/pull/348), the workspace root that made it consumable as a git dependency is [lutaml/canon#349](https://github.com/lutaml/canon/pull/349), the crate release against published moxml 0.1.10 is [lutaml/canon#350](https://github.com/lutaml/canon/pull/350), and its consumption as `lutaml-rs`'s Rust-native oracle is [lutaml/lutaml-rs#48](https://github.com/lutaml/lutaml-rs/issues/48).

> canon-rs now lives in the moxml organization at [moxml/canon-rs](https://github.com/moxml/canon-rs); see [canon joins moxml](https://www.moxml.org/blog/2026-12-25-canon-joins-moxml/) on the moxml blog.

## The grammar-lens extensions

Every issue in the current program has landed: the first-class Complement, the native Ruby lane, pure-LML execution in Rust and Python, the live cross-language instance graph and host views, serialization lane orchestration, the performance ledger and CI budgets, the Rust canonicalization oracle and its consumption, the moxml-rs canonical XML and digest faces, and the portable and LML codec residual fixes.

The four grammar-lens extensions that follow from the grammar-defined lens concept — extending it from parsing and serialization into generation, safety, discovery, and live editing — are implemented and closed. [lutaml/lutaml#1699](https://github.com/lutaml/lutaml/issues/1699) makes one sealed grammar declaration constrain generation as well, so output is valid by construction. [lutaml/lutaml#1700](https://github.com/lutaml/lutaml/issues/1700) declares security bounds for input size, tree depth, collection lengths, and recursion, enforced before materialization. [lutaml/lutaml#1701](https://github.com/lutaml/lutaml/issues/1701) adds a declarative document registry that detects and parses documents by declaration and refuses ambiguous matches. [lutaml/lutaml#1702](https://github.com/lutaml/lutaml/issues/1702) puts live models on the incremental tier, with validation errors anchored to real source offsets.

Every issue above carries its own scope, dependencies, and acceptance criteria. Releases continue on the `lutaml` RubyGems line and the `lutaml-rs` data-plane contracts.

## How to get the update

Add the gem to your Gemfile:

```ruby
gem "lutaml", "~> 0.12.0"
```

Existing `require "lutaml/model"` entry points remain unchanged. To read the releases themselves, use the compare views: [v0.12.17…v0.12.18](https://github.com/lutaml/lutaml/compare/v0.12.17...v0.12.18) for the editing laws, [v0.12.18…v0.12.19](https://github.com/lutaml/lutaml/compare/v0.12.18...v0.12.19) for the Complement and the native lane, and [v0.12.17…v0.12.19](https://github.com/lutaml/lutaml/compare/v0.12.17...v0.12.19) for the whole span. The release history is at [github.com/lutaml/lutaml/releases](https://github.com/lutaml/lutaml/releases).

## Links

- [lutaml on GitHub](https://github.com/lutaml/lutaml)
- [lutaml on RubyGems](https://rubygems.org/gems/lutaml)
- [lutaml-rs on GitHub](https://github.com/lutaml/lutaml-rs)
- [canon-rs on crates.io](https://crates.io/crates/canon-rs)
- [CDATA is text](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip)
- [Inside the LutaML Rust engine](/blog/2026-12-18-lutaml-rust-engine)
- [Moxml launches as an independent project](/blog/2026-12-18-moxml-independent-project)
- [LutaML Project](https://www.lutaml.org/)
