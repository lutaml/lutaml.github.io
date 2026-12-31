---
layout: ../../layouts/BlogPost.astro
title: "State of LutaML 2027"
description: "The 2027 report on LutaML: the 2026 review, category map, capability rubric, formal specification status, parity scorecard, benchmark methodology, adoption, boundaries and the 2027 programme."
authors:
  - Ribose
date: 2026-12-31
---

# State of LutaML 2027

As 2026 closes and 2027 begins, the LutaML team thanks everyone who used the library and its runtimes, ran the conformance suites, tested releases, reported issues and contributed changes during the year, and wishes the community a happy New Year. The year turned LutaML into a lossless executable information model: the library renamed from `lutaml-model` to `lutaml`, the 0.12 line landed executable lens laws, a first-class Complement, incremental projection, path editing and a native Ruby lane, the equivalence oracle shipped in Rust as `canon-rs`, and the shared conformance corpus grew across Ruby, Rust, Python and TypeScript. This report records what shipped in 2026, the state of the specifications, parity and benchmarks, the boundaries that remain, and the 2027 programme.

Every numeric claim below links to its source. The live versions and generated dataset counts are published at [lutaml.org/conformance](/conformance) and as JSON at [/data/conformance.json](/data/conformance.json) and [/data/releases.json](/data/releases.json); those files are regenerated from upstream sources with `npm run data:refresh`. This report is dated 2026-12-31 and reflects the published state on that date.

## What LutaML is: the category map

LutaML is best understood by the layer it occupies. Existing tool categories answer narrower questions:

| Category | Examples | What it answers | What it leaves open |
|---|---|---|---|
| Schema languages and generators | XSD generators, LinkML, NIST Metaschema | What shape may data take, and how do I generate classes or schemas from it? | Lossless round trips, edit-preserving residue, canonical identity across formats |
| Validation libraries | Pydantic, msgspec, JSON Schema validators | Does this payload satisfy the declared constraints in one language? | Cross-language execution, lossless XML, incremental projection |
| Serializers and object mappers | Shale, format-specific serializers | How do I convert between an object and one format? | Executable round-trip laws, multi-format consistency, residue preservation |
| API and contract formats | OpenAPI, TypeSpec, Smithy, ODCS, MCP | How are services, payloads, contract metadata or agent tools described? | An executable document model with canonical equivalence |
| Lossless executable information model | LutaML | How do I declare once, prove the round trip, preserve the whole document and run the same contract everywhere? | The open work listed below |

The comparisons are stated in full on the [compare pages](/compare): [LinkML](/compare/linkml), [XSD generators](/compare/xsd-generators), [Pydantic and msgspec](/compare/pydantic), [OpenAPI, TypeSpec and Smithy](/compare/openapi-typespec-smithy), [ODCS and MCP](/compare/odcs-mcp) and [NIST Metaschema](/compare/metaschema). The wider category argument is on [Why LutaML](/why-lutaml).

## The year 2026 in review

### The 0.12 line: lossless editing, the Complement and the native Ruby lane

