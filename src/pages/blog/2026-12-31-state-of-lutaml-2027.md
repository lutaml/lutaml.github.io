---
layout: ../../layouts/BlogPost.astro
title: "State of LutaML 2027"
description: "The 2027 report on LutaML: category map, SOTA rubric, formal specification status, parity scorecard, benchmark methodology, adoption, remaining gaps and an outreach checklist."
authors:
  - Ribose
date: 2026-12-31
---

# State of LutaML 2027

LutaML enters 2027 as a lossless executable information model with published specifications, an enforced lens-laws suite, a shared conformance corpus and a working stack across Ruby, Rust, Python and TypeScript. This report states what the category is, how it is defined, what is formally specified, what the parity inventory actually says, how the benchmarks are produced, where the work is used and what remains open.

Every numeric claim below links to its source. The live versions and generated dataset counts are published at [lutaml.org/conformance](/conformance) and as JSON at [/data/conformance.json](/data/conformance.json) and [/data/releases.json](/data/releases.json); those files are regenerated from upstream sources with `npm run data:refresh`. This report is dated 2026-12-31 and reflects the published state on that date.

## The category map

LutaML is best understood by the layer it occupies. Existing tool categories answer narrower questions:

| Category | Examples | What it answers | What it leaves open |
|---|---|---|---|
| Schema languages and generators | XSD generators, LinkML, NIST Metaschema | What shape may data take, and how do I generate classes or schemas from it? | Lossless round trips, edit-preserving residue, canonical identity across formats |
| Validation libraries | Pydantic, msgspec, JSON Schema validators | Does this payload satisfy the declared constraints in one language? | Cross-language execution, lossless XML, incremental projection |
| Serializers and object mappers | Shale, format-specific serializers | How do I convert between an object and one format? | Executable round-trip laws, multi-format consistency, residue preservation |
| API and contract formats | OpenAPI, TypeSpec, Smithy, ODCS, MCP | How are services, payloads, contract metadata or agent tools described? | An executable document model with canonical equivalence |
| Lossless executable information model | LutaML | How do I declare once, prove the round trip, preserve the whole document and run the same contract everywhere? | The open work listed below |

The comparisons are stated in full on the [compare pages](/compare): [LinkML](/compare/linkml), [XSD generators](/compare/xsd-generators), [Pydantic and msgspec](/compare/pydantic), [OpenAPI, TypeSpec and Smithy](/compare/openapi-typespec-smithy), [ODCS and MCP](/compare/odcs-mcp) and [NIST Metaschema](/compare/metaschema). The wider category argument is on [Why LutaML](/why-lutaml).

## The SOTA rubric

The 2027 rubric has ten properties. Each is stated with its evidence link; a property counts as shipped here only when the implementation, the documentation and a test or CI gate are all public.

