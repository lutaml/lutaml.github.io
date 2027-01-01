---
layout: ../../layouts/BlogPost.astro
title: "LutaML 0.12.19: First-Class Complement and the Native Ruby Lane"
description: "LutaML 0.12.19 ships the first-class Complement abstraction for lossless parse-edit-put cycles and the native Ruby lane that binds the lutaml-rs plan executor through Lutaml::Native."
authors:
  - Ribose
date: 2026-12-19
---

# LutaML 0.12.19: First-Class Complement and the Native Ruby Lane

LutaML 0.12.19 is now available on RubyGems. This release completes the first editing rung with the first-class Complement abstraction and introduces the native Ruby lane that connects the `lutaml` gem to the Rust plan executor.

## The first-class Complement

A model never describes every byte of a document. Comments, processing instructions, unknown children, namespace declarations, prefix spellings, and text residue all matter to a document's identity, and editing a modeled value must not discard them. The new `Lutaml::Model::Complement` makes that residue a first-class value:

- Parse yields both the model and its complement, and every parsed model carries the complement as `model.complement`; explicit `from_<format>_with_complement` and `to_<format>_with_complement` methods expose the pair directly.
- Put is a merge rather than a replacement. Residue survives model edits, programmatic appends, and namespace additions, and unknown children and processing instructions keep their place in ordered output.
- The XML interpretive lane, the leptris compiled lane, and the key-value lanes all participate. Where a compiled lane cannot thread a nested residue shape, it records a named `PLAN_COMPILE_STATS` opt-out clause instead of silently dropping data.
- Self-contained OSCAL catalog and uniword shared-schemas fixtures verify Canon-equivalent round-trips through parse, edit, and put.

The implementation and follow-up fixes are in [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704), [lutaml/lutaml#1705](https://github.com/lutaml/lutaml/pull/1705), and issue [lutaml/lutaml#1690](https://github.com/lutaml/lutaml/issues/1690).

## The native Ruby lane

`Lutaml::Native` is now wired into the `lutaml` gem's key-value lane:

- The plan builder compiles existing key-value mapping metadata into the Rust plan graph, including scalars, models, child maps, unmapped keys, absent actions, defaults, `render_nil`, and aliases.
- `Lutaml::Model::Config` controls lane selection with `native_kv_lane` (`:auto` by default, or `:native` / `:ruby`) and `native_strict` for CI fallback detection; no environment-variable switches are used.
- Native execution constructs real Ruby model instances through the existing construction seam and preserves `using_default?` marks, parent and root wiring, and empty-child pruning. Engine failures warn and fall back per parse unless strict mode is enabled.
- The Rust extension releases the GVL around pure-Rust work and ships precompiled platform packaging configuration.

The Ruby seam is in [lutaml/lutaml#1703](https://github.com/lutaml/lutaml/pull/1703) and the extension host seam and packaging are in [lutaml/lutaml-rs#63](https://github.com/lutaml/lutaml-rs/pull/63).

## Around the engine

The same wave also landed executable LML codecs and Python LML classes, serialization lane orchestration, the live instance graph kernel, the performance ledger, and the `canon-rs` canonicalization crate. These are documented in the preceding posts and tracked in the repositories.

## Upgrading

```ruby
gem "lutaml", "~> 0.12.0"
```

Existing `require "lutaml/model"` entry points remain unchanged.
