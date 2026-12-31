import type { LandingPage } from "./landing";
import { bookLml, bookRuby, conformanceCommands, deltaPutSnippet } from "./snippets";

const LINKS = {
  quickstart: "/guide/ruby-quick-start",
  tutorial: "/guide/simple-tutorial",
  conformance: "/conformance",
  playground: "/playground",
  migrate: "/migrate",
  compare: "/compare",
  report: "/blog/2026-12-31-state-of-lutaml-2027",
  complement:
    "https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc",
  schemaImport:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-import.adoc",
  schemaGeneration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-generation.adoc",
  path: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/lutaml-path.adoc",
  incremental:
    "https://github.com/lutaml/lutaml/blob/main/docs/incremental-projection.adoc",
  validation:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/document-validation.adoc",
  runtimeMatrix:
    "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc",
  lmlContract:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc",
  lmlConformance:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-conformance.adoc",
  lensLaws:
    "https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml",
  testSuite: "https://github.com/lutaml/lutaml-testsuite",
  tsRuntimeSurface:
    "https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md",
  registry: "https://github.com/lutaml/lutaml-rs/blob/main/docs/registry.adoc",
  bounds:
    "https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs",
  oscal: "https://github.com/lutaml/oscal",
  sts: "https://github.com/metanorma/sts-ruby",
  specs: "https://www.lutaml.org/docs/",
  specsRepo: "https://github.com/lutaml/docs",
  modelRegister:
    "https://github.com/lutaml/docs/blob/main/sources/model-register.adoc",
  modelEvolution:
    "https://github.com/lutaml/docs/blob/main/sources/model-evolution.adoc",
  lmlDeclarations:
    "https://github.com/lutaml/docs/blob/main/sources/lml-declarations.adoc",
};

