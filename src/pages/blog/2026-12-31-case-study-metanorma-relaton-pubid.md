---
layout: ../../layouts/BlogPost.astro
title: "Case study: the Metanorma, Relaton and pubid migration to lutaml 0.12"
description: "How the Metanorma publishing stack, Relaton bibliographic records and pubid identifier models moved from lutaml-model to lutaml 0.12 with no source changes, and what the before-and-after looks like."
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

# Run the project's own suite
bundle exec rspec
```

The `bundle list` output is the proof of which runtime version a lockfile resolves. The migration issue records the fleet-wide change, and the two gemspec links above show that the consumers are on 0.12 today.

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
