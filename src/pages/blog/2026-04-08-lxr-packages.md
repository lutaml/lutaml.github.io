---
layout: ../../layouts/BlogPost.astro
title: "LXR packages: a complete guide"
description: "How LXR packages capture a fully resolved XSD schema ecosystem — entrypoints and dependency resolution, schema location remapping, composition, querying, and interactive SPA documentation generation."
authors:
  - Ribose
date: 2026-04-08
---

# LXR packages: a complete guide

This guide covers LXR packages end to end: what they capture, how entrypoints drive dependency resolution, how schema location remapping repairs broken import paths, how packages compose, how to query them, and how to turn one into an interactive documentation site. It replaces four earlier posts that each covered one part of the workflow.

## The problem: schemas form ecosystems

When you work with XSD schemas in production, you quickly discover a fundamental truth: **schemas are not isolated artifacts — they form ecosystems**.

Consider a typical urban planning schema like the i-UR standard used in Japan's PLATEAU project. Its import graph looks like this:

```
urbanFunction.xsd
  └── urbanObject.xsd
        └── gml/3.2.1/gml.xsd
              ├── xlink/xlink.xsd
              ├── iso/19139/gmd/gmd.xsd
              │     ├── gco/gco.xsd
              │     ├── gss/gss.xsd
              │     ├── gts/gts.xsd
              │     ├── gmx/gmx.xsd
              │     └── gsr/gsr.xsd
              └── gml/3.2.1/basicTypes.xsd
                    └── ...
CityGML modules
  ├── appearance.xsd
  ├── building.xsd
  ├── rel_CityObject.xsd
  └── ...
        └── gml/3.2.1/gml.xsd (shared dependency)
```

This creates an **import graph spanning dozens of schemas from multiple organizations** — OGC, ISO, CityGML working groups — each with its own namespace, versioning, and conventions. When you need to build XML documents against this ecosystem, you must answer questions like:

- What is the **full definition** of `gml:CodeType`? What elements can use it?
- When `uro:BuildingType` extends `gml:AbstractFeatureType`, what does it inherit?
- What **elements and attributes** are available on `urf:LandUseType`?
- Which types does `uro:BuildingType` reference, and what do those reference?

Answering these questions requires **tracing type references across namespace boundaries**. In practice this means fetching remote schemas over HTTP, manually tracking import chains and namespace mappings, writing code to parse and resolve types across schema boundaries, and rebuilding that infrastructure for every new project. This is the problem LXR packages solve.

## What an LXR package is

An **LXR package** (LutaML XML Schema Repository) is a self-contained archive that captures a **fully resolved schema ecosystem**.

It is not just a collection of XSD files. An LXR package contains:

1. **All XSD schema files** (when using `include_all` mode) — no external fetching required
2. **Pre-resolved type index** — every type, element, attribute, group, and their relationships
3. **Namespace mappings** — prefix-to-URI resolution for human-readable queries
4. **Schema location mappings** — the rewrite rules that redirect remote imports to local files
5. **Package metadata** — version, description, creation date, statistics

### What "fully resolved" means

When you load an LXR package, you have immediate access to type definitions with all their elements, attributes, restrictions, and extensions; reference resolution, so `gml:CodeType` resolves to its exact definition; the dependency graph, showing what types reference what and what references them (`used_by`); namespace awareness, so you can query by prefix (`gml:PointType`) or by full URI; and cross-schema navigation, letting you traverse from any type to any other type in the package.

This is the difference between having **schema files** and having a **schema knowledge base**.

## Why not just parse the schemas

You can parse XSD files at runtime, but there are significant costs.

**Performance**: parsing a complex schema set takes 6+ seconds on first load. For production applications that start frequently, this overhead compounds.

**Reliability**: remote schemas may be unavailable. URLs change. Network partitions happen. A package that includes all schemas locally is deterministic.

**Developer experience**: navigating type references requires writing resolution code. An LXR package gives you a queryable API immediately.

