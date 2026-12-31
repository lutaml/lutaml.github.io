# LutaML Website

[![Build](https://github.com/lutaml/lutaml.github.io/actions/workflows/build.yml/badge.svg)](https://github.com/lutaml/lutaml.github.io/actions/workflows/build.yml)

This is the source for [lutaml.org](https://www.lutaml.org), built with [Astro](https://astro.build).

## Development

```bash
npm ci          # Install dependencies
npm run dev     # Start development server
npm run build   # Build the site, Pagefind index and NewsML feed
npm run check:conformance
npm test        # Build and run the site, NewsML and data smoke tests
npm run data:refresh  # Refresh releases.json, conformance.json and playground.json
```

Requires Node.js 22 or newer (CI uses Node 24).

The build-time packages (`marked`, `js-yaml`, `newsmlg2`, `pagefind` and the
rehype plugins) are `devDependencies`; `npm ci` installs them for the build.

## Generated proof data

`src/data/releases.json`, `src/data/conformance.json` and
`src/data/playground.json` are generated from live public sources by
`scripts/generate-site-data.mjs` (`npm run data:refresh`):

- `releases.json` reads current versions from RubyGems, crates.io, PyPI and the
  npm registry. The homepage project cards and the `/conformance` table read it;
  no version is typed by hand.
- `conformance.json` computes dataset sizes and counts from
  `lutaml/lutaml-testsuite`, `moxml/moxml-testsuite` and the
  `lutaml-rs` parity inventory. The `/conformance` page renders these values.
- `playground.json` embeds fixtures from `lutaml-testsuite` after verifying each
  file's SHA-256 against the suite manifest.

The build is hermetic and never fetches: refresh deliberately, review the diff
and commit. The data is also served as static JSON at `/data/index.json`,
`/data/releases.json`, `/data/conformance.json` and `/data/playground.json`.

## Site structure

- `/why-lutaml` — the category argument and the schema-audit checklist.
- `/use-cases/*` — standards and documents, lossless XML, data contracts and
  APIs, AI agent contracts, regulated systems.
- `/for/*` — developers, standards editors, architects, AI engineers.
- `/compare/*` — battlecards against LinkML, XSD generators, Pydantic and
  msgspec, OpenAPI/TypeSpec/Smithy, ODCS/MCP and NIST Metaschema.
- `/conformance` — generated proof dashboard, refusal catalogue, CI gates and
  reproduction commands.
- `/playground` — checksum-verified fixtures with copy/download and local
  runtime commands (the static page does not compile LML in the browser).
- `/migrate/*` — migration guides for XSD, RELAX NG, Metaschema, JSON Schema
  and OpenAPI, LinkML, Pydantic, lutaml-model and Shale.
- `/blog/2026-12-31-state-of-lutaml-2027` and the `2026-12-31-case-study-*`
  posts — annual report and vertical case studies.

## Validating the LML guide snippets

```bash
gem install lutaml
ruby scripts/validate-lml-snippets.rb
```

Extracts every ```lml fence under `src/pages/` and parses it with
`Lutaml::Lml.parse_document`; CI runs it in the `lml-snippets` job.

## Adding Blog Posts

Create a dated Markdown file under `src/pages/blog/` named
`YYYY-MM-DD-slug.md` with `BlogPost.astro` frontmatter; the blog index and
NewsML feed pick it up automatically. Do not edit a separate index list.

## Sub-sites

- [lutaml.org/docs/](https://www.lutaml.org/docs/) — Specifications (from [lutaml/docs](https://github.com/lutaml/docs))
- [lutaml.org/guide/](https://www.lutaml.org/guide/) — LutaML modelling guides
- [lutaml.org/expressir/](https://www.lutaml.org/expressir/) — expressir documentation (from [lutaml/expressir](https://github.com/lutaml/expressir))
- [lutaml.org/lutaml-hal/](https://www.lutaml.org/lutaml-hal/) — lutaml-hal documentation (from [lutaml/lutaml-hal](https://github.com/lutaml/lutaml-hal))
- [lutaml on GitHub](https://github.com/lutaml) — Ruby, Rust, Python and TypeScript runtimes
