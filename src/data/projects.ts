// Single source of truth for the LutaML software ecosystem.
// Consumed by the home page and the "Software" navigation dropdown.
//
// Versions are not typed here: they come from src/data/releases.json, which is
// generated from live package registries by scripts/generate-site-data.mjs
// (`npm run data:refresh`). Each entry carries the registry proof URL too.

import releases from "./releases.json";

interface ReleasePackage {
  key: string;
  label: string;
  ecosystem: string;
  package: string;
  version: string;
  repo: string;
  url: string;
  registryUrl: string;
  stale?: boolean;
}

const releasePackages: Record<string, ReleasePackage> = releases.packages;

export interface Project {
  name: string;
  version: string;
  releaseUrl?: string;
  description: string;
  github: string;
  docs?: string;
  featured: boolean;
  category: string;
  group?: "runtime" | "engine" | "model" | "standard" | "extended";
}

const release = (key: string) => releasePackages[key];

const project = (
  base: Omit<Project, "version" | "releaseUrl"> & { releaseKey?: string },
): Project => {
  const pkg = base.releaseKey ? release(base.releaseKey) : undefined;
  const { releaseKey: _releaseKey, ...rest } = base;
  return {
    ...rest,
    version: pkg?.version ? `v${pkg.version}` : "",
    releaseUrl: pkg?.url,
  };
};