**Composition**: multiple packages can be merged into a unified repository with automatic conflict resolution, enabling reuse and separation of concerns.

## Entrypoints and dependency resolution

When you declare a schema file in an LXR package configuration, that file is an **entrypoint** — not the full picture. XSD schemas declare `import` and `include` statements pointing to other schemas, which in turn import others. LXR packages traverse this entire graph starting from your entrypoints and collect every referenced schema.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        DEPENDENCY RESOLUTION                         │
├─────────────────────────────────────────────────────────────────────┤
│   user declares     automatic traversal        all schemas           │
│   ───────────     ──────────────────────    ────────────           │
│   urbanFunction.xsd ──► reads import ──► urbanObject.xsd             │
│                                   ──► reads import ──► gml.xsd      │
│                                                  ┌────────┴────────┐ │
│                                                  │ gml.xsd imports │ │
│                                                  │  • xlink.xsd    │ │
│                                                  │  • gmlBase.xsd  │ │
│                                                  │  • basicTypes.xsd│ │
│                                                  └────────┬────────┘ │
│                                                  ┌────────┴────────┐ │
│                                                  │ gmlBase.xsd     │ │
│                                                  │ imports         │ │
│                                                  │  • coordinateSystems │ │
│                                                  │  • datums.xsd   │ │
│                                                  │  • ...          │ │
│                                                  └────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

In `XsdBundler.collect_all_xsds()`, the process is: start with the entrypoints declared in `files:`; parse each schema and extract all `import` and `include` statements; follow each reference and resolve its location via the schema location mappings; repeat until no new schemas are found; then rewrite each `schemaLocation` so the imports work inside the package.

The key is that the `SchemaRepository` tracks all **processed schemas** — every schema it encountered during parsing, along with its resolved location. The bundler collects from that complete set, so a dependency reached by any path is captured.

### Why entrypoints matter

An entrypoint is the **root of a schema ecosystem**. From one entrypoint like `urbanFunction.xsd`, the resolver can reach 50+ schemas across multiple standards (GML, ISO 19139, CityGML, XLink). You never need to manually declare every file — just the top-level schemas your application uses. That gives you minimal configuration, complete bundling, and stability against schema updates: if a dependency updates its own imports, your package still captures everything.

### Multiple entrypoints: combining schema families

Some projects require **multiple independent schema families** in a single package. The PLATEAU project combines the **i-UR** (urban renewal) schemas for urban function and urban objects, the **FGD** (Fundamental Geospatial Data) schemas for base mapping, and the **JPM** (Japan Profile for Geographic Information Standards) schemas for metadata. Each family has its own entrypoint, imports different dependencies, and serves a different purpose — yet you want a **unified documentation site** that lets users search across all of them.

```yaml
# config.yml for PLATEAU Schema Browser
files:
  - schemas/i-ur/urbanFunction.xsd   # i-UR urban function types
  - schemas/i-ur/urbanObject.xsd      # i-UR urban object types
  - schemas/fgd/FGD_GMLSchema.xsd     # Fundamental Geospatial Data
  - schemas/jmp/jmp20.xsd             # Japan Profile for Geographic Information Standards (JPGIS) Metadata

namespace_mappings:
  - prefix: "urf"
    uri: "https://www.geospatial.jp/iur/urf/3.2"
  - prefix: "uro"
    uri: "https://www.geospatial.jp/iur/uro/3.2"
  - prefix: "fgd"
    uri: "http://fgd.gsi.go.jp/spec/2008/FGD_GMLSchema"
  - prefix: "gml"
    uri: "http://www.opengis.net/gml/3.2"
  - prefix: "jmp"
    uri: "http://zgate.gsi.go.jp/ch/jmp/"
```

The key insight is that **schemas accumulate across entrypoint parses**. `urbanFunction.xsd` imports GML, which imports the ISO schemas; `urbanObject.xsd` also imports GML; `FGD_GMLSchema.xsd` imports GML again. GML is parsed once and reused, because parsed schemas are cached and shared, which avoids duplicate work and keeps every family reading the same definition of a shared type.