| Rubric property | Status | Evidence |
|---|---|---|
| Executable lens laws | Shipped | GetPut, PutGet, PutPut, edit-aware put and complement stability run in the [SOTA lens laws workflow](https://github.com/lutaml/lutaml/actions/workflows/sota-laws.yml) via `bundle exec rake sota:laws`. |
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

## Formal and specification status

The specifications live in two places and are public:

- **LutaML language and model specifications** in [lutaml/docs](https://github.com/lutaml/docs): [lml-declarations](https://github.com/lutaml/docs/blob/main/sources/lml-declarations.adoc), [lutaml-lang](https://github.com/lutaml/docs/blob/main/sources/lutaml-lang.adoc), [lutaml-path](https://github.com/lutaml/docs/blob/main/sources/lutaml-path.adoc), [model-register](https://github.com/lutaml/docs/blob/main/sources/model-register.adoc), [model-evolution](https://github.com/lutaml/docs/blob/main/sources/model-evolution.adoc), [model-collection](https://github.com/lutaml/docs/blob/main/sources/model-collection.adoc), [model-transform](https://github.com/lutaml/docs/blob/main/sources/model-transform.adoc) and [xml-namespaces](https://github.com/lutaml/docs/blob/main/sources/xml-namespaces.adoc), published at [lutaml.org/docs/](https://www.lutaml.org/docs/).
- **Contract references** in [lutaml/lutaml](https://github.com/lutaml/lutaml): the [LML contract](https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc), the [LML conformance replay](https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-conformance.adoc), [module formats](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/model-formats.adoc), [XML and key-value lanes](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/xml-kv.adoc), [LML tooling](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/lml-tooling.adoc) and [editing](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/editing.adoc).

The executable corpus that backs these references is generated from the reference implementation rather than hand-edited. At the time of writing the corpus indexes declare:

- `core-v2`: 5 cases across two JSON profiles (`ruby-native-v1` and `portable-exact-json-v1`) and three target runtimes.
- `parity-v1`: 10 cases, all refused by design in one profile, mapped to reviewed tracking issues.
- `preservation-v1`: 17 cases with 4 source expectations.
- The LML refusal corpus (`r2_refusals.json`): cases covering named refusal reasons such as `invalid_document`, `non_serializable_default`, `reserved_member` and `unsupported_mapping`, alongside accepted controls.

The generated counts are displayed on the [conformance page](/conformance) and are computed from the upstream index files, not typed by hand.

## Parity scorecard

The reviewed Ruby/Rust parity inventory ([docs/parity/inventory.yaml](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml), summary in [docs/parity/README.adoc](https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/README.adoc)) is the honest measure of cross-runtime parity. It is a reviewed inventory with a promotion policy, not a marketing table. At the last refresh on 2026-12-31 the generated counts were:

| Status | Count | Meaning |
|---|---|---|
| passing | 2 | Recorded promotion evidence against pinned Ruby and Rust revisions |
| partial | 92 | Named open remainder and a tracking issue |
| missing | 4 | `type.metaschema-pattern`, `value-map`, `validation-framework`, `liquid` |
| ruby-host-only | 6 | Intrinsically Ruby-host boundaries kept outside the pass denominator |

The baseline values behind those counts were Ruby `lutaml` v0.12.73 and Rust `lutaml-rs` 0.1.10. The partial and missing rows (96 in total) map to capability issues #113–#136 and #138–#160 in [lutaml-rs](https://github.com/lutaml/lutaml-rs/issues).

The conclusion is deliberately blunt: parity is tracked, not complete. The Rust engine executes the shared plans, the live instance graph, grammar lenses and the canonical oracle on its lanes; many builtin scalar, calendar, timezone and validation edges still have named partial rows. The [conformance page](/conformance) shows the same counts generated live from the YAML so the scorecard cannot drift from its source.

## Benchmark methodology and results

Performance claims are tied to methodology documents and reproducible commands rather than copied numbers:

- The one-shot performance scorecard uses `SAMPLES=5 bundle exec rake performance:oneshot` and reports wall time, CPU time of the operation, allocations and bytes per fresh Ruby process. The method and the latest published rows are in [docs/performance-scorecard.adoc](https://github.com/lutaml/lutaml/blob/main/docs/performance-scorecard.adoc).
- Steady-state benchmarks and regression budgets are documented in [docs/performance.adoc](https://github.com/lutaml/lutaml/blob/main/docs/performance.adoc) and [docs/PERFORMANCE_METHODOLOGY.md](https://github.com/lutaml/lutaml/blob/main/docs/PERFORMANCE_METHODOLOGY.md), and the CI workflow is [performance.yml](https://github.com/lutaml/lutaml/actions/workflows/performance.yml).
- The native engine fast path and its measured effects are described in the [native engines guide](https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc): adding the leptris or yeptris gem to the bundle switches the adapter, and removing it falls back to the standard Ruby adapter.

The clearest end-to-end before/after result published in 2026 is Expressir's Parsanol integration: on the 8,993-line `geometric_model_schema`, parsing dropped from about 38.6 seconds in pure Ruby to about 2.73 seconds with the Rust parser; across the 23-schema STEPmod Resource Library, end-to-end parsing went from 132.47 seconds to 90.87 seconds (1.5x), while raw Rust parsing was 16x faster (70.0 seconds to 4.3 seconds) and Ruby-side result decoding accounted for 65.7 seconds. The [Expressir case study](/blog/2026-12-31-case-study-iso-10303-step) and the original [Expressir 2.2 performance post](/blog/2026-03-17-expressir-parsanol-performance) record the methodology and the remaining budget.

## Adoption

Adoption is concentrated where documents must survive publication and cross-tool editing:

- **Metanorma, Relaton and pubid** moved to `lutaml ~> 0.12` through [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409). The current relaton gemspec pins `lutaml ~> 0.12.23` and pubid pins `lutaml ~> 0.12.48`. See the [Metanorma, Relaton and pubid case study](/blog/2026-12-31-case-study-metanorma-relaton-pubid).
- **NISO STS and ISO STS**: the sts-ruby models round-trip the ISO reference documents and the TBX-ISO-TML example after CDATA content mappings landed in lutaml 0.12.16 and namespace bindings were fixed in sts-ruby 0.6.21. See the [NISO STS case study](/blog/2026-12-31-case-study-niso-sts-round-trip).
- **OSCAL and Metaschema**: the oscal gem generates 226 model classes for OSCAL 1.2.1 from the official NIST Metaschema definitions across all eight root document types, and the metaschema gem parses NIST Metaschema XML. See the [OSCAL and Metaschema case study](/blog/2026-12-31-case-study-oscal-metaschema).
- **ISO 10303 and STEP EXPRESS**: Expressir parses EXPRESS schemas, preserves remarks in place and integrates the Parsanol-generated Rust parser. See the [ISO 10303 and STEP EXPRESS case study](/blog/2026-12-31-case-study-iso-10303-step).
- **Moxml** became an independent project at [moxml.org](https://www.moxml.org/) with Ruby, Rust, Python, TypeScript and C runtimes, a shared conformance corpus and an identity corpus.
- **Lossless XML integration** and **AI agent contract validation** are documented as case studies with reproducible code and fixtures.

The live package versions behind these integrations are on the [conformance page](/conformance) and in [/data/releases.json](/data/releases.json).

## Remaining gaps and roadmap

The report does not treat open work as an afterthought. The known gaps at this date are:

- **Cross-runtime parity**: 92 partial and 4 missing rows in the reviewed inventory; each maps to a tracking issue. The builtin follow-up cards (`builtin-follow-ups.adoc`) list the scalar and calendar remainders.
- **TypeScript boundaries**: the package validates LML documents and bundles, generates models and JSON/YAML/XML codecs, but does not compile LML text and does not provide TOML or INI codecs ([runtime surface](https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md)).
- **Python maturity**: `lutaml` on PyPI is at the 0.1.x line; the pure-LML runtime, portable validation and optional canonical surface are documented, while parity against the Rust engine remains tracked.
- **Incremental projection**: XML and other non-key-value lanes refuse with `DeltaUnsupportedError`; the compiled key-value lanes are the supported surface.
- **Integration layers not shipped**: LutaML does not ship an ODCS-native importer/exporter, an MCP server, an HTTP framework or a contract registry. The [ODCS and MCP comparison](/compare/odcs-mcp) and the [OpenAPI comparison](/compare/openapi-typespec-smithy) state the boundary.
- **XSD conformance**: LutaML imports and generates XSD for the documented feature set but does not publish a W3C XSTS score comparable to dedicated XSD compilers. The [XSD generator comparison](/compare/xsd-generators) is explicit about this.

The roadmap is tracked in the repositories rather than promised here: the parity inventory rows, the capability issues #113–#136 and #138–#160 in lutaml-rs, and the open issues in [lutaml/lutaml](https://github.com/lutaml/lutaml/issues) and [lutaml/lutaml-rs](https://github.com/lutaml/lutaml-rs/issues).

## Outreach checklist

The following checklist is the 2027 plan for presenting the category and collecting outside review. No external posting has been made on the basis of this report; each item is a step for the maintainers to schedule.

- [ ] **NISO STS community**: share the NISO/ISO STS round-trip case study with the [NISO STS committee page](https://www.niso.org/standards-committees/sts) audience and the sts-ruby repository; invite a reference-document round-trip test.
- [ ] **ISO/TC 184/SC 4 (STEP)**: share the Expressir Parsanol results with the STEPmod community through the [stepmod repository](https://github.com/stepmod) and invite EXPRESS remark-preservation review.
- [ ] **NIST OSCAL and Metaschema**: share the OSCAL 1.2.1 model set and the Metaschema parser with the [NIST OSCAL](https://pages.nist.gov/OSCAL/) and [Metaschema](https://pages.nist.gov/metaschema/) communities; propose a cross-check against metaschema-java and metaschema-xslt outputs.
- [ ] **LinkML community**: publish the JSON Schema bridge and invite a comparison review on the [LinkML](https://linkml.io/linkml/) channels; test one public LinkML schema.
- [ ] **XML conferences**: prepare a talk or paper for [Balisage](https://www.balisage.net/) and [XML Prague](https://www.xmlprague.cz/) on the Complement, lens laws and canonical equivalence.
- [ ] **Partner channels**: brief Metanorma users on the `lutaml-model` to `lutaml` migration and the lossless round-trip guarantees; share the conformance page and data endpoints with downstream maintainers.

## Sources and reproduction

- [Conformance proof](/conformance) and [/data/conformance.json](/data/conformance.json) — generated counts and dataset links.
- [/data/releases.json](/data/releases.json) — current published versions from RubyGems, crates.io, PyPI and npm.
- [lutaml-testsuite](https://github.com/lutaml/lutaml-testsuite) and [moxml-testsuite](https://github.com/moxml/moxml-testsuite) — shared corpora and manifests.
- [Runtime and package compatibility matrix](https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc) — platforms, support tiers and baseline versions.
- [December 2026 release digest](/blog/2026-12-19-lutaml-lossless-editing-and-sota-2027) — the 0.12.17–0.12.19 wave and the SOTA 2027 candidates.
- Case studies: [Metanorma, Relaton and pubid](/blog/2026-12-31-case-study-metanorma-relaton-pubid), [NISO STS](/blog/2026-12-31-case-study-niso-sts-round-trip), [OSCAL and Metaschema](/blog/2026-12-31-case-study-oscal-metaschema), [ISO 10303 and STEP EXPRESS](/blog/2026-12-31-case-study-iso-10303-step), [lossless XML integration](/blog/2026-12-31-case-study-lossless-xml-integration) and [AI agent contracts](/blog/2026-12-31-case-study-ai-agent-contracts).
