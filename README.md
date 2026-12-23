# LutaML Website

[![Build](https://github.com/lutaml/lutaml.github.io/actions/workflows/build.yml/badge.svg)](https://github.com/lutaml/lutaml.github.io/actions/workflows/build.yml)

This is the source for [lutaml.org](https://www.lutaml.org), built with [Astro](https://astro.build).

## Development

```bash
npm ci          # Install dependencies
npm run dev     # Start development server
npm run build   # Build the site, Pagefind index and NewsML feed
npm run check:conformance
npm test        # Build and run the NewsML regression tests
```

Requires Node.js 22 or newer (CI uses Node 24).

The build-time packages (`marked`, `js-yaml`, `newsmlg2`, `pagefind` and the
rehype plugins) are `devDependencies`; `npm ci` installs them for the build.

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