The resulting package is searchable from a single unified SPA documentation site:

| Namespace | Types | Description |
|-----------|-------|-------------|
| `urf` | 481 | Urban function types |
| `uro` | 621 | Urban object types |
| `fgd` | 100 | Fundamental geospatial data |
| `gml` | 866 | Geography Markup Language |
| `jmp` | 132 | Japan Profile for Geographic Information Standards (JPGIS) Metadata |
| **Total** | **3014** | Across all schema families |

## Schema location remapping

Real-world schemas have broken, outdated, or intentionally modified import paths. LXR packages handle this through **schema location remapping** — redirecting any schema location to a local file of your choosing.

### Why remapping is necessary

Consider this real example from the i-UR configuration:

```xml
<import namespace="http://www.opengis.net/gml/3.1.1"
        schemaLocation="http://schemas.opengis.net/gml/3.1.1/base/gml.xsd"/>
```

GML 3.1.1 has a critical issue: its schema locations reference deprecated W3C URLs that now return errors. W3C deprecated the `www.w3.org` namespace for XML Schema types, causing validation to fail. The solution is to **remap GML 3.1.1 URLs to GML 3.2.1 files**, which are known to work.

Remapping rules support **regular expressions** for flexible matching, so one rule can cover a whole family of imports:

```yaml
schema_location_mappings:
  # Map GML 3.1.1 HTTP URLs to GML 3.2.1 local files
  - from: '^http://schemas\.opengis\.net/gml/3\.1\.1/(?:base/)?(.+\.xsd)$'
    to: ../../spec/fixtures/codesynthesis-gml-3.2.1/gml/3.2.1/
    pattern: true

  # Map CityGML HTTP URLs to local files
  - from: '^http://schemas\.opengis\.net/citygml/2\.0/(.+\.xsd)$'
    to: schemas/citygml/2.0/
    pattern: true

  # Map ISO 19139 relative paths (gmd, gco, gss, gts, gmx, gsr)
  - from: '(?:\.\./)+((?:gmd|gco|gss|gts|gmx|gsr)/(.+\.xsd))$'
    to: schemas/codesynthesis-gml-3.2.1/iso/19139/20070417/
    pattern: true
```

The bundler (`rewrite_schema_locations`) then reads each XSD file, finds all `import` and `include` elements, and rewrites their `schemaLocation` attributes to point at the correct file within the package. The bundled package uses flattened basenames, so every `schemaLocation` value points at the correct local file.

## Building a package

An LXR package is created from a YAML configuration file that declares which schema files to start from (`files`), how to map remote import URLs to local files (`schema_location_mappings`), and the namespace prefix mappings (`namespace_mappings`).

For a basic case with two independent schemas:

```yaml
# config.yml
files:
  - schemas/person.xsd
  - schemas/company.xsd

namespace_mappings:
  - prefix: "p"
    uri: "http://example.com/person"
  - prefix: "c"
    uri: "http://example.com/company"
```

Build with the CLI:

```bash
lutaml-xsd build from-config config.yml --output package.lxr
```

This packages two schemas with no imports between them — good for learning the basics.

### A production configuration

A real schema ecosystem needs the remapping and metadata sections too:

