---
layout: ../../layouts/BlogPost.astro
title: "Case study: the Metanorma, Relaton and pubid migration to lutaml 0.12"
description: "What changes in a consumer Gemfile, and what does not, when three production gems move to the lutaml 0.12 line."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: the Metanorma, Relaton and pubid migration to lutaml 0.12

The Metanorma publishing stack was the first large consumer of the library now called `lutaml`. Relaton, which supplies bibliographic records to Metanorma, and pubid, which models document identifiers, sit directly on the same model layer. When `lutaml-model` was renamed and re-released as `lutaml`, the three projects became the reference proof that a consumer could move to the 0.12 line without rewriting source code.

## Before

The consumer gems declared `lutaml-model`. The entry point in Ruby source was, and remains, `require "lutaml/model"`. Relaton sits on the older end of the fleet; pubid tracks a newer pin; both resolve the same runtime package.

- `lutaml-model` 0.8.x was the published package name, and `lutaml-model` is retired at version 0.8.219.
- The umbrella `lutaml` gem and `lutaml-lml` were separate repositories before the rename; both are now subsumed into [lutaml/lutaml](https://github.com/lutaml/lutaml).
- The migration plan and checklist live in [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409).

The inventory on the migration issue counted 58 repositories whose gemspecs carried a `lutaml-model` dependency, across the lutaml, metanorma, pubid and relaton groups. Did any of them need a source edit? No. What changed was the dependency declaration, and how a lockfile resolves it depends on the shape of the old pin: a two-segment `~> 0.8` constraint can float to the 0.9.x compatibility shim, while a three-segment `~> 0.8.0` constraint stays at the final 0.8.219 release until the dependency is edited. Gemfiles pinned to a GitHub branch need the same replacement as a gemspec.

## After

The Gemfile changes from `lutaml-model` to `lutaml` on the 0.12 line, and the code does not change. The entry point and the `Lutaml::Model` API remain in place.

| Consumer | Repository | Current gem dependency |
|---|---|---|
| relaton | [relaton/relaton](https://github.com/relaton/relaton) | `spec.add_dependency "lutaml", "~> 0.12.23"` in the [gemspec](https://github.com/relaton/relaton/blob/main/relaton.gemspec) |
| pubid | [metanorma/pubid](https://github.com/metanorma/pubid) | `spec.add_dependency "lutaml", "~> 0.12.48"` in the [gemspec](https://github.com/metanorma/pubid/blob/main/pubid.gemspec) |
| metanorma and its plugins | [metanorma/metanorma](https://github.com/metanorma/metanorma), [metanorma-plugin-lutaml](https://github.com/metanorma/metanorma-plugin-lutaml), metanorma-standoc, metanorma-cli | moved to `lutaml ~> 0.12.0` as recorded in the [migration issue](https://github.com/lutaml/lutaml/issues/1409) |

Two migration paths are documented in the [December 2026 digest](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-lutaml-rename):

1. Change the dependency directly to `gem "lutaml", "~> 0.12"`. Existing `~> 0.8` pins on `lutaml-model` continue to resolve at 0.8.219.
2. Use the `lutaml-model` 0.9.x compatibility shim, which depends on `lutaml ~> 0.12`, and then drop the shim when convenient.

### What the compatibility shim does

The `lutaml-model` 0.9.x shim is a thin gem that depends on `lutaml ~> 0.12.0` and emits a load-time deprecation warning. It is a bridge for the window, not the destination: the migration issue recommends that every gem declare `lutaml ~> 0.12.0` directly. The three pin shapes resolve differently:

| Old declaration | What resolves today | What to do |
|---|---|---|
| `gem "lutaml-model", "~> 0.8"` | The 0.9.x shim, which depends on `lutaml ~> 0.12` | One `bundle update` migrates; then declare `lutaml` directly |
| `gem "lutaml-model", "~> 0.8.0"` | Stays at `lutaml-model` 0.8.219 | Change the dependency explicitly |
| `gem "lutaml-model"` or `>= 0.8` | Resolves to the 0.9.x shim | Change the dependency explicitly |

A consumer that keeps the shim still loads the 0.12 runtime, but the load-time deprecation warning is the reminder that the indirection is temporary.

### What else a consumer receives in 0.12.0

The migration issue also records what the first 0.12 release changed below the dependency line. XML parsing prefers leptris from 1.9.443, JSON and YAML prefer yeptris, and the JSON lane loads and dumps natively through yeptris with byte parity to the previous json-gem output. The LML front carries the full 1033 realization chain, including namespace fidelity, initializer markers, serialization hooks and dynamic polymorphism. Those are runtime changes that arrive with a dependency rename, and the [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027) report records the rest of the 0.12 programme.

## The before-and-after change

The complete change in a consumer Gemfile is:

```ruby
# Before
# gem "lutaml-model", "~> 0.8"

# After
gem "lutaml", "~> 0.12"

# In application code: no change
require "lutaml/model"
```

## How to verify the migration in your own project

```sh
# Update the dependency and confirm the resolved versions
bundle update lutaml
bundle list | grep -E "lutaml|relaton|pubid"

# The entry point still loads
bundle exec ruby -e 'require "lutaml/model"'

# Print the runtime version the application actually loaded
bundle exec ruby -e 'require "lutaml/model"; puts Gem.loaded_specs["lutaml"].version'

# Run the project's own suite
bundle exec rspec
```

The `bundle list` output is the proof of which runtime version a lockfile resolves. If it still shows `lutaml-model` instead of `lutaml`, the dependency is one of the three-segment or GitHub-branch pins above and needs an explicit change; once it shows `lutaml (0.12.x)`, the 0.12 runtime is the package the application loads. The migration issue records the fleet-wide change, and the two gemspec links above show that the consumers are on 0.12 today.

## Keeping the migration from drifting

The migration issue's close condition is that no consumer declares `lutaml-model`, the compatibility shim included. You can apply the same check to a consumer repository in CI with:

```sh
git grep -nE 'lutaml-model' -- '*.gemspec' 'Gemfile' || true
```

No output means the repository declares `lutaml` directly. The check is worth running after a dependency sweep because the two-segment `~> 0.8` pin and the 0.9.x shim both continue to resolve, so a green build alone does not show that the indirection is gone. The sweep inventory and the close condition are recorded in [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409) and the linked [R7 condition](https://github.com/lutaml/lutaml/issues/238).

## Why this matters beyond the rename

The rename was not only a packaging change. Through the same period the 0.12 line added the first-class Complement, executable lens laws, incremental projection, path editing and the native Ruby lane. Consumers that move to 0.12 receive those capabilities without changing their model declarations, which is the practical test of a model layer: the declarations survive the runtime.

The Metanorma, Relaton and pubid projects are also the link between the model layer and published standards. Relaton records cite standards; pubid models their identifiers; Metanorma publishes documents from them. Their migration is the reason the [standards and documents use case](/use-cases/standards-and-documents) can point to production users rather than prototypes.

## Links

- [lutaml/lutaml#1409 — master migration issue](https://github.com/lutaml/lutaml/issues/1409)
- [The lutaml rename section of the December 2026 digest](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-lutaml-rename)
- [relaton gemspec](https://github.com/relaton/relaton/blob/main/relaton.gemspec)
- [pubid gemspec](https://github.com/metanorma/pubid/blob/main/pubid.gemspec)
- [lutaml on RubyGems](https://rubygems.org/gems/lutaml)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
