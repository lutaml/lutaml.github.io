// Single source of truth for the LutaML software ecosystem.
// Consumed by the home page (Premier Projects, Extended Models) and by the
// "Software" navigation dropdown, exactly as the pre-Astro VitePress site did.

export interface Project {
  name: string;
  version: string;
  description: string;
  github: string;
  docs?: string;
  featured: boolean;
  category: string;
}

export const projects: Project[] = [
  // Premier Projects
  {
    name: 'lutaml',
    version: 'v0.12.37',
    description: 'Declarative data modeling with serialization to XML, JSON, YAML, TOML, and Hash, executable lens laws, path-addressed views and patches, incremental projection, and native Rust lanes. Formerly published as lutaml-model.',
    github: 'https://github.com/lutaml/lutaml',
    docs: 'https://www.lutaml.org/guide/',
    featured: true,
    category: 'Core',
  },
  {
    name: 'lutaml-rs',
    version: 'v0.1.5',
    description: 'Rust engine for LutaML: plan executor, parsanol grammar pipeline and lenses, native LML document pipeline, portable declarations, and Ruby, Python, and WASM bindings.',
    github: 'https://github.com/lutaml/lutaml-rs',
    featured: true,
    category: 'Core',
  },
  {
    name: 'lutaml-hal',
    version: 'v0.1.10',
    description: 'HAL (Hypertext Application Language) API client framework for building RESTful API clients with automatic link traversal.',
    github: 'https://github.com/lutaml/lutaml-hal',
    docs: 'https://github.com/lutaml/lutaml-hal#readme',
    featured: true,
    category: 'Core',
  },
  {
    name: 'canon',
    version: 'v0.3.137',
    description: 'Semantic comparison for serialization formats with W3C XML C14N canonicalization. Compare XML, HTML, JSON, and YAML semantically.',
    github: 'https://github.com/lutaml/canon',
    docs: 'https://lutaml.github.io/canon/',
    featured: true,
    category: 'Core',
  },
  {
    name: 'canon-rs',
    version: 'v0.1.2',
    description: 'Rust port of the canon contract: canonical forms, SHA-256 digests, and canonical-equivalence comparison with structured differences for XML, JSON (RFC 8785 JCS), and YAML. The equivalence oracle for lutaml-rs.',
    github: 'https://github.com/lutaml/canon/tree/main/canon-rs',
    docs: 'https://crates.io/crates/canon-rs',
    featured: true,
    category: 'Core',
  },
  {
    name: 'moxml',
    version: 'v0.6.64',
    description: 'Cross-language XML processing model with runtimes for Ruby, Rust, Python, TypeScript, and C, a shared conformance suite, and canonical XML and digest faces. Independent project at moxml.org.',
    github: 'https://github.com/moxml',
    docs: 'https://www.moxml.org',
    featured: true,
    category: 'Core',
  },
  {
    name: 'expressir',
    version: 'v2.2.0',
    description: 'EXPRESS language parser and tools for ISO 10303 STEP data modeling. Parse, analyze, and transform EXPRESS schemas.',
    github: 'https://github.com/lutaml/expressir',
    docs: 'https://github.com/lutaml/expressir#readme',
    featured: true,
    category: 'Core',
  },
  {
    name: 'unibuf',
    version: '',
    description: "Universal Buffer Format Parser for Protocol Buffers, FlatBuffers, and Cap'n Proto with text/binary format support.",
    github: 'https://github.com/lutaml/unibuf',
    featured: true,
    category: 'Core',
  },
  {
    name: 'xmi',
    version: '',
    description: 'Ruby object mapper for XMI (XML Metadata Interchange) files with dynamic class generation.',
    github: 'https://github.com/lutaml/xmi',
    featured: true,
    category: 'Core',
  },

  // Extended Projects
  {
    name: 'rng',
    version: '',
    description: 'Ruby tools for RELAX NG schemas supporting both XML (.rng) and compact (.rnc) syntax.',
    github: 'https://github.com/lutaml/rng',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'lutaml-path',
    version: '',
    description: 'Path expression language for navigating and querying LutaML models, now shipped as Lutaml::Path inside the lutaml gem.',
    github: 'https://github.com/lutaml/lutaml-path',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'lutaml-store',
    version: '',
    description: 'Storage and persistence layer for LutaML models, shipped inside the lutaml gem (Lutaml::Store).',
    github: 'https://github.com/lutaml/lutaml-store',
    docs: 'https://lutaml.github.io/lutaml-store/',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'lutaml-py',
    version: 'v0.1.3',
    description: 'Python bindings for the lutaml-rs engine: portable bundle/record validation, LML compile/load, model generation, and the live instance graph.',
    github: 'https://github.com/lutaml/lutaml-py',
    docs: 'https://github.com/lutaml/lutaml-py#readme',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'lutaml-ts',
    version: 'v0.1.1',
    description: 'TypeScript/Node runtime for LML version-1 bundles and version-2 model documents.',
    github: 'https://github.com/lutaml/lutaml-ts',
    docs: 'https://github.com/lutaml/lutaml-ts#readme',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'ali',
    version: '',
    description: 'NISO Access and License Indicators (ALI) Schemas implementation (NISO RP-22-2021).',
    github: 'https://github.com/lutaml/ali',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'genericode',
    version: '',
    description: 'OASIS Genericode 1.0 implementation for code lists in XML (.gc) and JSON (.gcj) formats.',
    github: 'https://github.com/lutaml/genericode',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'messagepack',
    version: '',
    description: 'Pure Ruby MessagePack binary serialization format implementation.',
    github: 'https://github.com/lutaml/messagepack',
    docs: 'https://lutaml.github.io/messagepack/',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'oasis-etm',
    version: '',
    description: 'OASIS Exchange Table Model TR 9503:1995 implementation for DocBook and NISO JATS.',
    github: 'https://github.com/lutaml/oasis-etm',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'reqif',
    version: '',
    description: 'ReqIF (Requirements Interchange Format) v1.2 parser and generator.',
    github: 'https://github.com/lutaml/reqif',
    featured: false,
    category: 'Extended',
  },
  {
    name: 'versionian',
    version: '',
    description: 'Declarative versioning schemes library supporting semantic, calendar, and custom version formats.',
    github: 'https://github.com/lutaml/versionian',
    docs: 'https://lutaml.github.io/versionian/',
    featured: false,
    category: 'Extended',
  },
];