```yaml
# config.yml
metadata:
  name: "i-UR Urban Function Schemas"
  version: "3.2.0"
  title: "i-UR Urban Function"

build:
  xsd_mode: include_all           # Bundle all schemas locally
  resolution_mode: resolved       # Pre-serialize for instant loading
  serialization_format: marshal   # Ruby-native format

files:
  - ../../spec/fixtures/i-ur/urbanFunction.xsd

schema_location_mappings:
  # Map GML 3.1.1 URLs to GML 3.2.1 local files
  - from: '^http://schemas\.opengis\.net/gml/3\.1\.1/(?:base/)?(.+\.xsd)$'
    to: ../../spec/fixtures/codesynthesis-gml-3.2.1/gml/3.2.1/
    pattern: true

  # Map CityGML HTTP URLs to local files
  - from: '^http://schemas\.opengis\.net/citygml/2\.0/(.+\.xsd)$'
    to: ../../spec/fixtures/citygml/2.0/
    pattern: true

  # Map ISO 19139 relative paths
  - from: '(?:\.\./)+((?:gmd|gco|gss|gts|gmx|gsr)/(.+\.xsd))$'
    to: ../../spec/fixtures/codesynthesis-gml-3.2.1/iso/19139/20070417/
    pattern: true

namespace_mappings:
  - prefix: "urf"
    uri: "https://www.geospatial.jp/iur/urf/3.2"
  - prefix: "uro"
    uri: "https://www.geospatial.jp/iur/uro/3.2"
  - prefix: "gml"
    uri: "http://www.opengis.net/gml/3.2"
```

Build and inspect:

```bash
lutaml-xsd build from-config config.yml --output urban_function.lxr
lutaml-xsd pkg stats urban_function.lxr
```

This produces a package with 50+ schemas, 200+ types, and 10+ namespaces — fully resolvable offline.

### Package contents

An LXR package is a ZIP archive:

```
package.lxr/
├── metadata.yaml           # Package metadata and configuration
├── schemas/               # Bundled XSD files
│   ├── person.xsd
│   └── company.xsd
└── schemas_data/          # Pre-serialized schemas (when resolved)
    ├── person.marshal
    └── company.marshal
```

## Configuration axes

LXR packages are configured along three independent axes.

### XSD bundling mode

`include_all` (recommended) bundles all referenced XSD files into the package with rewritten paths, creating fully self-contained packages that work offline at a larger file size. `allow_external` keeps the original URL references, so the package contains only metadata and indexes — smaller, but it requires network access for imports.

### Resolution mode

`resolved` (recommended) pre-serializes all parsed schema objects, so loading is instant with no XML parsing on load; the package is larger, and this suits production and repeated queries. `bare` includes only the XSD files, so schemas are parsed on first load; the package is smaller, which suits development or schemas that change frequently.

### Serialization format

| Format | Description |
|--------|-------------|
| `marshal` | Ruby's native binary format. Fastest serialization/deserialization. Ruby-only. |
| `json` | Cross-platform text format. Human-readable, slower. |
| `yaml` | Most human-readable. Best for debugging. |
| `parse` | No serialization. Always parses XSD. Smallest, slowest. |

Recommended for production: `include_all` + `resolved` + `marshal`.

## Package composition

A single LXR package is powerful, but composition takes it further: multiple packages can be merged into a unified repository with automatic conflict detection and resolution. This enables **separation of concerns** (maintain separate packages for different schema families), **reuse** (compose shared schema packages across multiple projects), **namespace remapping** (resolve conflicts when packages use overlapping URIs), and **priority-based resolution** (control which package wins in conflicts).

```yaml
# composition.yml
base_packages:
  - package: schemas/gml-3.2.1.lxr
    priority: 0
    conflict_resolution: keep

  - package: schemas/citygml-2.0.lxr
    priority: 10
    conflict_resolution: override
    namespace_remapping:
      - from_uri: "http://www.opengis.net/citygml/2.0"
        to_uri: "http://example.com/citygml/2.0/modified"

  - package: schemas/i-ur-3.2.lxr
    priority: 5
    conflict_resolution: keep
    exclude_schemas:
      - "urbanObject.xsd"  # Already in GML package
```

### Conflict resolution strategies

| Strategy | Behavior |
|----------|----------|
| `keep` | First package wins; duplicates allowed |
| `override` | Highest priority package wins |
| `error` | Raise error on conflict |

### Namespace remapping

When packages have overlapping URIs, use namespace remapping to disambiguate:

