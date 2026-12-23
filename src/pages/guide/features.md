---
layout: ../../layouts/Guide.astro
description: "Current features of the lutaml gem: complement, incremental projection, path editing, validation, schema generation, native engines, LML and Ractor support."
---

# Current Features

The `lutaml` gem covers the full model-to-representation round trip. The
guides above cover the LML language and the basics; this page maps the
current feature set to its documentation.

## Residue-preserving parsing (Complement)

Parsing a document into a model does not discard the parts the model does
not declare. The **Complement** keeps the unmodelled residue and re-emits
it on round-trip, and the companion **incremental projection** (delta put)
re-emits only mutated subtrees with byte parity to full emission.

- [Complement](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc)
- [Incremental projection](https://github.com/lutaml/lutaml/blob/main/docs/incremental-projection.adoc)

## Path-addressed editing

`Lutaml::Path` compiles path expressions over models, provides views and
updates, and composes stable diff-to-patch operations.

- [Lutaml::Path guide](https://github.com/lutaml/lutaml/blob/main/docs/_guides/lutaml-path.adoc)

## Validation

Models support attribute constraints, collection validations, choice
groups, and a validation profile framework with remediation hooks.

- [Validation](https://github.com/lutaml/lutaml/blob/main/docs/_pages/validation.adoc)
- [Collection validations](https://github.com/lutaml/lutaml/blob/main/docs/collection_validation.adoc)
- [Document validation](https://github.com/lutaml/lutaml/blob/main/docs/_guides/document-validation.adoc)

## Schema generation and import

Generate XSD, JSON Schema, and YAML Schema from models, and import XSD,
RELAX NG, JSON Schema, and YAML Schema into model classes.

- [Schema generation](https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-generation.adoc)
- [Schema import](https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-import.adoc)
- [Creating XSD schemas](https://github.com/lutaml/lutaml/blob/main/docs/_guides/creating-xsd.adoc)

## Native engines

The native Rust engines (`leptris`, `yeptris`, `teptris`) are a bundle
decision: with any of them in the bundle, the matching adapters switch to
the native engine; without them, the standard engine is used. The bundled
native key-value lane runs in the main Ractor, with the pure-Ruby lane as
the fallback.

- [Native engines](https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc)
- [Native key-value lane](https://github.com/lutaml/lutaml/blob/main/docs/native-seam.adoc)
- [Ractor support](https://github.com/lutaml/lutaml/blob/main/docs/ractor.adoc)

## LML and cross-language contracts

LML is the LutaML modelling language. Models can be exported to portable
declarations whose checksummed bundles are consumed by the Ruby, Python,
Rust, and TypeScript runtimes.

- [Grammar-backed string formats](https://github.com/lutaml/lutaml/blob/main/docs/_guides/grammar-backed-formats.adoc)
- [LML cross-language contract](https://github.com/lutaml/lutaml/blob/main/docs/_guides/lml-cross-language.adoc)

## Performance and storage

- [Conversion caching](https://github.com/lutaml/lutaml/blob/main/docs/conversion_caching.adoc)
- [Performance and benchmarks](https://github.com/lutaml/lutaml/blob/main/docs/performance.adoc)
- [Lutaml::Store](https://lutaml.github.io/lutaml-store/) — storage, sources, and caching built into the `lutaml` gem