export const premierProjects = projects.filter((p) => p.featured);
export const extendedProjects = projects.filter(
  (p) => !p.featured && p.category === 'Extended',
);

// Generate nav items for the Software dropdown from all projects
// (sorted alphabetically), mirroring the old VitePress config.
export const softwareNavItems = [...projects]
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((p) => ({
    text: p.name,
    link: p.docs || p.github,
  }));

export interface Feature {
  icon: string;
  title: string;
  description: string;
}

// Home page "Features" section, ported from the old HomePage.vue component.
export const features: Feature[] = [
  {
    icon: '🌐',
    title: 'Universal Modeling',
    description: 'Define models once, serialize to XML, JSON, YAML, TOML, and Hash.',
  },
  {
    icon: '⚖️',
    title: 'Laws-Verified Lenses',
    description: 'Executable GetPut, PutGet, PutPut, edit-aware put, and complement-stability laws run in CI across XML and key-value lanes.',
  },
  {
    icon: '🧭',
    title: 'Path-Addressed Editing',
    description: 'Compiled path views, updates, and stable diff-to-patch composition address models and instances directly.',
  },
  {
    icon: '⚡',
    title: 'Incremental Projection',
    description: 'Dirty-set tracking and delta put re-emit only mutated subtrees, with byte parity to full emission.',
  },
  {
    icon: '🦀',
    title: 'Cross-Language Rust Engine',
    description: 'lutaml-rs executes compiled plans, parsanol grammars, and native LML documents across Ruby, Python, Rust, and WASM.',
  },
  {
    icon: '📐',
    title: 'Normative LML',
    description: 'Generate Ruby model source, XSD imports, and version-stamped plan IR from LML with loud stale-IR refusal.',
  },
];