```yaml
namespace_remapping:
  - from_uri: "http://old.example.com/schema/v1"
    to_uri: "http://new.example.com/schema/v1"
```

## Querying a package

Once a package is loaded, you can query it from the CLI.

```bash
# Full type definition: base type, elements, attributes, restrictions
lutaml-xsd pkg type find gml:CodeType urban_function.lxr

# Find types matching "Geometry" across all bundled schemas
lutaml-xsd pkg search Geometry urban_function.lxr --limit 10

# Type counts by category, namespace counts, and more
lutaml-xsd pkg stats urban_function.lxr

# Package structure and metadata
lutaml-xsd pkg tree urban_function.lxr
lutaml-xsd pkg inspect urban_function.lxr
```

For any type you can navigate what elements and attributes it contains, what types it extends, and what types reference it (`used_by`). Deeper analysis is available too:

```bash
# Show type inheritance chain
lutaml-xsd pkg type hierarchy gml:AbstractFeatureType urban_function.lxr

# What types does BuildingType reference?
lutaml-xsd pkg type deps uro:BuildingType urban_function.lxr

# What types reference BuildingType?
lutaml-xsd pkg type used-by uro:BuildingType urban_function.lxr

# Which types are reachable from entry point elements?
lutaml-xsd pkg coverage urban_function.lxr --entry UrbanFunctionType
```

## Generating SPA documentation

The final piece of the LXR workflow is generating **interactive HTML documentation** from your package: a self-contained Vue.js 3 single-page application with a searchable type browser across all namespaces, type detail views with elements, attributes, and restrictions, a namespace navigation sidebar, a dark/light mode toggle, and custom branding from your configuration.

```bash
lutaml-xsd doc spa urban_function.lxr --mode vue_inlined --output docs.html
```

The `--mode vue_inlined` flag produces a **single, self-contained HTML file** with all CSS and JavaScript embedded. No build step, no server required. Open it in any browser.

### Two output modes

| Mode | Output | Server Required | Use Case |
|------|--------|-----------------|----------|
| `vue_inlined` | Single HTML file | No (works with `file://`) | Distribution, offline use |
| `vue_cdn` | HTML + separate JS/CSS | Yes (CORS requires HTTP) | Production web deployment |

`vue_inlined` is the default and recommended for most use cases.

### How the SPA is built

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SPA GENERATION FLOW                               │
├─────────────────────────────────────────────────────────────────────┤
│  urban_function.lxr (ZIP archive)                                    │
│       │                                                              │
│       ▼                                                              │
│  SchemaRepositoryPackage.load()                                      │
│       │                                                              │
│       ▼                                                              │
│  SchemaSerializer.serialize()                                        │
│       ├── build_metadata()      → title, description, appearance    │
│       ├── serialize_schemas()   → elements, types, attributes       │
│       ├── build_namespaces()    → prefix → URI mapping             │
│       ├── attach_used_by()      → reverse references               │
│       └── generate_diagrams()   → SVG type diagrams                │
│       │                                                              │
│       ▼                                                              │
│  { metadata, schemas[], namespaces[], index{} }  (JSON)             │
│       │                                                              │
│       ▼                                                              │
│  VueInlinedStrategy.generate()                                      │
│       ├── read app.iife.js        (pre-built Vue app)               │
│       ├── read style.css         (compiled styles)                  │
│       ├── inject schema JSON     → window.SCHEMA_DATA              │
│       └── build complete HTML     → docs.html                        │
└─────────────────────────────────────────────────────────────────────┘
```

### From the Ruby API

```ruby
require 'lutaml/xsd'

# Build the package
repository = Lutaml::Xsd::SchemaRepository.from_file('config.yml')
repository.parse.resolve

