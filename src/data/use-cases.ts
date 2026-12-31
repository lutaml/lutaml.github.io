import type { LandingPage } from "./landing";
import {
  complementAfter,
  complementBefore,
  deltaPutSnippet,
  exactJsonSnippet,
} from "./snippets";

const LINKS = {
  complement:
    "https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc",
  lensLaws:
    "https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml",
  schemaImport:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-import.adoc",
  schemaGeneration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-generation.adoc",
  incremental:
    "https://github.com/lutaml/lutaml/blob/main/docs/incremental-projection.adoc",
  path: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/lutaml-path.adoc",
  validation:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/document-validation.adoc",
  lmlContract:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc",
  lmlConformance:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-conformance.adoc",
  runtimeMatrix:
    "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc",
  nativeEngines:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc",
  engineGrammar:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/grammar-backed-formats.adoc",
  canon: "https://github.com/moxml/canon",
  canonRs: "https://github.com/moxml/canon-rs",
  cdataPr: "https://github.com/lutaml/lutaml/pull/1684",
  stsPr: "https://github.com/metanorma/sts-ruby/pull/102",
  stsRepo: "https://github.com/metanorma/sts-ruby",
  oscalRepo: "https://github.com/lutaml/oscal",
  oscalNist: "https://pages.nist.gov/OSCAL/",
  metaschemaRepo: "https://github.com/lutaml/metaschema",
  ogcGml: "https://github.com/lutaml/ogc-gml",
  lutamlOpenapi: "https://github.com/lutaml/lutaml-openapi",
  lutamlAsyncapi: "https://github.com/lutaml/lutaml-asyncapi",
  testSuite: "https://github.com/lutaml/lutaml-testsuite",
  moxmlTests: "https://github.com/moxml/moxml-testsuite",
  moxml: "https://www.moxml.org/",
  leptris: "https://github.com/leptris/leptris-rs",
  yeptris: "https://github.com/leptris/yeptris-rs",
  modelRegister: "https://github.com/lutaml/docs/blob/main/sources/model-register.adoc",
  modelEvolution: "https://github.com/lutaml/docs/blob/main/sources/model-evolution.adoc",
  lmlLang: "https://github.com/lutaml/docs/blob/main/sources/lutaml-lang.adoc",
  lmlDeclarations:
    "https://github.com/lutaml/docs/blob/main/sources/lml-declarations.adoc",
  lmlBounds:
    "https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs",
  lmlBoundsTests:
    "https://github.com/lutaml/lutaml-rs/blob/main/tests/lml_security_bounds.rs",
  registry: "https://github.com/lutaml/lutaml-rs/blob/main/docs/registry.adoc",
  tsRuntimeSurface:
    "https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md",
  tsReadme: "https://github.com/lutaml/lutaml-ts",
  pyReadme: "https://github.com/lutaml/lutaml-py",
  rsReadme: "https://github.com/lutaml/lutaml-rs",
  liveModels:
    "https://github.com/lutaml/lutaml-rs/blob/main/tests/live_models.rs",
  report: "/blog/2026-12-31-state-of-lutaml-2027",
  conformance: "/conformance",
  migrate: "/migrate",
  compare: "/compare",
  why: "/why-lutaml",
};