export const roles: LandingPage[] = [
  {
    slug: "developers",
    path: "/for/developers",
    navTitle: "Developers",
    metaTitle: "LutaML for developers",
    metaDescription:
      "Define one model, serialize XML, JSON, YAML, TOML and Hash, preserve unmodelled XML residue, and run the same contract in Ruby, Rust, Python and TypeScript.",
    eyebrow: "For · Developers",
    title: "One model declaration, every serialization, fewer bespoke parsers.",
    subtitle:
      "Stop maintaining a class per format and a serializer per class. LutaML gives you a declarative model with XML and key-value mappings, lossless round trips and a native Rust engine you can call from Ruby, Rust, Python and TypeScript.",
    actions: [
      { label: "Ruby quick start", href: LINKS.quickstart },
      { label: "LML tutorial", href: LINKS.tutorial },
      { label: "Try the playground", href: LINKS.playground },
    ],
    highlights: [
      "Ruby, Rust, Python, TypeScript",
      "XML, JSON, YAML, TOML and Hash",
      "Lens laws in CI",
      "Incremental projection",
      "Path-addressed editing",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "Every format grows its own model and its own bugs.",
        paragraphs: [
          "A service that reads XML and serves JSON usually keeps two representations and two serializers. The copies drift, XML comments and namespace prefixes disappear on the way through, and a decimal value changes shape when it crosses a JSON boundary.",
          "The work is repetitive and hard to test: each serializer needs its own edge-case suite, and the same document shape is asserted again in every language the team uses.",
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "Declare once and let the framework own the round trip.",
        bullets: [
          "Declare attributes once in Ruby DSL or in LML, then declare XML and key-value mappings on the same class.",
          "Parse and emit XML, JSON, YAML, TOML and Hash from that one declaration; use the bundled Rust native key-value lane when available and fall back to pure Ruby without changing code.",
          "Let the Complement preserve comments, processing instructions, unknown children and prefix spellings through edits instead of writing custom merge code.",
          "Address nested values with Lutaml::Path and re-emit only changed subtrees with delta put.",
          "Use the same model contract from Rust, Python and TypeScript through LML and portable bundles, verified by the shared conformance suite.",
        ],
        links: [
          { label: "Current features guide", href: "/guide/features" },
          { label: "Complement", href: LINKS.complement },
          { label: "Path guide", href: LINKS.path },
          { label: "Incremental projection", href: LINKS.incremental },
          { label: "Native engines", href: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc" },
        ],
      },
      {
        id: "code",
        eyebrow: "Code",
        title: "The same model in LML and Ruby.",
        tabbedCode: true,
        code: [
          { label: "LML", language: "lml", code: bookLml },
          { label: "Ruby", language: "ruby", code: bookRuby },
          { label: "Incremental update", language: "ruby", code: deltaPutSnippet },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Run the checks yourself.",
        code: [{ label: "Reproduce the conformance checks", language: "sh", code: conformanceCommands }],
        links: [
          { label: "Lens laws workflow", href: LINKS.lensLaws },
          { label: "lutaml-testsuite", href: LINKS.testSuite },
          { label: "Runtime matrix", href: LINKS.runtimeMatrix },
          { label: "Conformance dashboard", href: LINKS.conformance },
        ],
      },
      {
        id: "migrate",
        eyebrow: "Migration",
        title: "Bring the schema or the class you already have.",
        paragraphs: [
          "Import an XSD, RELAX NG, JSON Schema or YAML Schema into model classes, or follow the Shale and legacy lutaml-model migration guides. Each path gives tested commands and the exact before/after mapping.",
        ],
        links: [
          { label: "Migration hub", href: LINKS.migrate },
          { label: "Schema import guide", href: LINKS.schemaImport },
        ],
      },
      {
        id: "limits",
        eyebrow: "Boundaries",
        title: "Known gaps are named, not hidden.",
        bullets: [
          "Cross-runtime parity is tracked per feature in the lutaml-rs parity inventory; the conformance page shows the generated counts as of the last refresh.",
          "Incremental projection covers the compiled key-value lanes; other lanes raise a named DeltaUnsupportedError.",
          "The TypeScript runtime validates documents and bundles and generates models and codecs, but does not compile LML text or provide TOML/INI codecs; see its runtime surface document.",
        ],
        links: [
          { label: "Parity inventory", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml" },
          { label: "TypeScript runtime surface", href: LINKS.tsRuntimeSurface },
        ],
      },
    ],
    related: [
      { label: "Lossless XML", href: "/use-cases/lossless-xml" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
      { label: "Why LutaML", href: "/why-lutaml" },
    ],
    cta: {
      title: "Install the gem and run the tutorial.",
      body: "The Ruby quick start defines a model, serializes it and parses it back in a few minutes. The LML tutorial covers the modelling language if you want one declaration across runtimes.",
      actions: [
        { label: "Ruby quick start", href: LINKS.quickstart },
        { label: "Open the playground", href: LINKS.playground },
      ],
    },
  },
  {
    slug: "standards-editors",
    path: "/for/standards-editors",
    navTitle: "Standards editors",
    metaTitle: "LutaML for standards editors",
    metaDescription:
      "Model standards documents losslessly, round-trip NISO STS and ISO STS, OSCAL and STEP, and verify equivalence with canonical comparison.",
    eyebrow: "For · Standards editors",
    title: "Keep the editorial markup your standard depends on.",
    subtitle:
      "A standards document is an edited artifact, not just a validated instance. LutaML models the document losslessly, preserves annotations and unknown markup, and proves round trips with canonical equivalence instead of field spot-checks.",
    actions: [
      { label: "Standards and documents", href: "/use-cases/standards-and-documents" },
      { label: "Read the standards case studies", href: "/blog/2026-12-31-case-study-niso-sts-round-trip" },
      { label: "See the conformance proof", href: LINKS.conformance },
    ],
    highlights: [
      "NISO STS and ISO STS round trips",
      "OSCAL 1.2.1 model set",
      "ISO 10303 EXPRESS tooling",
      "Editorial residue preserved",
      "Canonical equivalence checks",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "A round trip that looks clean can still move the markup.",
        paragraphs: [
          "Standards XML is dense with mixed content, MathML, terminology, cross references, editorial comments and namespaced extensions. Two defects illustrate the risk: a CDATA section holding TeX math came back as an empty array, and a namespaced child rule never bound because the mapping spelled the prefix and the matcher keyed on the expanded name, so the round trip moved the element and emitted it double-prefixed.",
          "Neither defect crashed. Both produced well-formed output, and only a comparison against the original document exposed them.",
        ],
        links: [
          {
            label: "CDATA is text: the NISO/ISO STS round trip",
            href: "/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip",
          },
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "The document you emit is equivalent to the document you read.",
        bullets: [
          "Model NISO STS and ISO STS with sts-ruby and verify published reference documents with Canon-equivalence.",
          "Generate OSCAL 1.2.1 classes from the official NIST Metaschema definitions and round-trip catalogs across XML, JSON and YAML.",
          "Preserve comments, processing instructions, namespace uses and unknown extension elements through edits with the Complement.",
          "Keep EXPRESS schemas for ISO 10303 with Expressir, including remark preservation and a native Rust parser generated from the same grammar.",
          "Check every round trip with the same canonical-equivalence oracle in Ruby and Rust.",
        ],
        links: [
          { label: "sts-ruby: NISO STS and ISO STS models", href: LINKS.sts },
          { label: "lutaml/oscal: OSCAL 1.2.1 model set", href: LINKS.oscal },
          { label: "Expressir: EXPRESS parser", href: "https://github.com/expressir/expressir" },
          { label: "Complement", href: LINKS.complement },
        ],
      },
      {
        id: "workflow",
        eyebrow: "Workflow",
        title: "From schema to verified round trip.",
        steps: [
          {
            title: "Import or declare the document model.",
            body: "Import XSD, RELAX NG, Metaschema or JSON Schema, or use an existing model set such as sts-ruby or the OSCAL classes. Declare mappings once for XML and key-value formats.",
            links: [{ label: "Schema import guide", href: LINKS.schemaImport }],
          },
          {
            title: "Parse a real document and edit it.",
            body: "Parse with from_xml_with_complement, edit the modelled attributes, and emit again. Unmodelled residue is merged back automatically.",
            links: [{ label: "Complement documentation", href: LINKS.complement }],
          },
          {
            title: "Compare with Canon.",
            body: "Compare the original and emitted documents with Canon canonical equivalence and structured diffs. An inserted element, a reordered child or a double prefix changes the canonical form and fails the check.",
            links: [
              { label: "Canon", href: "https://github.com/moxml/canon" },
              { label: "Canonicalization: W3C XML C14N 1.1", href: "https://www.w3.org/TR/xml-c14n11/" },
            ],
          },
          {
            title: "Publish across formats.",
            body: "Emit JSON, YAML or TOML from the same model for downstream delivery and index the specification with Relaton and pubid.",
            links: [
              { label: "Metanorma, Relaton and pubid case study", href: "/blog/2026-12-31-case-study-metanorma-relaton-pubid" },
            ],
          },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Evidence from published standards work.",
        links: [
          { label: "NISO STS case study", href: "/blog/2026-12-31-case-study-niso-sts-round-trip" },
          { label: "OSCAL and Metaschema case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
          { label: "ISO 10303 and STEP EXPRESS case study", href: "/blog/2026-12-31-case-study-iso-10303-step" },
          { label: "metanorma/sts-ruby#102", href: "https://github.com/metanorma/sts-ruby/pull/102" },
          { label: "lutaml/lutaml#1684", href: "https://github.com/lutaml/lutaml/pull/1684" },
          { label: "LutaML specifications", href: LINKS.specs },
          { label: "NIST OSCAL", href: "https://pages.nist.gov/OSCAL/" },
          { label: "NISO STS committee page", href: "https://www.niso.org/standards-committees/sts" },
        ],
      },
      {
        id: "migrate",
        eyebrow: "Migration",
        title: "Bring a schema and one reference document.",
        paragraphs: [
          "The migration hub covers XSD, RELAX NG, Metaschema, JSON Schema and OpenAPI, legacy lutaml-model users and Shale users. Each guide lists the commands and the boundary of what the importer handles.",
        ],
        links: [
          { label: "Migration hub", href: LINKS.migrate },
          { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
        ],
      },
    ],
    related: [
      { label: "Standards and documents", href: "/use-cases/standards-and-documents" },
      { label: "Lossless XML", href: "/use-cases/lossless-xml" },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
    ],
    cta: {
      title: "Check your reference documents.",
      body: "Parse, edit and re-emit a reference document and compare with Canon. The NISO STS case study shows the exact defects that this check catches.",
      actions: [
        { label: "Read the NISO STS case study", href: "/blog/2026-12-31-case-study-niso-sts-round-trip" },
        { label: "Open the migration hub", href: LINKS.migrate },
      ],
    },
  },
  {
    slug: "architects",
    path: "/for/architects",
    navTitle: "Architects",
    metaTitle: "LutaML for architects",
    metaDescription:
      "A single executable information model across runtimes, with normative specifications, refusal boundaries and a tracked parity inventory.",
    eyebrow: "For · Architects",
    title: "Choose a layer that makes its boundaries explicit.",
    subtitle:
      "Architecture decisions need a clear contract, a migration path and an honest account of what is not done. LutaML publishes its specifications, its refusal clauses and its cross-runtime parity inventory, so the integration risk is visible before adoption.",
    actions: [
      { label: "Why LutaML", href: "/why-lutaml" },
      { label: "Compare the alternatives", href: LINKS.compare },
      { label: "Read the State of LutaML 2027", href: LINKS.report },
    ],
    highlights: [
      "Normative LML and conformance contracts",
      "Ruby, Rust, Python and TypeScript runtimes",
      "C engines through moxml",
      "Named refusal boundaries",
      "Tracked parity, not assumed parity",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "Data modelling debt accumulates between systems.",
        paragraphs: [
          "A standards pipeline, an API layer and an AI tool surface each carry their own schema, serializer and validator. Each choice is locally reasonable and collectively expensive: every new format adds a converter, every schema change requires synchronized edits, and the organization cannot state which layer is authoritative.",
          "The alternative is a single model layer with explicit contracts. That only works if the layer states what it guarantees, what it refuses and how the guarantee is tested.",
        ],
      },
      {
        id: "outcome",
        eyebrow: "The architecture",
        title: "Four layers with one declaration at the centre.",
        cards: [
          {
            eyebrow: "1 · Specification",
            title: "LML and the LutaML language",
            body: "LML declarations, the LutaML language specification, path, model register, model evolution and XML namespace rules are published as normative documents in lutaml/docs.",
            href: LINKS.specs,
            hrefLabel: "Read the specifications",
          },
          {
            eyebrow: "2 · Runtime",
            title: "Ruby, Rust, Python and TypeScript",
            body: "The Ruby gem is the reference runtime with the full DSL. The Rust engine executes plans, parses LML and runs the live instance graph. Python and TypeScript bind or consume the same contracts.",
            href: LINKS.runtimeMatrix,
            hrefLabel: "Runtime matrix",
          },
          {
            eyebrow: "3 · Engines",
            title: "Leptris, yeptris and moxml",
            body: "Pure-C XML, YAML/JSON and TOML engines sit under moxml's single XML processing model. The engines are a bundle decision with automatic fallback to the standard Ruby adapters.",
            href: "https://www.moxml.org/",
            hrefLabel: "moxml.org",
          },
          {
            eyebrow: "4 · Oracle",
            title: "Canon and canon-rs",
            body: "Canonical forms, SHA-256 digests and structured comparison define what it means for two documents to be equivalent across the lens-laws and conformance suites.",
            href: "https://github.com/moxml/canon-rs",
            hrefLabel: "canon-rs",
          },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What the architecture refuses to hide.",
        bullets: [
          "Named refusals: DeltaUnsupportedError for lanes without incremental projection; plan-compile opt-out clauses for residue shapes a compiled lane cannot thread; stale or mismatched plan IR versions refused instead of interpreted; duplicate keys, unsafe YAML, non-neutral numbers and inexact JSON numbers refused by the strict loaders.",
          "Security bounds: input bytes, tree depth, node count, collection length and recursion depth are bounded before materialization, with explicit overrides.",
          "Cross-runtime parity: the reviewed inventory records each feature's status and tracking issue. As of the last refresh it is mostly partial; the conformance page shows the generated counts rather than a marketing claim.",
          "Platforms: the runtime matrix lists the supported Ruby, Python, Node and Rust versions and platform tiers, including the boundaries that are tested, artifact-verified and out of scope.",
        ],
        links: [
          { label: "Runtime matrix", href: LINKS.runtimeMatrix },
          { label: "LML security bounds", href: LINKS.bounds },
          { label: "Parity inventory", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml" },
          { label: "Conformance dashboard", href: LINKS.conformance },
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
        ],
      },
      {
        id: "migration",
        eyebrow: "Adoption path",
        title: "Adopt one boundary at a time.",
        steps: [
          {
            title: "Pick one high-value document or contract.",
            body: "A standards document set, an API payload family or an agent tool contract. Model it, round-trip it and compare with Canon.",
            links: [{ label: "Migration hub", href: LINKS.migrate }],
          },
          {
            title: "Choose the runtime boundary.",
            body: "Stay in Ruby for the reference DSL, use Rust for shared execution, or use Python or TypeScript where the application lives. The runtime matrix records what each surface supports.",
            links: [{ label: "Runtime matrix", href: LINKS.runtimeMatrix }],
          },
          {
            title: "Make the canary check permanent.",
            body: "Keep the round trip, lens laws and strict-loading checks in CI. The conformance page lists the commands and workflows that upstream already runs.",
            links: [{ label: "Conformance dashboard", href: LINKS.conformance }],
          },
        ],
      },
      {
        id: "compare",
        eyebrow: "Build or buy the alternative",
        title: "Compare before committing.",
        paragraphs: [
          "Each comparison page states where the alternative wins, where it stops, when to choose LutaML and how to use both together. The goal is a defensible decision, not a sales pitch.",
        ],
        links: [
          { label: "Compare with LinkML", href: "/compare/linkml" },
          { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
          { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
          { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
          { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
          { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
        ],
      },
    ],
    related: [
      { label: "Data contracts and APIs", href: "/use-cases/data-contracts-and-apis" },
      { label: "Regulated systems", href: "/use-cases/regulated" },
      { label: "Conformance proof", href: LINKS.conformance },
      { label: "State of LutaML 2027", href: LINKS.report },
    ],
    cta: {
      title: "Read the report before you decide.",
      body: "The State of LutaML 2027 records the category map, specifications, parity scorecard, benchmark methodology, adoption and remaining gaps with links to the source data.",
      actions: [
        { label: "Read State of LutaML 2027", href: LINKS.report },
        { label: "Open the conformance proof", href: LINKS.conformance },
      ],
    },
  },
  {
    slug: "ai-engineers",
    path: "/for/ai-engineers",
    navTitle: "AI engineers",
    metaTitle: "LutaML for AI engineers",
    metaDescription:
      "Exact-value JSON, canonical bundle identities, structured refusal codes and security bounds for agent tool contracts.",
    eyebrow: "For · AI engineers",
    title: "Make the tool contract the same thing the validator enforces.",
    subtitle:
      "Agent pipelines break on silent coercion, ambiguous parsing and identity drift. LutaML gives tool contracts exact values, canonical checksums, deterministic code generation and explicit refusal codes you can return to the agent.",
    actions: [
      { label: "AI agent contracts", href: "/use-cases/ai-agent-contracts" },
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
    ],
    highlights: [
      "portable-exact-json-v1",
      "Strict document and bundle loading",
      "Structured refusal codes",
      "Checksummed generated artifacts",
      "Security bounds before allocation",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "Silent coercion is a tool-calling bug disguised as success.",
        paragraphs: [
          "JSON numbers pass through floating point, so an exact decimal changes spelling and a large integer loses precision beyond 2^53. Duplicate keys are overwritten without a warning. YAML anchors, aliases and tags make two readers disagree about the same bytes.",
          "When an agent consumes a malformed or altered payload and the parser accepts it, the failure surfaces later as a wrong answer rather than a rejected request.",
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "A contract with exact values and named failures.",
        bullets: [
          "Consume portable-exact-json-v1: integers, decimals, rationals and floats travel as exact strings and JSON numbers are refused. Ruby's default ruby-native-v1 output is refused by name.",
          "Load documents, bundles and manifests through strict loaders that reject duplicate keys, unsafe YAML, lone surrogates, excessive nesting and non-neutral values with structured errors.",
          "Pin canonical SHA-256 identities: the document checksum, per-model checksums and the artifact manifest digest detect drift before an agent reads the data.",
          "Return refusals as structured data: reason, model_id, location and detail fields let the calling agent correct the request instead of guessing.",
          "Declare security bounds for input size, depth, node count, collection length and recursion before materialization.",
          "Generate typed models and JSON, YAML and XML codecs from the LML bundle with a checksummed manifest that verifies exact file paths and digests.",
        ],
        links: [
          { label: "TypeScript runtime surface", href: LINKS.tsRuntimeSurface },
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "Registry and ambiguous-match refusal", href: LINKS.registry },
          { label: "Security bounds", href: LINKS.bounds },
        ],
      },
      {
        id: "code",
        eyebrow: "Code",
        title: "Validate, identify and refuse.",
        tabbedCode: true,
        code: [
          {
            label: "TypeScript",
            language: "typescript",
            code: `import { loadDocument } from "lutaml";

// Strict parse and validation: throws LmlError with reason, model_id,
// location and detail on refusal.
const loaded = loadDocument(bytes, "json");

// Pin the identity a tool result carries.
const receipt = {
  version: loaded.version,
  checksum: loaded.checksum,
};

// Generate deterministic models, codecs and a checksummed manifest.
//   npx lutaml generate bundle.json --out src/generated
//   npx lutaml verify artifacts src/generated --expected-sha256 <digest>`,
          },
          {
            label: "Ruby",
            language: "ruby",
            code: `require "lutaml/model"

# The same LML contract, exported to a portable bundle for other runtimes.
model = Lutaml::Model::Lml.export(MySchema::Book)
File.write("book.lml.json", model.to_json)
Lutaml::Model::Lml.verify(model) # source-drift check against the Ruby class`,
          },
          {
            label: "Shell",
            language: "sh",
            code: `# Export a portable LML bundle from Ruby
lutaml lml export MySchema::Book --require book.rb -o book.bundle.json
lutaml lml verify book.bundle.json

# Generate and verify TypeScript artifacts with checksums
npx lutaml generate book.bundle.json --out src/generated
npx lutaml verify artifacts src/generated --expected-sha256 <digest>`,
          },
        ],
      },
      {
        id: "mcp",
        eyebrow: "MCP boundary",
        title: "Use MCP for transport and LutaML for the payload contract.",
        paragraphs: [
          "The Model Context Protocol standardises tool discovery and invocation; it does not define your domain model or exact numeric encoding. Pair an MCP server you already run with LutaML: declare the input and output models once, generate JSON Schema for tool descriptions and typed codecs for validation, and return the canonical checksum with each result.",
          "LutaML does not ship an MCP server today. The comparison page documents the division of responsibility and the integration pattern.",
        ],
        links: [
          { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
          { label: "Model Context Protocol documentation", href: "https://modelcontextprotocol.io/" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Check the datasets and refusal corpus.",
        links: [
          { label: "lutaml-testsuite: shared corpus and refusal cases", href: LINKS.testSuite },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
          { label: "AI agent contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
          { label: "Conformance dashboard", href: LINKS.conformance },
        ],
      },
      {
        id: "limits",
        eyebrow: "Boundaries",
        title: "What is not provided today.",
        bullets: [
          "The TypeScript package does not compile LML text or provide TOML/INI codecs; those remain in lutaml-rs, lutaml-py or Ruby.",
          "A validation receipt is a pattern composed from the runtime's checksum and validation fields, not a single named API.",
          "LutaML does not provide an MCP server, a hosted validator or an ODCS-native importer.",
        ],
        links: [
          { label: "TypeScript runtime surface", href: LINKS.tsRuntimeSurface },
          { label: "Comparison with ODCS and MCP", href: "/compare/odcs-mcp" },
        ],
      },
    ],
    related: [
      { label: "AI agent contracts", href: "/use-cases/ai-agent-contracts" },
      { label: "Data contracts and APIs", href: "/use-cases/data-contracts-and-apis" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
    ],
    cta: {
      title: "Start with one tool contract.",
      body: "Take one agent tool input, declare it in LML, export a bundle and validate it with the TypeScript loader. Return the checksum with the result and test one refusal case.",
      actions: [
        { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
        { label: "Open the playground", href: LINKS.playground },
      ],
    },
  },
];

export const rolesBySlug = Object.fromEntries(roles.map((page) => [page.slug, page]));
