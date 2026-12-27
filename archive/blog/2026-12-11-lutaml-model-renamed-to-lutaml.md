---
layout: ../../layouts/BlogPost.astro
title: "lutaml-model Is Now lutaml"
description: The lutaml-model gem is now published as lutaml on RubyGems, the old umbrella and lutaml-lml gems are subsumed into the renamed repository, and a compatibility shim keeps existing lutaml-model pins working.
authors:
  - Ribose
date: 2026-12-11
---

# lutaml-model Is Now lutaml

> **Update (2026-12-23):** Releases have continued past 0.12.3; see the [lutaml versions](https://rubygems.org/gems/lutaml/versions) page for the current release line. The compatibility shim is published.

We have renamed the core LutaML data-model gem. The library previously published as `lutaml-model` — declarative data models that serialize to XML, JSON, YAML, TOML, and Hash — is now published as **`lutaml`** on [RubyGems](https://rubygems.org/gems/lutaml), and the GitHub repository `lutaml/lutaml-model` has been renamed to [lutaml/lutaml](https://github.com/lutaml/lutaml). The rename shipped in the 0.12 line.

## What Changed

The gem and its repository now carry the project's own name:

- The RubyGems gem `lutaml-model` is retired, and the library is published as `lutaml`. Releases continue on the 0.12 line.
- The GitHub repository `lutaml/lutaml-model` is now [lutaml/lutaml](https://github.com/lutaml/lutaml). Existing links to the old repository name continue to work through GitHub's redirects.
- The library's entry point is unchanged: every `require "lutaml/model"` keeps working exactly as before.

## What Happens to the Old Gems

Three retired gems converge on the renamed repository:

- **`lutaml-model`** is retired at version 0.8.219, which remains its final release. Existing `~> 0.8` pins in Gemfiles and gemspecs continue to resolve against that release with no action required.
- **A compatibility shim** is being published on the `lutaml-model` 0.9.x line. The shim simply depends on `lutaml ~> 0.12`, so consumers can migrate with a single bundle update.
- **The old `lutaml` umbrella gem and `lutaml-lml` are subsumed into the renamed repository.** The umbrella gem's repository has become [lutaml/lutaml-legacy](https://github.com/lutaml/lutaml-legacy) and is archived, the lutaml-lml repository is archived, and the 128 issues from both repositories were transferred into [lutaml/lutaml](https://github.com/lutaml/lutaml). The umbrella's command-line interface is planned to return inside the `lutaml` gem itself; this work is tracked in issue [lutaml/lutaml#1573](https://github.com/lutaml/lutaml/issues/1573).

## Migrating

To move to the renamed gem, depend on `lutaml ~> 0.12.0` in your gemspecs and Gemfiles:

```ruby
gem "lutaml", "~> 0.12.0"
```

No source changes are required. The renamed gem ships the same entry point, so every `require "lutaml/model"` continues to work unchanged.

The migration is already complete across the Metanorma ecosystem: metanorma, metanorma-standoc, metanorma-cli, metanorma-plugin-lutaml, relaton, pubid, and their fleets of dependent gems have all migrated to `lutaml ~> 0.12.0`. The master migration issue is [lutaml/lutaml#1409](https://github.com/lutaml/lutaml/issues/1409).

## Links

- [lutaml on GitHub](https://github.com/lutaml/lutaml)
- [lutaml on RubyGems](https://rubygems.org/gems/lutaml)
- [Master migration issue (lutaml/lutaml#1409)](https://github.com/lutaml/lutaml/issues/1409)
- [CLI incorporation plan (lutaml/lutaml#1573)](https://github.com/lutaml/lutaml/issues/1573)
- [lutaml-legacy (archived umbrella)](https://github.com/lutaml/lutaml-legacy)
- [LutaML Project](https://www.lutaml.org/)