export const projects: Project[] = [
  // Premier projects
  project({
    name: "lutaml",
    releaseKey: "lutaml",
    description:
      "Lossless executable information model for Ruby: declarative models, XML/JSON/YAML/TOML/Hash serialization, complement preservation, executable lens laws, path editing, incremental projection, schema generation and a bundled Rust native lane. Formerly published as lutaml-model.",
    github: "https://github.com/lutaml/lutaml",
    docs: "https://www.lutaml.org/guide/",
    featured: true,
    category: "Core",
    group: "runtime",
  }),
  project({
    name: "lutaml-rs",
    releaseKey: "lutaml-rs",
    description:
      "Rust engine for LutaML: plan executor, parsanol grammar pipeline and lenses, native LML document pipeline, live instance graph, portable declarations, and Ruby, Python and WASM bindings.",
    github: "https://github.com/lutaml/lutaml-rs",
    featured: true,
    category: "Core",
    group: "runtime",
  }),
  project({
    name: "lutaml-py",
    releaseKey: "lutaml-py",
    description:
      "Python runtime for LutaML: bindings over the lutaml-rs engine for portable bundle and record validation, LML compile/load, model generation, the live instance graph and optional canonical equivalence.",
    github: "https://github.com/lutaml/lutaml-py",
    docs: "https://github.com/lutaml/lutaml-py#readme",
    featured: true,
    category: "Core",
    group: "runtime",
  }),
  project({
    name: "lutaml-ts",
    releaseKey: "lutaml-ts",
    description:
      "TypeScript/Node runtime for LML documents and bundles: strict validation, canonical SHA-256 identity, typed model and JSON/YAML/XML codec generation, checksummed artifacts and the lutaml CLI.",
    github: "https://github.com/lutaml/lutaml-ts",
    docs: "https://github.com/lutaml/lutaml-ts#readme",
    featured: true,
    category: "Core",
    group: "runtime",
  }),
  project({
    name: "moxml",
    releaseKey: "moxml",
    description:
      "Cross-language XML processing model with runtimes for Ruby, Rust, Python, TypeScript and C, a shared conformance corpus, and canonical XML and digest faces. An independent project at moxml.org.",
    github: "https://github.com/moxml/moxml-ruby",
    docs: "https://www.moxml.org/",
    featured: true,
    category: "Core",
    group: "model",
  }),
  project({
    name: "moxml-rs",
    releaseKey: "moxml-rs",
    description:
      "Rust implementation of the moxml XML processing model and harmonization layer over the leptris engine, exposing canonical XML and digest faces.",
    github: "https://github.com/moxml/moxml-rs",
    featured: false,
    category: "Core",
    group: "model",
  }),
  project({
    name: "moxml-py",
    releaseKey: "moxml-py",
    description:
      "Python runtime of the moxml XML processing model, built over moxml-rs with PyO3.",
    github: "https://github.com/moxml/moxml-py",
    featured: false,
    category: "Core",
    group: "model",
  }),
  project({
    name: "moxml-ts",
    releaseKey: "moxml-ts",
    description:
      "TypeScript runtime of the moxml XML processing model, compiled to WebAssembly over the leptris-ts engine.",
    github: "https://github.com/moxml/moxml-ts",
    featured: false,
    category: "Core",
    group: "model",
  }),
  project({
    name: "canon",
    releaseKey: "canon",
    description:
      "Canonical forms, SHA-256 digests and semantic comparison for XML (C14N 1.1), JSON (RFC 8785 JCS) and YAML. The equivalence oracle for the lens laws and round-trip checks.",
    github: "https://github.com/moxml/canon",
    docs: "https://github.com/moxml/canon",
    featured: true,
    category: "Core",
    group: "engine",
  }),
  project({
    name: "canon-rs",
    releaseKey: "canon-rs",
    description:
      "Rust runtime of the canon contract: canonical forms, digests and structured canonical-equivalence comparison for XML, JSON and YAML. The Rust-native equivalence oracle for lutaml-rs.",
    github: "https://github.com/moxml/canon-rs",
    docs: "https://crates.io/crates/canon-rs",
    featured: true,
    category: "Core",
    group: "engine",
  }),
  project({
    name: "leptris",
    releaseKey: "leptris",
    description:
      "Pure-C99 XML 1.0 parser with full XPath 1.0 and SAX support. The XML engine behind moxml and LutaML's XML plan fast path, with bindings for Ruby, Rust, Python, TypeScript and WebAssembly.",
    github: "https://github.com/leptris/leptris-rs",
    featured: true,
    category: "Core",
    group: "engine",
  }),
  project({
    name: "yeptris",
    releaseKey: "yeptris",
    description:
      "Pure-C YAML 1.2 and JSON engine with a fused native JSON materializer. A bundle-level upgrade for LutaML's YAML and JSON adapters with automatic fallback to Psych and the json gem.",
    github: "https://github.com/leptris/yeptris-rs",
    featured: true,
    category: "Core",
    group: "engine",
  }),
  project({
    name: "metaschema",
    releaseKey: "metaschema",
    description:
      "Parser and generator for NIST Metaschema XML definitions: round-trip Metaschema documents, validate against the Metaschema schema, and generate XSD, JSON Schema and Ruby model classes.",
    github: "https://github.com/lutaml/metaschema",
    featured: true,
    category: "Core",
    group: "standard",
  }),
  project({
    name: "lutaml-hal",
    releaseKey: "lutaml-hal",
    description:
      "HAL (Hypertext Application Language) API client framework for building RESTful API clients with automatic link traversal.",
    github: "https://github.com/lutaml/lutaml-hal",
    docs: "https://github.com/lutaml/lutaml-hal#readme",
    featured: false,
    category: "Extended",
    group: "extended",
  }),
  project({
    name: "expressir",
    releaseKey: "expressir",
    description:
      "EXPRESS language parser and tools for ISO 10303 STEP data modelling. Parse, preserve remarks in place, pretty-print and transform EXPRESS schemas with a Parsanol-generated Rust parser.",
    github: "https://github.com/expressir/expressir",
    docs: "https://github.com/expressir/expressir#readme",
    featured: false,
    category: "Extended",
    group: "extended",
  }),
  {
    name: "unibuf",
    version: "",
    description:
      "Universal buffer format parser for Protocol Buffers, FlatBuffers and Cap'n Proto with text and binary format support.",
    github: "https://github.com/lutaml/unibuf",
    featured: false,
    category: "Extended",
    group: "extended",
  },
  {
    name: "xmi",
    version: "",
    description:
      "Ruby object mapper for XMI (XML Metadata Interchange) files with dynamic class generation.",
    github: "https://github.com/lutaml/xmi",
    featured: false,
    category: "Extended",
    group: "extended",
  },

  // Extended projects
  {
    name: "rng",
    version: "",
    description:
      "Ruby tools for RELAX NG schemas supporting both XML (.rng) and compact (.rnc) syntax.",
    github: "https://github.com/lutaml/rng",
    featured: false,
    category: "Extended",
  },
  {
    name: "lutaml-path",
    version: "",
    description:
      "Path expression language for navigating and querying LutaML models, now shipped as Lutaml::Path inside the lutaml gem.",
    github: "https://github.com/lutaml/lutaml-path",
    featured: false,
    category: "Extended",
  },
  {
    name: "lutaml-store",
    version: "",
    description:
      "Storage and persistence layer for LutaML models, shipped inside the lutaml gem (Lutaml::Store).",
    github: "https://github.com/lutaml/lutaml",
    docs: "https://lutaml.github.io/lutaml-store/",
    featured: false,
    category: "Extended",
  },
  {
    name: "ali",
    version: "",
    description:
      "NISO Access and License Indicators (ALI) schemas implementation (NISO RP-22-2021).",
    github: "https://github.com/lutaml/ali",
    featured: false,
    category: "Extended",
  },
  {
    name: "genericode",
    version: "",
    description:
      "OASIS Genericode 1.0 implementation for code lists in XML (.gc) and JSON (.gcj) formats.",
    github: "https://github.com/lutaml/genericode",
    featured: false,
    category: "Extended",
  },
  {
    name: "messagepack",
    version: "",
    description:
      "Pure Ruby MessagePack binary serialization format implementation.",
    github: "https://github.com/lutaml/messagepack",
    docs: "https://lutaml.github.io/messagepack/",
    featured: false,
    category: "Extended",
  },
  {
    name: "oasis-etm",
    version: "",
    description:
      "OASIS Exchange Table Model TR 9503:1995 implementation for DocBook and NISO JATS.",
    github: "https://github.com/lutaml/oasis-etm",
    featured: false,
    category: "Extended",
  },
  {
    name: "reqif",
    version: "",
    description:
      "ReqIF (Requirements Interchange Format) v1.2 parser and generator.",
    github: "https://github.com/lutaml/reqif",
    featured: false,
    category: "Extended",
  },
  {
    name: "versionian",
    version: "",
    description:
      "Declarative versioning schemes library supporting semantic, calendar, and custom version formats.",
    github: "https://github.com/lutaml/versionian",
    docs: "https://lutaml.github.io/versionian/",
    featured: false,
    category: "Extended",
  },
];

export const premierProjects = projects.filter((p) => p.featured);
export const stackProjects = projects.filter(
  (p) => p.featured && ["runtime", "engine", "model", "standard"].includes(p.group ?? ""),
);
export const runtimeProjects = projects.filter((p) => p.group === "runtime");
export const engineProjects = projects.filter((p) => p.group === "engine");
export const modelProjects = projects.filter((p) => p.group === "model");
export const extendedProjects = projects.filter(
  (p) => !p.featured && p.category === "Extended",
);

// Generate nav items for the Software dropdown from all projects
// (sorted alphabetically).
export const softwareNavItems = [...projects]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((p) => ({
    text: p.name,
    link: p.docs || p.github,
  }));
