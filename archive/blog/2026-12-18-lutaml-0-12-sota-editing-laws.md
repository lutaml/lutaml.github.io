---
layout: ../../layouts/BlogPost.astro
title: "LutaML 0.12.18: Executable Lens Laws, Incremental Projection, Path Editing, and Normative LML"
description: "The LutaML 0.12 line lands the four SOTA editing rungs — a property-based lens-laws suite, delta put, path-addressed views and patches, and LML as a normative source — alongside CDATA content and type-resolution fixes."
authors:
  - Ribose
date: 2026-12-18
---

# LutaML 0.12.18: Executable Lens Laws, Incremental Projection, Path Editing, and Normative LML

The LutaML 0.12 line now delivers the editing guarantees that the project set out to build. Releases 0.12.17 and 0.12.18 ship four major capabilities: an executable lens-laws suite, incremental projection through delta put, path-addressed views and patches, and LML as a normative source for generated models. These capabilities build on the `lutaml-model` to `lutaml` rename and are available through the `lutaml` gem.

## Executable lens laws

Lenses are only as trustworthy as the laws they satisfy. The new lens-laws suite turns those laws into executable tests that run across XML adapters and key-value serializers:

- **GetPut** confirms that parsing a document and serializing the parsed model reproduces an equivalent document.
- **PutGet** confirms that serializing a model and parsing the result returns the original model.
- **PutPut** confirms that repeated serialization is idempotent.
- **Edit-aware put** confirms that programmatic edits survive a round-trip.
- **Complement stability** confirms that unmodeled residue survives an edit and put cycle.

The suite runs with Canon as the equivalence oracle over deterministic corpora and generated shapes. Where a compiled lane cannot satisfy a law, it records an explicit `opt_out!` clause instead of silently dropping data, and the suite asserts the documented fallback. The complete suite runs in CI through the `SOTA lens laws` workflow and locally through `rake sota:laws`.

## Incremental projection through delta put

Mutating a large model and emitting the entire document again is wasteful when only a few attributes changed. The new delta-put path tracks a dirty set on compiled key-value lanes and splices only the affected subtrees into the previously emitted document. `Model.delta_put(previous, current)` matches a full emission byte for byte, and accumulated deltas equal a single full put. Formats that cannot be projected incrementally raise `DeltaUnsupportedError` with the named opt-out clause rather than producing a partial document.

## Path-addressed editing

The `lutaml-path` library is now part of the `lutaml` gem as `Lutaml::Path`. Views bind to a source model and support reading, writing, and nested addressing through compiled lenses; patches compose immutable put and delete operations, apply in order, and serialize to a stable JSON wire format. The write loop closes the gap between addressing a value and editing it in place.

## LML as a normative source

LML is now more than an interchange language; it is a source for real code and schemas:

- `Lutaml::Lml.generate_ruby` generates Ruby model files that load, validate, and round-trip like hand-written models.
- `Lutaml::Lml.from_xsd` imports XSD element and complex-type declarations into LML source.
- Plan IR documents carry a version stamp, and stale or mismatched plan versions are refused rather than interpreted silently.

## Correctness improvements

The 0.12 line also includes targeted fixes found during the campaign. CDATA sections now count as text in content mappings as required by XML 1.0 section 2.7. Failed type resolutions are cached and invalidated by a per-name registration epoch, so repeated unknown lookups no longer dominate compile time while late registrations still take effect. String subclasses emit as plain strings on JSON and YAML, comma-decimal YAML strings remain quoted, and three-segment namespace type names no longer freeze their loop accumulators.

## Upgrading

Consumers on the current line can upgrade with the usual dependency declaration:

```ruby
gem "lutaml", "~> 0.12.0"
```

The full source and issue tracker are available at [github.com/lutaml/lutaml](https://github.com/lutaml/lutaml), and the lens laws, delta put, path editing, and normative LML work are tracked in the [SOTA campaign](https://github.com/lutaml/lutaml).
