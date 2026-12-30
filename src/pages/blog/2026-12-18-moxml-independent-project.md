---
layout: ../../layouts/BlogPost.astro
title: "Moxml launches as an independent project at moxml.org"
description: "The moxml cross-language XML processing model now has its own home at www.moxml.org and its own GitHub organization at github.com/moxml, with runtimes for Ruby, Rust, Python, TypeScript, and C."
authors:
  - Ribose
date: 2026-12-18
---

# Moxml launches as an independent project at moxml.org

This is an announcement. The substantive introduction to the project — what the processing model commits to, how one model covers XML, JSON, TOML, and YAML, and what each runtime guarantees — is [Introducing moxml](https://www.moxml.org/blog/2026-12-18-introducing-moxml/) on the moxml blog.

Moxml, the cross-language XML processing model, is now an independent project. The project has a new home at [www.moxml.org](https://www.moxml.org) and a new GitHub organization at [github.com/moxml](https://github.com/moxml). The move gives moxml its own release train, conformance program, and documentation space while it continues to be used across the LutaML ecosystem.

## What moxml is

Moxml provides one committed answer to every XML semantic question, with runtimes that share the same processing model across languages. The organization hosts the core repositories:

- [moxml-ruby](https://github.com/moxml/moxml-ruby) is the reference implementation and the source of truth for the processing model.
- [moxml-rs](https://github.com/moxml/moxml-rs) is the Rust implementation and harmonization layer over the leptris engine; it now exposes canonical XML and digest faces as well.
- [moxml-py](https://github.com/moxml/moxml-py), [moxml-ts](https://github.com/moxml/moxml-ts), and [moxml-c](https://github.com/moxml/moxml-c) provide the Python, TypeScript, and C runtimes.
- [moxml-testsuite](https://github.com/moxml/moxml-testsuite) carries the shared conformance corpus that pins every runtime to the same answers.
- [moxml.github.io](https://github.com/moxml/moxml.github.io) publishes the site at [www.moxml.org](https://www.moxml.org).

## One model, three engines, every runtime

A program that reads XML, JSON, TOML and YAML ends up with four different notions of what the data is. The differences are not in the syntax: they are in the semantic questions every parser answers for itself — when two nodes are the same node, what document order means after a merge or a move, how a namespace prefix resolves when the same prefix is bound twice, what an absent attribute compares equal to, whether an empty element and an empty string are the same value, what serialization emits, and which error a malformed document raises. Across languages those differences are indistinguishable from bugs.

Moxml's answer is to settle every semantic question once, write the answer down, and measure every engine and every runtime against it. The processing model owns node identity and document order; names, namespaces and prefixes; XPath 1.0 result semantics; serialization, canonicalization and digest shapes; validation semantics and structured errors; and the error taxonomy. It is versioned and living: when the model changes, the change is made in the model first and every runtime converges to it. A question with no answer in the model is a model gap to be settled, not something each runtime gets to decide.

Three primary C engines carry the work, and each owns one part of the format world. **leptris** handles XML: parsing, XPath 1.0, XSLT, XQuery, canonicalization and HTML modes. **yeptris** handles YAML 1.2 parsing, writing and streaming, and the JSON syntax. **teptris** handles TOML 1.1 parsing and emission. Each engine is a pure C engine with zero required runtime dependencies and a stable C ABI — a pool-based memory model, opaque handles, and binding repositories for every language moxml reaches. The bindings ship the compiled engine bundled per platform, native libraries or WebAssembly, so installing a binding needs no system library to find, no compiler to run, no version to match. Which engine runs is a deployment decision, never an API decision.

The runtimes carry the same model to the languages programs live in, each installable from its own registry:

| runtime | install | current release |
|---|---|---|
| Ruby | `gem install moxml` | v0.6.71 |
| Rust | `cargo add moxml` | v0.1.18 |
| Python | `pip install moxml` | v0.1.4 |
| TypeScript | `npm install @moxml/moxml` | v0.1.14 |
| C | — | on the roadmap |

The Ruby gem is the reference implementation of the model and the home of the processing-model specification; the Rust crate provides the model and the document layer; Python is built over PyO3; TypeScript is compiled to WebAssembly; and the C library with a stable C ABI is on the roadmap. A document read in one runtime produces the same node, the same text and the same serialized bytes in the others. That is not a convention among four ports; it is the definition of the product.

## The executable contract

A model with several implementations drifts within a year unless the model is executable. Moxml makes it executable with a shared conformance dataset: the answers as data, identical fixtures and expected outcomes, run against every runtime. The current dataset (schema 5) has **177 cases across seven families**:

| family | cases | face |
|---|---|---|
| builtin lexical | 81 | builtin lexical validation |
| XSD regex translation | 21 | XSD regex translation |
| schema wildcards | 24 | wildcard coverage and exclusion |
| entity registry | 11 | entity declaration and registry |
| serialization | 20 | parse and serialize |
| c14n | 14 | canonicalization |
| XSD structural | 6 | structural schema validation |

The suite is the executable contract. A mismatch on any row is a model finding, not a dialect difference. One rule deserves its own sentence: the contract is one-directional. An engine that cannot evaluate a construct stays silent — it under-reports; it never produces a different answer. Where a capability is missing, the runtime raises a named error; where two engines genuinely diverge, the divergence is registered and documented in the divergence register, never left to be discovered by a user.

## canon on the model

**canon**, now part of the moxml organisation, is the layer above the model that answers whether two documents are the same: canonical forms, digests and semantic comparison for XML, HTML, JSON and YAML, built on the moxml model itself. Comparison is by expanded name — namespace URI plus local name — so prefixes and formatting never affect the answer. Match profiles (`:strict`, `:spec_friendly`, `:rendered`, `:content_only`) cover the common policies, the semantic tree diff finds moved and renamed nodes, and RSpec matchers put the comparison in tests. Canon runs on the leptris engine through moxml, and its comparison API runs inside worker Ractors. It ships as a Ruby gem, with Rust, Python and TypeScript ports — the Rust `canon-rs` work consumes the canonical XML and digest faces that `moxml-rs` exposes.

## The formats: syntax is not a dialect

Four formats land on the same model over their primary engines — XML on leptris, YAML and JSON on yeptris, TOML on teptris. Adding a format does not add a second set of semantics; it adds a syntax that its engine can read and write over the model every runtime already implements. Where a format cannot express a concept the model has, the degradation is defined and named; it does not silently change the answer. A serialization that cannot carry a construct reports that in the model's terms, rather than dropping it or inventing a format-specific exception.

## Why an independent project

An XML processing model is infrastructure shared by many applications and languages. Giving moxml its own organization separates its cross-language governance, release cadence, and conformance work from any single consumer. LutaML remains a close collaborator and consumer: LutaML's XML layers use moxml and its engine tier, and the Rust `canon-rs` canonicalization work consumes the canonical XML faces exposed by `moxml-rs`.

The independence is practical, not ceremonial. A model that holds several languages to one answer needs its own conformance program — the dataset, the divergence register and the per-runtime runners — and its own release train, so that a model change can land in the model first and every runtime can follow it. The organisation also gives the processing-model specification and the per-runtime documentation a single home, which is the site at [www.moxml.org](https://www.moxml.org).

## Who moxml is for

Moxml is for programs that exchange documents across languages and cannot afford two answers to the same question: serializers, linters, validators, document pipelines and interoperability tests. If a Ruby service, a Rust engine, a Python worker and a TypeScript front end all touch the same XML or YAML, the model is the part you test once instead of four times. If you maintain a parser or a validator, the conformance dataset is the contract you can certify against.

## What stays the same

The RubyGems package name remains `moxml`, and the public processing model APIs are unchanged. Existing repository links continue to redirect through GitHub, and documentation and updates can now be found at [www.moxml.org](https://www.moxml.org).

## Status, honestly stated

Moxml is young. The Ruby gem is at 0.6.x, the Rust crate at 0.1.x, the Python and TypeScript packages at 0.1.x, and the C runtime is on the roadmap. The conformance dataset, the divergence register and the per-runtime docs are public; the model is versioned and changes are made in the model first. What exists today is the foundation: the processing model, the three engines, four runtimes, the shared conformance corpus, and canon on top. What comes next is more rows in the corpus, more surfaces — source spans, XSD validation, HTML on the model — and the remaining runtimes. The work of settling a semantic question does not go away because a feature is missing; the model makes it visible instead.

Two documents are worth reading alongside the introduction, because they are how the model is held rather than described. The normative contract is the [processing model](https://github.com/moxml/moxml-ruby/blob/main/docs/_references/processing-model.adoc) in the moxml repository, pinned as executable expectations in the consistency suite — what is fixed about it is its authority, not its contents. And the [divergence register](https://github.com/moxml/moxml-ruby/blob/main/docs/_pages/divergences.adoc) is where known engine differences are written down, so a difference met in production is a documented finding rather than a surprise.

## Links

- [Introducing moxml](https://www.moxml.org/blog/2026-12-18-introducing-moxml/)
- [moxml.org](https://www.moxml.org)
- [github.com/moxml](https://github.com/moxml)
- [LutaML](https://www.lutaml.org/)
