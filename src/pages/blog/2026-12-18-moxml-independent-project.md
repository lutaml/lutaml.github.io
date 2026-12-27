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

## Why an independent project

An XML processing model is infrastructure shared by many applications and languages. Giving moxml its own organization separates its cross-language governance, release cadence, and conformance work from any single consumer. LutaML remains a close collaborator and consumer: LutaML's XML layers use moxml and its engine tier, and the Rust `canon-rs` canonicalization work consumes the canonical XML faces exposed by `moxml-rs`.

## What stays the same

The RubyGems package name remains `moxml`, and the public processing model APIs are unchanged. Existing repository links continue to redirect through GitHub, and documentation and updates can now be found at [www.moxml.org](https://www.moxml.org).

## Links

- [Introducing moxml](https://www.moxml.org/blog/2026-12-18-introducing-moxml/)
- [moxml.org](https://www.moxml.org)
- [github.com/moxml](https://github.com/moxml)
- [LutaML](https://www.lutaml.org/)