export const useCases: LandingPage[] = [
  {
    slug: "standards-and-documents",
    path: "/use-cases/standards-and-documents",
    navTitle: "Standards and documents",
    metaTitle: "Standards and documents — LutaML use cases",
    metaDescription:
      "Lossless, executable models for SDOs and standards editors: NISO STS and ISO STS, OSCAL and Metaschema, OGC, Metanorma, Relaton and pubid.",
    eyebrow: "Use case · Standards and documents",
    title: "Model a published standard once and keep every byte of it.",
    subtitle:
      "Standards editors and SDOs publish XML with namespaces, mixed content, terminology, math and editorial markup. LutaML models those documents as lossless, executable information models so publishing, round-tripping, validation and multi-format delivery share one declaration.",
    actions: [
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Read the State of LutaML 2027", href: LINKS.report },
      { label: "Migrate a schema", href: LINKS.migrate },
    ],
    highlights: [
      "NISO STS and ISO STS",
      "OSCAL and Metaschema",
      "Metanorma, Relaton and pubid",
      "ISO 10303 and STEP",
      "OGC GML",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "Standards documents are larger than their schemas.",
        paragraphs: [
          "A published standard carries more than the elements a schema declares. Comments, processing instructions, namespace prefix spellings, CDATA sections, mixed content and unknown extension elements are part of the published artifact, and a serializer that models only the declared shape silently drops them.",
          "That loss matters because standards documents are edited, compared and republished across tools. If a round trip changes an element order, doubles a namespace prefix or empties a math payload, the output is still well-formed XML and the defect stays invisible until an equivalence check catches it.",
        ],
        links: [
          {
            label: "CDATA is text: content mappings and the NISO/ISO STS round trip",
            href: "/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip",
          },
          {
            label: "Complement: first-class residue preservation",
            href: LINKS.complement,
          },
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "One model, lossless round trips, and an equivalence oracle.",
        bullets: [
          "Parse a document into a typed model and its Complement: comments, processing instructions, namespace uses, prefix spellings, unknown children and text residue stay attached and are merged back on emission.",
          "Declare XML and key-value mappings once, then emit and parse XML, JSON, YAML, TOML and Hash from the same class.",
          "Check round trips with Canon canonical equivalence instead of a handful of field assertions: C14N 1.1 for XML, RFC 8785 JCS for JSON and deterministic YAML, with structured diffs.",
          "Use the same declarations from Ruby, Rust, Python and TypeScript through LML and portable bundles, with a shared conformance corpus.",
        ],
        cards: [
          {
            eyebrow: "Published standard",
            title: "NISO STS and ISO STS",
            body: "The sts-ruby models round-trip the ISO reference documents and the TBX-ISO-TML example after CDATA content mappings and namespace-binding fixes landed in lutaml 0.12.16 and sts-ruby 0.6.21.",
            href: "/blog/2026-12-31-case-study-niso-sts-round-trip",
            hrefLabel: "Read the case study",
          },
          {
            eyebrow: "Security controls",
            title: "OSCAL and Metaschema",
            body: "The oscal gem generates 226 model classes for OSCAL 1.2.1 from the official NIST Metaschema definitions, covering all eight OSCAL root document types with XML, JSON and YAML round-trip fidelity.",
            href: "/blog/2026-12-31-case-study-oscal-metaschema",
            hrefLabel: "Read the case study",
          },
          {
            eyebrow: "Standards publishing",
            title: "Metanorma, Relaton and pubid",
            body: "The Metanorma publishing stack, Relaton bibliographic records and pubid identifier models moved to the lutaml 0.12 line through the migration tracked in lutaml/lutaml#1409.",
            href: "/blog/2026-12-31-case-study-metanorma-relaton-pubid",
            hrefLabel: "Read the case study",
          },
          {
            eyebrow: "Product data",
            title: "ISO 10303 and STEP EXPRESS",
            body: "Expressir parses EXPRESS schemas (ISO 10303-11), preserves remarks in place and integrates a Parsanol-generated Rust parser that is 16x faster at raw parsing on the published benchmark.",
            href: "/blog/2026-12-31-case-study-iso-10303-step",
            hrefLabel: "Read the case study",
          },
        ],
      },
      {
        id: "code",
        eyebrow: "Code",
        title: "Declare the model once in LML.",
        intro:
          "LML is the normative declaration language. It describes classes, attributes, constraints, enumerations, packages, namespaces and mappings; the runtimes compile the same contract.",
        code: [
          {
            label: "Standard catalogue model (LML)",
            language: "lml",
            code: `lml "1.0"

models StandardsCatalogue version "1.0.0" {
  namespace CatalogueNs {
    uri "https://example.org/catalogue"
    prefix "cat"
  }

  class Entry {
    definition "One published standard in the catalogue"
    attribute designation, String { pattern /[A-Z]+ [0-9-]+/ }
    attribute title, String
    attribute status, String { values { "draft", "published", "withdrawn" } }
  }
}`,
          },
          {
            label: "Ruby round trip with Canon equivalence",
            language: "ruby",
            code: `require "lutaml/model"
require "canon"

class Entry < Lutaml::Model::Serializable
  attribute :designation, :string
  attribute :title, :string
  attribute :status, :string

  xml do
    element "entry"
    map_element "designation", to: :designation
    map_element "title", to: :title
    map_element "status", to: :status
  end

  key_value do
    map "designation", to: :designation
    map "title", to: :title
    map "status", to: :status
  end
end

original = File.read("iso-reference.xml")
model, complement = Entry.from_xml_with_complement(original)
model.status = "published"
puts Canon.equivalent?(original, model.to_xml, profile: :spec_friendly)`,
          },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "The evidence behind the claim.",
        links: [
          {
            label: "sts-ruby: NISO STS and ISO STS models",
            href: LINKS.stsRepo,
          },
          {
            label: "lutaml/lutaml#1684: CDATA sections read as text on both lanes",
            href: LINKS.cdataPr,
          },
          {
            label: "metanorma/sts-ruby#102: bind namespaced child rules by local name",
            href: LINKS.stsPr,
          },
          {
            label: "lutaml/oscal: 226 OSCAL 1.2.1 model classes from NIST Metaschema",
            href: LINKS.oscalRepo,
          },
          {
            label: "lutaml/metaschema: NIST Metaschema parser",
            href: LINKS.metaschemaRepo,
          },
          {
            label: "lutaml/ogc-gml: OGC Geography Markup Language model accessor",
            href: LINKS.ogcGml,
          },
          {
            label: "LutaML specifications: model register, evolution and LML declarations",
            href: "https://www.lutaml.org/docs/",
          },
          {
            label: "Complement documentation and named opt-out clauses",
            href: LINKS.complement,
          },
        ],
        note: "Every link above points at the source repository, pull request or specification; reuse the reproduction commands in the case studies to verify a claim locally.",
      },
      {
        id: "next",
        eyebrow: "Next step",
        title: "Bring the schema and one representative document.",
        paragraphs: [
          "A migration starts with one schema and one real document. Import the schema, parse the document, emit it again and compare the result with Canon. The diff tells you exactly which constructs need modelling before you commit to a full migration.",
        ],
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "Read the migration hub", href: LINKS.migrate },
          { label: "Read the comparison battlecards", href: LINKS.compare },
        ],
      },
    ],
    related: [
      { label: "For standards editors", href: "/for/standards-editors" },
      { label: "Lossless XML", href: "/use-cases/lossless-xml" },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
    ],
    cta: {
      title: "Run the round-trip check on your own schema.",
      body: "Start from the schema import guide, then compare a parse-and-emit cycle with Canon. If the diff is not empty, send it to the issue tracker with a minimal fixture.",
      actions: [
        { label: "Start the migration guide", href: LINKS.migrate },
        { label: "See the conformance proof", href: LINKS.conformance },
      ],
    },
  },
  {
    slug: "lossless-xml",
    path: "/use-cases/lossless-xml",
    navTitle: "Lossless XML",
    metaTitle: "Lossless XML round-trips — LutaML use cases",
    metaDescription:
      "Preserve comments, processing instructions, namespaces, CDATA, mixed content and unknown children through parse, edit and emit with LutaML's Complement and Canon equivalence.",
    eyebrow: "Use case · Lossless XML",
    title: "Generated classes model the schema. LutaML also keeps what the schema does not describe.",
    subtitle:
      "A lossless XML model round-trips the document, not just the declared attributes. LutaML keeps unmodelled residue in a first-class Complement, merges it back on put, and checks the result with Canon canonical equivalence.",
    actions: [
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
      { label: "Try the playground", href: "/playground" },
    ],
    highlights: [
      "Comments and processing instructions",
      "Namespaces and prefix spellings",
      "CDATA and mixed content",
      "Unknown children and text residue",
      "XSD, RELAX NG, Metaschema and JSON Schema import",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "A generated class is a lossy view of an XML document.",
        paragraphs: [
          "Code generators start from a schema and emit classes for the elements and attributes the schema declares. That is the right shape for new data, and it is incomplete for documents that already exist. A comment, a processing instruction, a namespace declaration, a CDATA payload or an extension element from another vocabulary has no field in the generated class, so a parse-and-emit cycle drops it.",
          "The drop is quiet. The output is still well-formed and the declared fields still match, so unit tests pass while the document has changed.",
        ],
        code: [
          { label: "Before: a model serializer keeps only declared attributes", language: "ruby", code: complementBefore },
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "Residue is a value, not a side effect.",
        paragraphs: [
          "In LutaML 0.12.19, every parsed XML model carries a `Lutaml::Model::Complement` that holds the document's unmodelled residue in source order. Put is a merge rather than a replacement, so editing a modelled attribute does not discard the comment above it or the unknown element beside it.",
          "When a compiled lane cannot thread a nested residue shape, it records a named opt-out clause and falls back to the interpretive lane. No residue is dropped silently, and `PLAN_COMPILE_STATS=1` exposes the clause histogram.",
        ],
        code: [
          { label: "After: the complement survives an edit-and-put cycle", language: "ruby", code: complementAfter },
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          {
            label: "lutaml/lutaml#1704 and #1705: first-class Complement",
            href: "https://github.com/lutaml/lutaml/pull/1704",
          },
          {
            label: "lutaml/lutaml#1684: CDATA sections are text in content mappings",
            href: LINKS.cdataPr,
          },
          {
            label: "moxml: one XML processing model across runtimes",
            href: LINKS.moxml,
          },
        ],
      },
      {
        id: "residue-table",
        eyebrow: "Coverage",
        title: "What the Complement carries.",
        table: {
          headers: ["Construct", "Where it lives", "Survives edit + put"],
          rows: [
            ["XML comments", "`complement.comments`", "Yes, in source order"],
            ["Processing instructions", "`complement.processing_instructions`", "Yes, in source order"],
            ["Unknown child elements", "`complement.unknown_children`", "Yes, including nested residue"],
            ["Namespace uses and prefix spellings", "`complement.namespaces`, `prefix_spellings`", "Yes; namespace additions ride the merge"],
            ["Text residue and document residue", "`complement.text_residue`, `document_residue`", "Yes"],
            ["CDATA sections", "Content mappings and content text", "Yes, in document order on both lanes"],
            ["Key-value unmodelled keys", "`complement.unknown_fields`", "Yes, mapped keys win"],
          ],
          note: "Source: docs/complement.adoc and docs/_references/lml-conformance.adoc in lutaml/lutaml. The table lists documented behaviour; the lens-laws workflow exercises complement stability in CI.",
        },
        links: [
          { label: "Lens laws workflow", href: LINKS.lensLaws },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
        ],
      },
      {
        id: "equivalence",
        eyebrow: "Proof",
        title: "Compare canonical form, not field counts.",
        paragraphs: [
          "LutaML's acceptance bar for a round trip is canonical equivalence. Canon produces canonical forms, SHA-256 digests and structured comparison for XML (inclusive C14N 1.1), JSON (RFC 8785 JCS) and YAML, and canon-rs brings the same contract to Rust so the Rust lens-laws suite can verify equivalence without invoking Ruby.",
          "Canonical equivalence catches the defects a field assertion cannot: an inserted element, a reordered mixed-content child, a double namespace prefix or a changed attribute spelling all change the canonical form.",
        ],
        links: [
          { label: "Canon (Ruby)", href: LINKS.canon },
          { label: "canon-rs (Rust)", href: LINKS.canonRs },
          { label: "Canonicalization: W3C XML C14N 1.1", href: "https://www.w3.org/TR/xml-c14n11/" },
          { label: "JSON Canonicalization Scheme: RFC 8785", href: "https://www.rfc-editor.org/rfc/rfc8785" },
          { label: "Lens laws workflow", href: LINKS.lensLaws },
        ],
      },
      {
        id: "import",
        eyebrow: "Schema import",
        title: "Start from the schema you already have.",
        paragraphs: [
          "LutaML imports XSD, RELAX NG (XML and compact syntax), JSON Schema and YAML Schema into model classes, and LML can be generated from XSD declarations. It generates XSD, RELAX NG, JSON Schema and YAML Schema from models.",
        ],
        bullets: [
          "XSD import and generation, including custom XSD types and pre-parse validation: docs/_guides/schema-import.adoc and docs/_migrations/0-8-0-xsd-features.adoc.",
          "RELAX NG XML and compact syntax import through lutaml/rng.",
          "Metaschema-defined standards through lutaml/metaschema and generated model sets such as lutaml/oscal.",
          "JSON Schema and YAML Schema import and generation through Lutaml::Model::Schema.",
        ],
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
          {
            label: "XSD features guide",
            href: "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-8-0-xsd-features.adoc",
          },
          { label: "RELAX NG tools (lutaml/rng)", href: "https://github.com/lutaml/rng" },
          { label: "Migration hub", href: LINKS.migrate },
        ],
      },
      {
        id: "limits",
        eyebrow: "Boundaries",
        title: "What lossless XML does not mean.",
        bullets: [
          "Lossless does not mean byte-identical pretty printing. Canon-equivalence compares canonical forms and expanded names, so formatting and prefix spelling are normalised where the comparison profile allows it and preserved where the document semantics require it.",
          "Complement is not a schema-change mechanism. Unknown children are preserved as residue, not validated against a vocabulary you did not declare.",
          "Incremental projection currently supports the compiled key-value lanes; XML opt-outs raise DeltaUnsupportedError with a named clause rather than emitting a partial document.",
        ],
        links: [{ label: "Incremental projection opt-outs", href: LINKS.incremental }],
      },
    ],
    related: [
      { label: "For developers", href: "/for/developers" },
      { label: "Standards and documents", href: "/use-cases/standards-and-documents" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
    ],
    cta: {
      title: "Round-trip one of your documents with Canon.",
      body: "Parse a real document, edit one modelled attribute, emit it again and compare with Canon. The migration guide lists the import commands for XSD, RELAX NG, Metaschema and JSON Schema.",
      actions: [
        { label: "Open the migration hub", href: LINKS.migrate },
        { label: "See the conformance proof", href: LINKS.conformance },
      ],
    },
  },
  {
    slug: "data-contracts-and-apis",
    path: "/use-cases/data-contracts-and-apis",
    navTitle: "Data contracts and APIs",
    metaTitle: "Data contracts and APIs — LutaML use cases",
    metaDescription:
      "Executable data contracts with schema export, evolution, registers, path editing and incremental projection: JSON Schema, XSD, OpenAPI, AsyncAPI and ODCS-friendly modelling.",
    eyebrow: "Use case · Data contracts and APIs",
    title: "A data contract should execute, not just describe.",
    subtitle:
      "JSON Schema, OpenAPI, AsyncAPI and data-contract documents describe structure. LutaML turns the same declaration into a runnable model with validation, schema export, path editing, incremental projection and versioned registers.",
    actions: [
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
      { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
    ],
    highlights: [
      "JSON Schema export and import",
      "OpenAPI and AsyncAPI documents as lossless models",
      "Path views and stable patches",
      "Incremental delta put",
      "Registers and schema evolution",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "A contract that only describes structure drifts from the code that enforces it.",
        paragraphs: [
          "A JSON Schema or an OpenAPI document can describe the shape of a payload, but it does not execute. Teams write a second model in their language, a third validator in CI and a fourth serializer for XML, and the copies drift.",
          "Editing a large document also exposes a second gap: regenerating it after a small change re-serializes everything, and addressing one nested value requires bespoke traversal code.",
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "One declaration for the contract, the runtime and the wire.",
        bullets: [
          "Generate JSON Schema, YAML Schema, XSD and RELAX NG from a model, and import those schemas back into model classes.",
          "Model OpenAPI 3.0/3.1 and AsyncAPI 2.x/3.x documents themselves with lossless LutaML models, so an API description round-trips across XML, JSON and YAML.",
          "Address values with compiled paths, edit through views and compose immutable diff-to-patch operations with a stable JSON wire format.",
          "Re-emit only mutated subtrees with delta put; formats that cannot project incrementally raise DeltaUnsupportedError instead of producing a partial document.",
          "Track versions and registers with the model register and model evolution specifications.",
        ],
        links: [
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "lutaml/lutaml-openapi", href: LINKS.lutamlOpenapi },
          { label: "lutaml/lutaml-asyncapi", href: LINKS.lutamlAsyncapi },
          { label: "Path guide", href: LINKS.path },
          { label: "Incremental projection", href: LINKS.incremental },
          { label: "Model register specification", href: LINKS.modelRegister },
          { label: "Model evolution specification", href: LINKS.modelEvolution },
        ],
      },
      {
        id: "code",
        eyebrow: "Code",
        title: "Incremental projection with parity to full emission.",
        code: [{ label: "Delta put (Ruby)", language: "ruby", code: deltaPutSnippet }],
        note: "The guarantee stated in docs/incremental-projection.adoc is exact: an accumulated delta equals a single full emission for the same end state. The guide documents the supported lanes and the named opt-out clauses.",
      },
      {
        id: "contracts",
        eyebrow: "Contract ecosystem",
        title: "Where LutaML sits beside a contract format.",
        table: {
          headers: ["Format", "LutaML relationship", "Proof"],
          rows: [
            [
              "JSON Schema",
              "Generate and import; JSON codecs consume portable-exact-json-v1",
              "Schema generation and import guides",
            ],
            [
              "XSD and RELAX NG",
              "Generate and import; XSD code generation built into lutaml",
              "XSD features guide",
            ],
            [
              "OpenAPI and AsyncAPI",
              "Lossless LutaML models of the specification documents themselves",
              "lutaml-openapi, lutaml-asyncapi",
            ],
            [
              "ODCS",
              "Complementary contract metadata; no native ODCS parser is shipped today",
              "Compare with ODCS and MCP",
            ],
            [
              "MCP",
              "Complementary agent transport and tool protocol; not a data model format",
              "Compare with ODCS and MCP",
            ],
          ],
          note: "The table states the documented boundary. LutaML does not claim native importers it does not ship.",
        },
        links: [
          { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
          { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Read the specification and the code.",
        links: [
          { label: "Model evolution specification", href: LINKS.modelEvolution },
          { label: "Model register specification", href: LINKS.modelRegister },
          { label: "Document validation framework", href: LINKS.validation },
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "LutaML specifications", href: "https://www.lutaml.org/docs/" },
        ],
      },
    ],
    related: [
      { label: "For architects", href: "/for/architects" },
      { label: "AI agent contracts", href: "/use-cases/ai-agent-contracts" },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
      { label: "Compare with LinkML", href: "/compare/linkml" },
    ],
    cta: {
      title: "Take one contract and make it executable.",
      body: "Import the JSON Schema or define the model in LML, generate the schema back, and compare the two. The migration hub lists the commands for each source format.",
      actions: [
        { label: "Open the migration hub", href: LINKS.migrate },
        { label: "Read the State of LutaML 2027", href: LINKS.report },
      ],
    },
  },
  {
    slug: "ai-agent-contracts",
    path: "/use-cases/ai-agent-contracts",
    navTitle: "AI agent contracts",
    metaTitle: "AI agent contracts — LutaML use cases",
    metaDescription:
      "Canonical bundles, exact-value JSON, validation receipts and named refusal boundaries for model tools and AI agent contracts.",
    eyebrow: "Use case · AI agent contracts",
    title: "Give an agent a contract it can verify, not a schema it can only read.",
    subtitle:
      "Agent tools need exact values, deterministic identities and explicit refusals. LutaML supplies canonical bundles, a strict exact-value JSON profile, structured validation errors and security bounds that hold before materialization.",
    actions: [
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
      { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
    ],
    highlights: [
      "portable-exact-json-v1 exact values",
      "Canonical SHA-256 bundle identity",
      "Structured refusal codes",
      "Security bounds before materialization",
      "No silent coercion",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "An agent that quietly rounds a number cannot be audited.",
        paragraphs: [
          "Most JSON stacks route numbers through IEEE-754 floats. A decimal such as 0.15 can return in exponent form, a large integer loses precision past 2^53, and duplicate object keys are silently overwritten. The payload still parses, and the value the agent acted on is no longer the value the contract specified.",
          "The same problem shows up in YAML. Anchors, aliases, tags and YAML 1.1/1.2 divergent scalars make two readers disagree about the same document.",
        ],
        links: [
          {
            label: "lutaml-ts runtime surface: strict input and exact values",
            href: LINKS.tsRuntimeSurface,
          },
          {
            label: "lutaml-rs README: the portable-exact-json-v1 JSON profile",
            href: LINKS.rsReadme,
          },
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "Exact values, canonical identity and refusals with names.",
        bullets: [
          "portable-exact-json-v1 carries integers, decimals, rationals and floats as exact lexical strings: \"0.15\", never \"0.15e1\". Ruby's default ruby-native-v1 output is refused by name, not coerced.",
          "Bundles and documents have canonical SHA-256 identities. After loading, consumers verify checksums against the manifest and the pinned generator and corpus.",
          "Strict loaders refuse duplicate keys, unsafe YAML, lone surrogates, excessive nesting and non-neutral values with structured reason, model_id, location and detail fields.",
          "Security bounds cap input bytes, tree depth, node count, collection length and recursion depth before materialization; callers can lower them explicitly.",
          "A validation receipt is a record your host builds from the returned document version, canonical checksum and validation outcome; the runtime provides the deterministic inputs and the refusal codes, and does not invent a receipt format for you.",
        ],
        links: [
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
          { label: "LML security bounds source", href: LINKS.lmlBounds },
          { label: "LML security bounds tests", href: LINKS.lmlBoundsTests },
          { label: "Registry: document discovery with refusal on ambiguity", href: LINKS.registry },
        ],
      },
      {
        id: "code",
        eyebrow: "Code",
        title: "Validate a document and read its identity.",
        code: [{ label: "TypeScript: strict LML document loading", language: "typescript", code: exactJsonSnippet }],
      },
      {
        id: "receipt",
        eyebrow: "Receipt pattern",
        title: "What a validation receipt should contain.",
        table: {
          headers: ["Field", "Source in the runtime", "Why it matters"],
          rows: [
            ["Document version", "`loaded.version` (1 or 2)", "Selects the contract revision that was enforced"],
            ["Canonical checksum", "`loaded.checksum` (canonical JSON SHA-256)", "Pins the exact validated bytes; a later change is detectable"],
            ["Model checksums", "`modelChecksum()` per model in lutaml-ts", "Detects drift in one model of a bundle"],
            ["Outcome", "Success, or structured `reason`, `model_id`, `location`, `detail`", "Refusals are named and locatable, never generic parse errors"],
            ["Bounds", "The security bounds applied", "Shows which limits were enforced before materialization"],
          ],
          note: "These fields are exported by the TypeScript runtime (docs/runtime-surface.md) and the Rust/Python parity surfaces. A host composes them into whatever receipt shape its audit system requires; LutaML does not claim a single named receipt API.",
        },
      },
      {
        id: "mcp",
        eyebrow: "MCP boundary",
        title: "MCP is the transport, not the model.",
        paragraphs: [
          "The Model Context Protocol defines how an agent discovers and calls tools. It does not define the domain model, the exact numeric encoding or the canonical identity of a payload. LutaML is the executable layer underneath: define the contract once, generate JSON Schema or typed codecs for tool inputs and outputs, validate with strict loaders and return a deterministic identity alongside the result.",
          "LutaML does not ship an MCP server today. Pairing a LutaML model with an MCP server you already operate is the documented integration path; the comparison page states the boundary in full.",
        ],
        links: [
          { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
          { label: "Model Context Protocol documentation", href: "https://modelcontextprotocol.io/" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Inspect the datasets and the refusal corpus.",
        links: [
          {
            label: "lutaml-testsuite: 195-row LML refusal corpus (125 refusing cases)",
            href: LINKS.testSuite,
          },
          {
            label: "LML conformance package: core-v2, parity-v1, preservation-v1",
            href: LINKS.lmlConformance,
          },
          {
            label: "lutaml-ts runtime surface",
            href: LINKS.tsRuntimeSurface,
          },
          {
            label: "lutaml-py: Python runtime exports",
            href: LINKS.pyReadme,
          },
          {
            label: "lutaml-rs: Rust engine and portable-exact-json-v1 profile",
            href: LINKS.rsReadme,
          },
          { label: "Conformance dashboard", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "For AI engineers", href: "/for/ai-engineers" },
      { label: "Data contracts and APIs", href: "/use-cases/data-contracts-and-apis" },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
    ],
    cta: {
      title: "Validate a payload the way the contract defines it.",
      body: "Run the TypeScript strict loader on an LML document, inspect the checksum and refusal codes, and pin the checksum in the tool result your agent returns.",
      actions: [
        { label: "Try the playground", href: "/playground" },
        { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
      ],
    },
  },
  {
    slug: "regulated",
    path: "/use-cases/regulated",
    navTitle: "Regulated systems",
    metaTitle: "Regulated systems — LutaML use cases",
    metaDescription:
      "Deterministic canonicalization, provenance-ready lossless editing, security bounds and named refusal boundaries for regulated data pipelines.",
    eyebrow: "Use case · Regulated systems",
    title: "Deterministic output, preserved provenance and refusals that can be audited.",
    subtitle:
      "Regulated pipelines are judged on what they can prove. LutaML gives every document a canonical identity, preserves the residue that carries editorial and provenance meaning, enforces declared security bounds and refuses unsupported operations by name.",
    actions: [
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Read the State of LutaML 2027", href: LINKS.report },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
    ],
    highlights: [
      "C14N 1.1, RFC 8785 JCS and deterministic YAML",
      "SHA-256 canonical digests",
      "Declared security bounds",
      "Named refusal clauses and opt-outs",
      "Version-stamped plans and stale-plan refusal",
    ],
    sections: [
      {
        id: "pain",
        eyebrow: "The problem",
        title: "Regulated pipelines fail at the unrecorded edge case.",
        paragraphs: [
          "An audit needs to show that the same input produces the same canonical output, that editing one field did not discard an annotation, and that unsupported input was rejected rather than partially processed.",
          "Those properties are hard to add after the fact. A serializer that silently drops a comment, a numeric coercion that changes a decimal, or a fallback lane that emits a partial document all produce plausible output that cannot be defended.",
        ],
      },
      {
        id: "outcome",
        eyebrow: "The outcome",
        title: "The guarantees are explicit and testable.",
        bullets: [
          "Canonical forms and SHA-256 digests for XML (inclusive C14N 1.1), JSON (RFC 8785 JCS) and YAML are provided by Canon and canon-rs and used as the lens-laws oracle.",
          "The Complement preserves comments, processing instructions, namespaces and unknown children across edits, so an annotated document keeps its annotations.",
          "Security bounds constrain input bytes, tree depth, node count, collection length and recursion depth before materialization, with documented defaults and explicit overrides.",
          "Unsupported operations refuse with names: DeltaUnsupportedError for non-incremental lanes, named plan-compile opt-out clauses for residue shapes a compiled lane cannot thread, stale or mismatched plan IR versions refused rather than interpreted, and strict JSON/YAML profiles that refuse coercion.",
          "Release artifacts are checksummed: lutaml-ts generates manifest.json and manifest.sha256 and verifies exact file digests, paths and directory contents.",
        ],
        links: [
          { label: "Canon crate and gem", href: LINKS.canon },
          { label: "canon-rs", href: LINKS.canonRs },
          { label: "Complement", href: LINKS.complement },
          { label: "LML security bounds", href: LINKS.lmlBounds },
          { label: "Rust engine refusal clauses and parity records", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/README.adoc" },
          { label: "lutaml-ts runtime surface", href: LINKS.tsRuntimeSurface },
        ],
      },
      {
        id: "table",
        eyebrow: "Control map",
        title: "Which guarantee answers which audit question.",
        table: {
          headers: ["Audit question", "Mechanism", "Evidence"],
          rows: [
            ["Is this the same document?", "Canonical form and canonical digest (C14N 1.1, JCS, YAML)", "Canon, canon-rs, Canon-equivalence round trips"],
            ["Did the edit preserve annotations?", "First-class Complement merged on put", "Complement docs, lens-laws workflow, OSCAL catalog fixture"],
            ["Was unsupported input rejected?", "Typed errors and named refusal/opt-out clauses", "LML refusal corpus, plan opt-out histogram, DeltaUnsupportedError"],
            ["Are limits enforced before allocation?", "LML security bounds", "src/lml/bounds.rs, tests/lml_security_bounds.rs"],
            ["Is a generated artifact unchanged?", "SHA-256 manifest and file digest verification", "lutaml-ts generateArtifacts/verifyArtifacts"],
            ["Does the same model behave the same in each runtime?", "Shared conformance corpus and parity inventory", "lutaml-testsuite, moxml-testsuite, parity inventory"],
          ],
          note: "The control map cites the documented mechanism and its evidence. It is an engineering map, not a compliance certification.",
        },
      },
      {
        id: "limits",
        eyebrow: "Boundaries",
        title: "What LutaML does not claim.",
        bullets: [
          "LutaML is not a certification or an accreditation scheme. It provides deterministic primitives that a regulated system can adopt and test.",
          "Cross-runtime parity is tracked, not assumed: the reviewed inventory records passing, partial, missing and Ruby-host-only rows with tracking issues. See the conformance page for the current generated counts.",
          "Canonical equivalence compares document semantics under a chosen profile. It is not a signature format; use the canonical form with your organisation's signing and key-management process.",
        ],
        links: [
          { label: "Conformance proof and parity counts", href: LINKS.conformance },
          { label: "Parity inventory", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Specification",
        title: "Read the formal documents.",
        links: [
          { label: "LutaML specifications", href: "https://www.lutaml.org/docs/" },
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
          { label: "Runtime and package compatibility matrix", href: LINKS.runtimeMatrix },
          { label: "Grammar-backed formats and sealed PARG artifacts", href: LINKS.engineGrammar },
        ],
      },
    ],
    related: [
      { label: "For architects", href: "/for/architects" },
      { label: "Standards and documents", href: "/use-cases/standards-and-documents" },
      { label: "Lossless XML", href: "/use-cases/lossless-xml" },
      { label: "AI agent contracts", href: "/use-cases/ai-agent-contracts" },
    ],
    cta: {
      title: "Map the controls your pipeline needs.",
      body: "Start from the conformance page, run the lens-laws and conformance commands in your own environment, and adopt the primitives that answer your audit questions.",
      actions: [
        { label: "Open the conformance proof", href: LINKS.conformance },
        { label: "Read the State of LutaML 2027", href: LINKS.report },
      ],
    },
  },
];

export const useCasesBySlug = Object.fromEntries(useCases.map((page) => [page.slug, page]));