In 2026 the library published as `lutaml-model` became **`lutaml`** on [RubyGems](https://rubygems.org/gems/lutaml), and the repository became [lutaml/lutaml](https://github.com/lutaml/lutaml), with `lutaml-model` retired at 0.8.219 and a 0.9.x compatibility shim depending on `lutaml ~> 0.12`. Releases 0.12.17 and 0.12.18 shipped the four editing guarantees: a property-based lens-laws suite, incremental projection through delta put, path-addressed views and patches, and LML as a normative source for generated models. Release 0.12.19 added the first-class `Lutaml::Model::Complement`, which preserves comments, processing instructions, namespace declarations, prefix spellings, unknown children and text residue through parse, edit and put, and wired the Ruby gem to the Rust plan executor through `Lutaml::Native`. `canon-rs` published the equivalence oracle as a Rust crate, and four grammar-lens extensions closed the current programme: grammar-constrained generation ([lutaml/lutaml#1699](https://github.com/lutaml/lutaml/issues/1699)), grammar-declared security bounds ([lutaml/lutaml#1700](https://github.com/lutaml/lutaml/issues/1700)), a declarative document registry ([lutaml/lutaml#1701](https://github.com/lutaml/lutaml/issues/1701)) and live models on the incremental tier ([lutaml/lutaml#1702](https://github.com/lutaml/lutaml/issues/1702)).

The [December 2026 digest](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane) records that wave section by section, including the lutaml rename, the four editing guarantees, the `canon-rs` port and its documented limits. The generated [/data/releases.json](/data/releases.json) records the published versions at the 2026-12-31 refresh: `lutaml` 0.12.74 on RubyGems, `lutaml-rs` 0.1.9 on crates.io, `lutaml` 0.1.4 on PyPI, `lutaml` 0.1.2 on npm, `canon` 0.3.154, `canon-rs` 0.1.11, `leptris` 1.10.32.0 and `leptris-rs` 1.10.36.

### The capability rubric

The 2027 rubric has ten properties. Each is stated with its evidence link; a property counts as shipped here only when the implementation, the documentation and a test or CI gate are all public.

| Rubric property | Status | Evidence |
|---|---|---|
| Executable lens laws | Shipped | GetPut, PutGet, PutPut, edit-aware put and complement stability run in the [lens laws workflow](https://github.com/lutaml/lutaml/actions/workflows/sota-laws.yml) via `bundle exec rake sota:laws`. |
| First-class Complement | Shipped | `Lutaml::Model::Complement` preserves comments, processing instructions, namespaces, prefix spellings, unknown children and text residue; put merges model and residue. [Complement documentation](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc), [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704), [#1705](https://github.com/lutaml/lutaml/pull/1705). |
| Incremental projection | Shipped for compiled key-value lanes | `delta_put` re-emits mutated subtrees with parity to full emission; unsupported lanes raise `DeltaUnsupportedError` with a named opt-out. [Incremental projection](https://github.com/lutaml/lutaml/blob/main/docs/incremental-projection.adoc). |
| Path-addressed editing | Shipped | `Lutaml::Path` views, updates and stable diff-to-patch wire format. [Path guide](https://github.com/lutaml/lutaml/blob/main/docs/_guides/lutaml-path.adoc). |
| Grammar-defined lenses | Shipped with the opt-in `grammar` feature | Sealed PARG artifacts verified by checksum and semantics hash, Get/Put, canonical JSON identity and a trivia side channel. [Grammar-backed formats](https://github.com/lutaml/lutaml/blob/main/docs/_guides/grammar-backed-formats.adoc), [lutaml/lutaml#1699](https://github.com/lutaml/lutaml/issues/1699). |
| Security bounds | Shipped | Input bytes, tree depth, node count, collection length and recursion depth bounded before materialization. [lutaml/lutaml#1700](https://github.com/lutaml/lutaml/issues/1700), [bounds.rs](https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs), [lml_security_bounds.rs](https://github.com/lutaml/lutaml-rs/blob/main/tests/lml_security_bounds.rs). |
| Declarative document registry | Shipped | Documents parse by declaration; ambiguous matches are refused. [lutaml/lutaml#1701](https://github.com/lutaml/lutaml/issues/1701), [registry.adoc](https://github.com/lutaml/lutaml-rs/blob/main/docs/registry.adoc). |
| Live models with source offsets | Shipped | The live instance graph associates nodes with byte-offset source spans and reports diagnostics anchored to real spans. [lutaml/lutaml#1702](https://github.com/lutaml/lutaml/issues/1702), [live_models.rs](https://github.com/lutaml/lutaml-rs/blob/main/tests/live_models.rs). |
| Canonical equivalence | Shipped | Canon and canon-rs provide canonical forms, SHA-256 digests and structured diffs for XML (C14N 1.1), JSON (RFC 8785 JCS) and YAML. [Canon](https://github.com/moxml/canon), [canon-rs](https://github.com/moxml/canon-rs). |
| Cross-runtime conformance | Shipped, with tracked gaps | [lutaml-testsuite](https://github.com/lutaml/lutaml-testsuite) replays one corpus in Ruby, Rust, Python and Node-WASM; [moxml-testsuite](https://github.com/moxml/moxml-testsuite) pins the XML processing model. Parity gaps are listed below. |

This is an engineering rubric, not an external certification. Each row names the test or CI gate that can be run locally.

### Formal and specification status

The specifications live in two places and are public:

- **LutaML language and model specifications** in [lutaml/docs](https://github.com/lutaml/docs): [lml-declarations](https://github.com/lutaml/docs/blob/main/sources/lml-declarations.adoc), [lutaml-lang](https://github.com/lutaml/docs/blob/main/sources/lutaml-lang.adoc), [lutaml-path](https://github.com/lutaml/docs/blob/main/sources/lutaml-path.adoc), [model-register](https://github.com/lutaml/docs/blob/main/sources/model-register.adoc), [model-evolution](https://github.com/lutaml/docs/blob/main/sources/model-evolution.adoc), [model-collection](https://github.com/lutaml/docs/blob/main/sources/model-collection.adoc), [model-transform](https://github.com/lutaml/docs/blob/main/sources/model-transform.adoc) and [xml-namespaces](https://github.com/lutaml/docs/blob/main/sources/xml-namespaces.adoc), published at [lutaml.org/docs/](https://www.lutaml.org/docs/).
- **Contract references** in [lutaml/lutaml](https://github.com/lutaml/lutaml): the [LML contract](https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc), the [LML conformance replay](https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-conformance.adoc), [module formats](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/model-formats.adoc), [XML and key-value lanes](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/xml-kv.adoc), [LML tooling](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/lml-tooling.adoc) and [editing](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/editing.adoc).

The executable corpus that backs these references is generated from the reference implementation rather than hand-edited. At the time of writing the corpus indexes declare:

- `core-v2`: 5 cases across two JSON profiles (`ruby-native-v1` and `portable-exact-json-v1`) and three target runtimes.
- `parity-v1`: 10 cases, all refused by design in one profile, mapped to reviewed tracking issues.
- `preservation-v1`: 17 cases with 4 source expectations.
- The LML refusal corpus (`r2_refusals.json`): 195 cases in total — 125 refusing and 70 accepting — covering named refusal reasons such as `invalid_document`, `non_serializable_default`, `reserved_member` and `unsupported_mapping`.

The generated counts are displayed on the [conformance page](/conformance) and are computed from the upstream index files, not typed by hand.

### Parity scorecard

The reviewed Ruby/Rust parity inventory ([docs/parity/inventory.yaml](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml), summary in [docs/parity/README.adoc](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/README.adoc)) is the honest measure of cross-runtime parity. It is a reviewed inventory with a promotion policy, not a marketing table. At the last refresh on 2026-12-31 the generated counts were:

| Status | Count | Meaning |
|---|---|---|
| passing | 2 | Recorded promotion evidence against pinned Ruby and Rust revisions |
| partial | 92 | Named open remainder and a tracking issue |
| missing | 4 | `type.metaschema-pattern`, `value-map`, `validation-framework`, `liquid` |
| ruby-host-only | 6 | Intrinsically Ruby-host boundaries kept outside the pass denominator |

The baseline values behind those counts were Ruby `lutaml` v0.12.73 and Rust `lutaml-rs` 0.1.10. The partial and missing rows (96 in total) map to capability issues #113–#136 and #138–#160 in [lutaml-rs](https://github.com/lutaml/lutaml-rs/issues).

The conclusion is deliberately blunt: parity is tracked, not complete. The Rust engine executes the shared plans, the live instance graph, grammar lenses and the canonical oracle on its lanes; many builtin scalar, calendar, timezone and validation edges still have named partial rows. The [conformance page](/conformance) shows the same counts generated live from the YAML so the scorecard cannot drift from its source.

### Benchmark methodology and results

Performance claims are tied to methodology documents and reproducible commands rather than copied numbers:

- The one-shot performance scorecard uses `SAMPLES=5 bundle exec rake performance:oneshot` and reports wall time, CPU time of the operation, allocations and bytes per fresh Ruby process. The method and the latest published rows are in [docs/performance-scorecard.adoc](https://github.com/lutaml/lutaml/blob/main/docs/performance-scorecard.adoc).
- Steady-state benchmarks and regression budgets are documented in [docs/performance.adoc](https://github.com/lutaml/lutaml/blob/main/docs/performance.adoc) and [docs/PERFORMANCE_METHODOLOGY.md](https://github.com/lutaml/lutaml/blob/main/docs/PERFORMANCE_METHODOLOGY.md), and the CI workflow is [performance.yml](https://github.com/lutaml/lutaml/actions/workflows/performance.yml).
- The native engine fast path and its measured effects are described in the [native engines guide](https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc): adding the leptris or yeptris gem to the bundle switches the adapter, and removing it falls back to the standard Ruby adapter.

The clearest end-to-end before/after result published in 2026 is Expressir's Parsanol integration: on the 8,993-line `geometric_model_schema`, parsing dropped from about 38.6 seconds in pure Ruby to about 2.73 seconds with the Rust parser; across the 23-schema STEPmod Resource Library, end-to-end parsing went from 132.47 seconds to 90.87 seconds (1.5x), while raw Rust parsing was 16x faster (70.0 seconds to 4.3 seconds) and Ruby-side result decoding accounted for 65.7 seconds. The [Expressir case study](/blog/2026-12-31-case-study-iso-10303-step) and the original [Expressir 2.2 performance post](/blog/2026-03-17-expressir-parsanol-performance) record the methodology and the remaining budget.

### Adoption

Adoption is concentrated where documents must survive publication and cross-tool editing:

- **Metanorma, Relaton and pubid** moved to `lutaml ~> 0.12` through [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409). The current relaton gemspec pins `lutaml ~> 0.12.23` and pubid pins `lutaml ~> 0.12.48`. See the [Metanorma, Relaton and pubid case study](/blog/2026-12-31-case-study-metanorma-relaton-pubid).
- **NISO STS and ISO STS**: the sts-ruby models round-trip the ISO reference documents and the TBX-ISO-TML example after CDATA content mappings landed in lutaml 0.12.16 and namespace bindings were fixed in sts-ruby 0.6.21. See the [NISO STS case study](/blog/2026-12-31-case-study-niso-sts-round-trip).
- **OSCAL and Metaschema**: the oscal gem generates 226 model classes for OSCAL 1.2.1 from the official NIST Metaschema definitions across all eight root document types, and the metaschema gem parses NIST Metaschema XML. See the [OSCAL and Metaschema case study](/blog/2026-12-31-case-study-oscal-metaschema).
- **ISO 10303 and STEP EXPRESS**: Expressir parses EXPRESS schemas, preserves remarks in place and integrates the Parsanol-generated Rust parser. See the [ISO 10303 and STEP EXPRESS case study](/blog/2026-12-31-case-study-iso-10303-step).
- **Moxml** became an independent project at [moxml.org](https://www.moxml.org/) with Ruby, Rust, Python, TypeScript and C runtimes, a shared conformance corpus and an identity corpus.
- **Lossless XML integration** and **AI agent contract validation** are documented as case studies with reproducible code and fixtures.

The live package versions behind these integrations are on the [conformance page](/conformance) and in [/data/releases.json](/data/releases.json).

## The 2027 programme

The programme for 2027 is the open work stated in the rubric and the reviewed parity inventory. A work item is complete when its implementation, its documentation and its test or CI gate are public; a parity row moves only with recorded promotion evidence against pinned revisions, or an explicit Ruby-host-only classification under the inventory's promotion policy. The work is tracked in the repositories: the parity inventory rows, the capability issues #113–#136 and #138–#160 in [lutaml-rs](https://github.com/lutaml/lutaml-rs/issues), and the open issues in [lutaml/lutaml](https://github.com/lutaml/lutaml/issues) and [lutaml/lutaml-rs](https://github.com/lutaml/lutaml-rs/issues).

- **Cross-runtime parity.** 104 tracked features: 2 passing, 92 partial and 4 missing. The 96 partial and missing rows map to capability issues #113–#136 and #138–#160 in lutaml-rs. Accepted when each row is resolved with recorded promotion evidence or classified ruby-host-only under the reviewed policy.
- **TypeScript runtime surface.** The package validates LML documents and bundles, generates models and JSON/YAML/XML codecs, but does not compile LML text and does not provide TOML or INI codecs ([runtime surface](https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md)).
- **Python runtime.** `lutaml` on PyPI is at the 0.1.x line; the pure-LML runtime, portable validation and optional canonical surface are documented, and parity against the Rust engine remains tracked.
- **Incremental projection beyond key-value lanes.** XML and other non-key-value lanes refuse with `DeltaUnsupportedError`; the compiled key-value lanes are the supported surface, and the remaining lanes are the work item.
- **Integration layers.** LutaML does not ship an ODCS-native importer/exporter, an MCP server, an HTTP framework or a contract registry. The [ODCS and MCP comparison](/compare/odcs-mcp) and the [OpenAPI comparison](/compare/openapi-typespec-smithy) state the boundary.
- **XSD conformance.** LutaML imports and generates XSD for the documented feature set but does not publish a W3C XSTS score comparable to dedicated XSD compilers. The [XSD generator comparison](/compare/xsd-generators) is explicit about this.

## Boundaries

The report states the limits of its own claims in the same place as the evidence:

- **The rubric is engineering evidence, not certification.** A property counts as shipped only when the implementation, the documentation and a test or CI gate are public; each row names the test or gate that can be run locally.
- **Parity is tracked, not complete.** The reviewed inventory is a measure with a promotion policy, not a marketing table; the Ruby and Rust revisions behind the counts are pinned and the [conformance page](/conformance) regenerates the same numbers from the YAML.
- **Benchmarks are methodology-bound.** Performance claims are tied to methodology documents and reproducible commands rather than copied numbers; the Expressir result is an integration measurement, not a comparison against other model layers.
- **The category comparisons are scope statements.** They record what each tool category answers and leaves open, not performance or conformance claims about the compared tools.

## Thank you

LutaML is an open source project of Ribose, and the 2026 work reflects the people who used the library and its runtimes, ran the conformance suites, tested releases, reported failures and contributed changes. The issue trackers remain the place where the 2027 programme is shaped; reports and proposals are welcome there.

## Where to start and sources

- [Ruby quick start](/guide/ruby-quick-start), [conformance proof](/conformance) and [playground](/playground) — install the library, check the generated proof and try the fixtures.
- [Conformance proof](/conformance) and [/data/conformance.json](/data/conformance.json) — generated counts and dataset links.
- [/data/releases.json](/data/releases.json) — current published versions from RubyGems, crates.io, PyPI and npm.
- [lutaml-testsuite](https://github.com/lutaml/lutaml-testsuite) and [moxml-testsuite](https://github.com/moxml/moxml-testsuite) — shared corpora and manifests.
- [Runtime and package compatibility matrix](https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc) — platforms, support tiers and baseline versions.
- [December 2026 release digest](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane) — the 0.12.17–0.12.19 wave and the grammar-lens extensions.
- Case studies: [Metanorma, Relaton and pubid](/blog/2026-12-31-case-study-metanorma-relaton-pubid), [NISO STS](/blog/2026-12-31-case-study-niso-sts-round-trip), [OSCAL and Metaschema](/blog/2026-12-31-case-study-oscal-metaschema), [ISO 10303 and STEP EXPRESS](/blog/2026-12-31-case-study-iso-10303-step), [lossless XML integration](/blog/2026-12-31-case-study-lossless-xml-integration) and [AI agent contracts](/blog/2026-12-31-case-study-ai-agent-contracts).