# Generate the SPA
generator = Lutaml::Xsd::Spa::Generator.new(
  repository.to_package,
  'urban_function_docs.html',
  mode: 'vue_inlined'
)
generator.generate
```

### What the generated SPA provides

The **home view** shows schema cards with package metadata, type statistics by category, a namespace listing with type counts, and a prominent quick search. The **type browser** is a filterable grid of all types with category tabs and a namespace filter. The **type detail view** has an overview tab for documentation, base type, and namespace information; a definition tab showing the XML-like structure; a source tab with the raw XSD; and a diagram tab with an SVG visualization. **Navigation** is a collapsible namespace tree sidebar, breadcrumbs, back/forward browser history, and the dark/light toggle in the header.

## Appearance configuration

The `appearance` section of your `config.yml` controls the SPA's visual presentation — logos, favicons, colors, typography, layout, border radius, shadows, and custom CSS.

```yaml
appearance:
  # ─── Logos ────────────────────────────────────────────────────────────
  logos:
    square:
      light:
        path: "images/logo-plateau_logo-square.svg"
        url: "https://example.com/logo.svg"    # OR use URL instead
      dark:
        path: "images/logo-plateau_logo-square-dark.svg"
    long:
      light:
        path: "images/logo-plateau_logo-long.svg"
      dark:
        path: "images/logo-plateau_logo-long-dark.svg"
    lutaml_logo:
      light:
        url: "https://raw.githubusercontent.com/lutaml/branding/main/svg/lutaml-logo_logo-full-light.svg"
      dark:
        url: "https://raw.githubusercontent.com/lutaml/branding/main/svg/lutaml-logo_logo-full-dark.svg"

  # ─── Favicon ──────────────────────────────────────────────────────────
  favicon:
    - type: "image/png"
      sizes: "96x96"
      path: "images/favicon/favicon-96x96.png"
    - type: "image/svg+xml"
      path: "images/favicon/favicon.svg"
    - type: "image/x-icon"
      path: "images/favicon/favicon.ico"
    - type: "image/png"
      sizes: "180x180"
      path: "images/favicon/apple-touch-icon.png"
    - type: "application/manifest+json"
      path: "images/favicon/site.webmanifest"

  # ─── Colors ────────────────────────────────────────────────────────────
  colors:
    primary: "#5b9cd4"           # Main brand color
    primary_light: "#7eb3de"    # Hover states
    primary_dark: "#3d82bf"     # Active states
    accent: "#dbab3e"           # Secondary accent
    background_primary: "#ffffff"
    background_secondary: "#f8fafc"

  # ─── Typography ────────────────────────────────────────────────────────
  typography:
    font_family: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    mono_font_family: "'SF Mono', 'Monaco', 'Inconsolata', 'Fira Code', monospace"

  # ─── Layout ────────────────────────────────────────────────────────────
  layout:
    header_height: "64px"
    sidebar_width: "280px"
    content_padding: "24px"

  # ─── Border Radius ─────────────────────────────────────────────────────
  border_radius:
    default: "0.25rem"
    lg: "0.5rem"
    xl: "0.75rem"
    full: "9999px"

  # ─── Shadows ───────────────────────────────────────────────────────────
  shadows:
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)"
    default: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)"
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"

  # ─── Custom CSS ───────────────────────────────────────────────────────
  custom_css: |
    /* Inject additional styles */
    .header-title { font-family: 'Noto Sans JP', sans-serif; }
```

A complete color palette override is also supported:

```yaml
colors:
  primary: "#5b9cd4"
  primary_light: "#7eb3de"
  primary_dark: "#3d82bf"
  secondary: "#64748b"
  secondary_light: "#94a3b8"
  secondary_dark: "#475569"
  accent: "#dbab3e"
  background_primary: "#ffffff"
  background_secondary: "#f8fafc"
  text_primary: "#0f172a"
  text_secondary: "#475569"
  border: "#e2e8f0"
  code_background: "#f1f5f9"
  link: "#3b82f6"
  link_hover: "#2563eb"
```

## Deployment

### Local file, no server

With `vue_inlined` mode, the output is a single HTML file that works via `file://`. Open it directly in a browser, or serve it locally:

```bash
open urban_function_docs.html

# Or serve locally
python3 -m http.server 8000
# Then visit http://localhost:8000/urban_function_docs.html
```

### GitHub Pages

The [PLATEAU i-UR Schema Browser](https://metanorma.github.io/plateau-iur-schema-browser/) is deployed on GitHub Pages. The project structure keeps the configuration, local schemas, and images alongside the workflow, with the generated HTML gitignored:

```
plateau-iur-schema-browser/
├── config.yml              # Package + appearance configuration
├── schemas/                # Local schema files
│   ├── i-ur/
│   └── codesynthesis-gml-3.2.1/
├── images/                 # Logos and favicons
│   ├── logo-plateau_logo-long.svg
│   └── favicon/
├── .github/
│   └── workflows/
│       └── deploy.yml      # CI/CD pipeline
└── urban_function_docs.html  # Generated (in .gitignore)
```

```yaml
# .github/workflows/deploy.yml
name: Build and Deploy Schema Browser

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    if: ${{ github.ref == 'refs/heads/main' }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Clone lutaml-xsd
        uses: actions/checkout@v6
        with:
          repository: lutaml/lutaml-xsd
          ref: main
          path: lutaml-xsd

      - name: Setup Ruby
        uses: ruby/setup-ruby@v1
        with:
          ruby-version: '4.0'
          bundler-cache: true

      - name: Build frontend SPA assets
        run: |
          cd lutaml-xsd/frontend
          npm install
          npm run build

      - name: Build LXR package
        run: bundle exec lutaml-xsd build from-config config.yml --output urban_function.lxr

      - name: Generate SPA documentation
        run: bundle exec lutaml-xsd doc spa urban_function.lxr --mode vue_inlined --output urban_function_docs.html

      - name: Prepare artifact
        run: |
          mkdir -p _site
          cp urban_function_docs.html _site/index.html
          cp -r images _site/

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: _site

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

The pipeline order matters: the frontend assets must be built first, because they are what the generator inlines. Checkout, clone `lutaml-xsd`, build `frontend/dist/app.iife.js` and `style.css`, build the LXR package, generate the SPA, copy the HTML and images into `_site`, upload the artifact, then deploy.

## Summary

LXR packages solve the real problems of working with XSD schema ecosystems: **full type resolution** across namespaces and imports, **offline reliability** with every schema bundled locally, **instant loading** through pre-serialized schemas, **portable distribution** as a single `.lxr` file, **interactive documentation** generated and branded from the package, and **composition** so you can build packages per schema family and compose them as needed.

The advanced capabilities carry that into real-world schema work: entrypoints drive full graph traversal, schema location remapping redirects broken or outdated import paths to working files, package composition merges packages with conflict resolution and namespace remapping, and deep querying covers type hierarchy, dependency analysis, and coverage analysis.

## Links

- [lutaml-xsd on GitHub](https://github.com/lutaml/lutaml-xsd)
- [LXR Packages Guide](https://github.com/lutaml/lutaml-xsd/blob/main/docs/LXR_PACKAGES.adoc)
- [LXR Package Internals](https://github.com/lutaml/lutaml-xsd/blob/main/docs/ARCHITECTURE.adoc)
- [Package Configuration](https://github.com/lutaml/lutaml-xsd/blob/main/docs/PACKAGE_CONFIGURATION.adoc)
- [Package Composition](https://github.com/lutaml/lutaml-xsd/blob/main/docs/PACKAGE_COMPOSITION.adoc)
- [SPA Generation Guide](https://github.com/lutaml/lutaml-xsd/blob/main/docs/SPA_GUIDE.adoc)
- [SPA Configuration](https://github.com/lutaml/lutaml-xsd/blob/main/docs/SPA_CONFIGURATION.adoc)
- [PLATEAU Schema Browser](https://metanorma.github.io/plateau-iur-schema-browser/)
- [LutaML Project](https://www.lutaml.org/)
