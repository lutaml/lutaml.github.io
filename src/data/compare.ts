import type { LandingPage } from "./landing";

const LINKS = {
  conformance: "/conformance",
  migrate: "/migrate",
  useLossless: "/use-cases/lossless-xml",
  useStandards: "/use-cases/standards-and-documents",
  useContracts: "/use-cases/data-contracts-and-apis",
  useAi: "/use-cases/ai-agent-contracts",
  complement:
    "https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc",
  schemaImport:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-import.adoc",
  schemaGeneration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-generation.adoc",
  lensLaws:
    "https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml",
  lmlContract:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc",
  lmlConformance:
    "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-conformance.adoc",
  runtimeMatrix:
    "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc",
  parityInventory:
    "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml",
  canon: "https://github.com/moxml/canon",
  canonRs: "https://github.com/moxml/canon-rs",
  testSuite: "https://github.com/lutaml/lutaml-testsuite",
  report: "/blog/2026-12-31-state-of-lutaml-2027",
};

export const comparisons: LandingPage[] = [
  {
    slug: "linkml",
    path: "/compare/linkml",
    navTitle: "vs LinkML",
    metaTitle: "LutaML vs LinkML — comparison",
    metaDescription:
      "An honest comparison of LutaML and LinkML: semantic modelling and knowledge graphs versus a lossless executable runtime for standards documents and multi-format contracts.",
    eyebrow: "Compare · LinkML",
    title: "LutaML vs LinkML",
    subtitle:
      "LinkML is a mature semantic modelling language for schemas, knowledge graphs and data harmonisation. LutaML is a lossless executable information model with a shared runtime. They solve different parts of the data problem and can be used together.",
    actions: [
      { label: "Read the LinkML documentation", href: "https://linkml.io/linkml/" },
      { label: "See the conformance proof", href: LINKS.conformance },
      { label: "Compare all alternatives", href: "/compare" },
    ],
    sections: [
      {
        id: "where-linkml-wins",
        eyebrow: "Where LinkML wins",
        title: "Semantic modelling and ontology alignment.",
        bullets: [
          "LinkML models data semantically: classes, slots, enumerations, URIs, types and rules are expressed in YAML with a strong ontology and knowledge-graph orientation.",
          "It has a wide generator and tooling ecosystem: Python classes, JSON Schema, JSON-LD, RDF, SQL, documentation and more are generated from one schema.",
          "It has a large community, an open governance process and years of use in data harmonisation, bioregistry-style catalogues and semantic data integration.",
          "If your problem is defining a shared vocabulary and validation rules across datasets and mapping them to RDF or knowledge graphs, LinkML is a direct fit.",
        ],
        links: [
          { label: "LinkML documentation", href: "https://linkml.io/linkml/" },
          { label: "LinkML repository", href: "https://github.com/linkml/linkml" },
        ],
      },
      {
        id: "where-it-stops",
        eyebrow: "Where it stops",
        title: "Schema and validation are not a lossless document runtime.",
        paragraphs: [
          "LinkML is schema- and validation-centred. Its output contract is a schema, generated code, validation results and semantic formats. It is not designed as an editing runtime for existing XML standards documents where comments, processing instructions, mixed content, CDATA, namespace declarations and unknown children must survive a parse-edit-emit cycle.",
          "It also does not present one cross-language execution engine with executable lens laws and a canonical-equivalence oracle for XML, JSON and YAML documents. Those are the properties LutaML is built around.",
        ],
        bullets: [
          "No first-class Complement for unmodelled XML residue.",
          "No executable editing laws (GetPut, PutGet, PutPut, edit-aware put, complement stability) as a CI-enforced contract.",
          "No shared Rust plan executor behind Ruby, Rust, Python, TypeScript and WASM bindings.",
          "No documented native LinkML importer in LutaML today.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "Lens laws workflow", href: LINKS.lensLaws },
          { label: "Runtime matrix", href: LINKS.runtimeMatrix },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Documents, edits and cross-runtime execution.",
        bullets: [
          "You must round-trip existing XML standards documents without losing editorial or structural residue.",
          "You need the same model to parse and emit XML, JSON, YAML, TOML and Hash and to verify equivalence with canonical comparison.",
          "You need the same contract executed in more than one language through a shared engine rather than separate generated libraries.",
          "You need path-addressed editing, incremental projection or validation anchored to real source spans.",
        ],
        links: [
          { label: "Lossless XML use case", href: LINKS.useLossless },
          { label: "Standards and documents use case", href: LINKS.useStandards },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "Keep LinkML for semantics; use LutaML for the runtime.",
        paragraphs: [
          "The practical bridge is JSON Schema. LinkML generates JSON Schema for the structural part of a model; LutaML imports JSON Schema into model classes and can generate XSD, RELAX NG and JSON Schema back. Semantic annotations that JSON Schema cannot express stay in the LinkML schema.",
          "A second pattern is parallel declarations: LinkML owns the vocabulary and ontology, while LutaML owns the lossless document model for the serialized artifacts. Canon checks equivalence of the serialized outputs.",
          "LutaML's Ruby gem also documents RDF and JSON-LD serialization, but LinkML remains the stronger choice for ontology-first semantic modelling.",
        ],
        links: [
          { label: "LutaML schema import guide", href: LINKS.schemaImport },
          { label: "LutaML schema generation guide", href: LINKS.schemaGeneration },
          { label: "LutaML RDF serialization guide", href: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/rdf-serialization.adoc" },
          { label: "LinkML JSON Schema generator", href: "https://linkml.io/linkml/generators/json-schema.html" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["LinkML is a semantic modelling language with many generators", "LinkML documentation and repository (linked above)"],
            ["LutaML preserves unmodelled XML residue across edits", "docs/complement.adoc; lens-laws workflow"],
            ["LutaML has no documented native LinkML importer", "LutaML schema import guide lists XSD, RELAX NG, JSON Schema and YAML Schema only"],
            ["Cross-runtime parity is tracked, not assumed", "docs/parity/inventory.yaml and the conformance page"],
          ],
          note: "This comparison makes no benchmark claim. It states documented scope and links to the sources so a reader can verify each point.",
        },
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "Conformance page", href: LINKS.conformance },
          { label: "State of LutaML 2027", href: LINKS.report },
        ],
      },
    ],
    related: [
      { label: "Lossless XML use case", href: LINKS.useLossless },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
    ],
    cta: {
      title: "Have a LinkML schema and XML documents?",
      body: "Generate JSON Schema from LinkML, import it into LutaML, and test the round trip on a real document with Canon.",
      actions: [
        { label: "Open the migration hub", href: LINKS.migrate },
        { label: "Start with lossless XML", href: LINKS.useLossless },
      ],
    },
  },
  {
    slug: "xsd-generators",
    path: "/compare/xsd-generators",
    navTitle: "vs XSD generators",
    metaTitle: "LutaML vs XSD generators (PolyXML, xsdata, xjc, generateDS, Fern)",
    metaDescription:
      "Where XSD-first code generators win, where generated classes stop, and how LutaML complements them with lossless round-trips and multi-format models.",
    eyebrow: "Compare · XSD generators",
    title: "LutaML vs XSD generators",
    subtitle:
      "PolyXML, xsdata, xjc, generateDS and similar tools compile an XML Schema into typed classes and streaming codecs. LutaML takes a model-first route: import the schema, preserve the unmodelled residue and emit the same model in several formats.",
    actions: [
      { label: "Read the schema import guide", href: LINKS.schemaImport },
      { label: "Compare all alternatives", href: "/compare" },
      { label: "See the conformance proof", href: LINKS.conformance },
    ],
    sections: [
      {
        id: "where-they-win",
        eyebrow: "Where XSD generators win",
        title: "Schema-first compilation and streaming.",
        bullets: [
          "PolyXML compiles W3C XML Schemas into typed data models and streaming codecs across seven languages from a single Rust core; its repository reports more than 99.8% of W3C XSTS schema compilations and more than 96% of round-trip tests in its published W3C test corpus.",
          "xsdata generates Python dataclasses from XSD and other schema languages and supports XML parsing, serialization and schema conversion.",
          "xjc (Jakarta XML Binding) is the long-established XSD-to-Java compiler, and generateDS produces Python classes from XSD.",
          "Fern is an API-definition SDK and documentation generator over OpenAPI, AsyncAPI and Protobuf; it is not an XSD compiler, and its XML support is driven by OpenAPI metadata rather than XSD input.",
          "These tools are the right choice when the schema is the source of truth, the job is to generate typed code broadly across languages, or high-throughput streaming XML parsing is the main requirement.",
        ],
        links: [
          { label: "PolyXML", href: "https://github.com/polyxml/PolyXML" },
          { label: "xsdata", href: "https://xsdata.readthedocs.io/en/latest/" },
          { label: "generateDS", href: "https://pypi.org/project/generateDS/" },
          { label: "Jakarta XML Binding (xjc)", href: "https://github.com/eclipse-ee4j/jaxb-ri" },
          { label: "Fern", href: "https://buildwithfern.com/" },
          { label: "Fern repository", href: "https://github.com/fern-api/fern" },
        ],
      },
      {
        id: "where-they-stop",
        eyebrow: "Where they stop",
        title: "Generated classes model the declared schema, not the whole document.",
        paragraphs: [
          "A generator derives classes from the schema's declared elements, attributes and types. Anything the schema does not describe, such as comments, processing instructions, extension elements from another vocabulary, namespace prefix spellings or mixed-content residue, has no field in the generated class and is not guaranteed to survive a parse-and-emit cycle.",
          "The generated model is also source-language-specific. It does not provide one cross-language runtime with executable lens laws, canonical equivalence and lossless editing across XML, JSON, YAML and TOML.",
        ],
        bullets: [
          "No first-class Complement for unmodelled XML residue and no merge-on-put guarantee.",
          "No executable lens laws (GetPut, PutGet, PutPut, edit-aware put, complement stability).",
          "Generated classes are tied to the generator's target language rather than one shared plan executor.",
          "LutaML does not publish a W3C XSTS conformance score comparable to PolyXML's; it should not be read as a drop-in replacement for an XSD-first compiler's coverage.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "Lens laws workflow", href: LINKS.lensLaws },
          { label: "PolyXML W3C XSTS test corpus", href: "https://github.com/polyxml/polyxml-w3c-tests" },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Editing, round-tripping and multi-format delivery.",
        bullets: [
          "You need to parse an existing document, edit a modelled value and re-emit it without losing comments, processing instructions, namespaces or unknown children.",
          "You want one model to emit XML, JSON, YAML and TOML and to compare outputs with canonical equivalence.",
          "You want to start from an XSD but treat the model as the source of truth for editing, validation and schema regeneration.",
          "You need path-addressed edits, incremental delta put or live models with source offsets.",
        ],
        links: [
          { label: "Lossless XML use case", href: LINKS.useLossless },
          { label: "XSD features guide", href: "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-8-0-xsd-features.adoc" },
          { label: "Schema import guide", href: LINKS.schemaImport },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "Generate for speed; model for fidelity.",
        paragraphs: [
          "A practical pattern is to use PolyXML or xsdata where their strengths apply, such as compiling a very large schema into streaming parsers across languages, and to use LutaML for the document model that must round-trip and be edited.",
          "For a schema-first migration, import the XSD into LutaML directly. The XSD features guide documents XSD generation, parsing, code generation, custom XSD types and pre-parse validation. Compare the round-trip output with Canon and keep the diff as the acceptance check.",
          "If Fern is already generating SDKs from your OpenAPI description, keep it there; add LutaML for the payload or standards-document model and export JSON Schema for the API layer.",
        ],
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
          { label: "Canon", href: LINKS.canon },
          { label: "Layer the XSD bridge with JSON Schema", href: "/compare/openapi-typespec-smithy" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["PolyXML compiles XSD to 7 languages and publishes W3C XSTS results", "PolyXML README and polyxml-w3c-tests repository"],
            ["xsdata generates Python dataclasses from XSD and other schemas", "xsdata documentation"],
            ["Fern accepts OpenAPI, AsyncAPI and Protobuf, not XSD", "Fern documentation and repository"],
            ["LutaML preserves unmodelled XML residue", "docs/complement.adoc; lens-laws workflow"],
            ["LutaML imports XSD and generates XSD", "docs/_guides/schema-import.adoc; 0-8-0-xsd-features.adoc"],
          ],
          note: "No benchmark or conformance result is inferred across tools. The PolyXML conformance figures are PolyXML's own published results and are linked, not reproduced here.",
        },
        links: [
          { label: "PolyXML repository", href: "https://github.com/polyxml/PolyXML" },
          { label: "Canonicalization: W3C XML C14N 1.1", href: "https://www.w3.org/TR/xml-c14n11/" },
          { label: "Conformance page", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "Lossless XML use case", href: LINKS.useLossless },
      { label: "Standards and documents use case", href: LINKS.useStandards },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
      { label: "Compare with LinkML", href: "/compare/linkml" },
    ],
    cta: {
      title: "Test an XSD round trip in LutaML.",
      body: "Import the schema, parse a representative document, edit one attribute and compare the emitted XML with the original using Canon.",
      actions: [
        { label: "Open the migration hub", href: LINKS.migrate },
        { label: "Read the lossless XML use case", href: LINKS.useLossless },
      ],
    },
  },
  {
    slug: "pydantic",
    path: "/compare/pydantic",
    navTitle: "vs Pydantic and msgspec",
    metaTitle: "LutaML vs Pydantic, msgspec and datamodel-code-generator",
    metaDescription:
      "Python validation and code generation versus a cross-language lossless runtime: where Pydantic, msgspec and datamodel-code-generator win and how to combine them with LutaML.",
    eyebrow: "Compare · Pydantic and msgspec",
    title: "LutaML vs Pydantic, msgspec and datamodel-code-generator",
    subtitle:
      "Pydantic and msgspec are excellent Python validation and serialization libraries. LutaML's Python runtime is newer and smaller; its reason to exist is the shared lossless contract across languages and XML standards.",
    actions: [
      { label: "Read Pydantic documentation", href: "https://docs.pydantic.dev/latest/" },
      { label: "Read the Python runtime", href: "https://github.com/lutaml/lutaml-py" },
      { label: "Compare all alternatives", href: "/compare" },
    ],
    sections: [
      {
        id: "where-they-win",
        eyebrow: "Where Pydantic wins",
        title: "Python ergonomics, HTTP integration and ecosystem.",
        bullets: [
          "Pydantic is the default validation library for Python web services: type hints, dataclass-like models, JSON Schema generation and first-class FastAPI integration.",
          "It is mature, widely deployed and supported by a large ecosystem of validators, settings libraries and code generators.",
          "msgspec is a fast serialization and validation library with built-in JSON, MessagePack, YAML and TOML support and low overhead.",
          "datamodel-code-generator turns OpenAPI, JSON Schema, GraphQL, Avro, Protobuf and more into Pydantic models, dataclasses, TypedDict and msgspec Structs, which makes it an effective bridge from API descriptions to Python.",
          "If your problem is validating HTTP requests and responses in Python, these tools are the natural default.",
        ],
        links: [
          { label: "Pydantic documentation", href: "https://docs.pydantic.dev/latest/" },
          { label: "msgspec repository", href: "https://github.com/msgspec/msgspec" },
          { label: "datamodel-code-generator", href: "https://github.com/datamodel-code-generator/datamodel-code-generator" },
        ],
      },
      {
        id: "where-they-stop",
        eyebrow: "Where they stop",
        title: "One language, one data model, no lossless XML runtime.",
        paragraphs: [
          "Pydantic and msgspec define Python objects. They do not define a shared executable model that Ruby, Rust, Python and TypeScript run through one engine, and lossless round-tripping of XML standards documents is not their contract: comments, processing instructions, CDATA, mixed content and namespace prefix residue are outside a Python model's declared fields.",
          "They also do not provide executable editing laws, incremental projection with byte parity, path-addressed patch composition or a Canon-equivalent oracle across XML, JSON and YAML.",
        ],
        bullets: [
          "Python-only runtime; no shared plan executor across languages.",
          "XML support is not the core contract and does not preserve unmodelled document residue by default.",
          "No lens-laws CI contract or canonical-equivalence oracle.",
          "LutaML's Python runtime is at the 0.1.x line with tracked parity gaps, so Pydantic has a clear maturity advantage for Python-native HTTP models.",
        ],
        links: [
          { label: "LutaML runtime matrix", href: LINKS.runtimeMatrix },
          { label: "Parity inventory", href: LINKS.parityInventory },
          { label: "Complement documentation", href: LINKS.complement },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Cross-language contracts and standards documents.",
        bullets: [
          "The same model must be validated and serialized in Ruby, Rust, Python and TypeScript with shared LML contracts and conformance fixtures.",
          "The payload is an XML standards document that must round-trip with its comments, namespaces and mixed content intact.",
          "You need exact decimal and integer lexical preservation on the wire (portable-exact-json-v1) and named refusal of coercion.",
          "You need to generate XSD and RELAX NG as well as JSON Schema from one model.",
        ],
        links: [
          { label: "AI agent contracts use case", href: LINKS.useAi },
          { label: "Data contracts and APIs use case", href: LINKS.useContracts },
          { label: "LML contract reference", href: LINKS.lmlContract },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "Pydantic at the API edge; LutaML for the document contract.",
        paragraphs: [
          "Keep Pydantic at the HTTP boundary where FastAPI and Python type hints are the idiomatic choice. Use LutaML for the document or standards model underneath, and export JSON Schema from LutaML when the API needs the payload schema.",
          "For Python services that must read standards XML, use lutaml-py's `lutaml.compile` and `lutaml.load` for generated model codecs over the Rust engine; the PyPI package documents the pure-LML runtime, portable bundle validation and optional canonical-equivalence surface.",
          "A JSON Schema bridge runs in both directions: generate JSON Schema from a LutaML model and feed it to datamodel-code-generator, or import a JSON Schema into LutaML.",
        ],
        links: [
          { label: "lutaml-py README", href: "https://github.com/lutaml/lutaml-py" },
          { label: "LutaML schema generation", href: LINKS.schemaGeneration },
          { label: "LutaML schema import", href: LINKS.schemaImport },
          { label: "datamodel-code-generator JSON Schema input", href: "https://github.com/datamodel-code-generator/datamodel-code-generator" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["Pydantic integrates with FastAPI and generates JSON Schema", "Pydantic documentation"],
            ["msgspec supports JSON, MessagePack, YAML and TOML", "msgspec repository"],
            ["lutaml-py exposes compile/load, portable bundle validation and optional canon", "lutaml-py README and PyPI description"],
            ["Cross-runtime parity is tracked with open gaps", "docs/parity/inventory.yaml; /conformance"],
          ],
          note: "No speed comparison is claimed. Benchmarks depend on workload, version and hardware; measure against your own fixtures.",
        },
        links: [
          { label: "lutaml-py repository", href: "https://github.com/lutaml/lutaml-py" },
          { label: "Conformance page", href: LINKS.conformance },
          { label: "State of LutaML 2027", href: LINKS.report },
        ],
      },
    ],
    related: [
      { label: "AI agent contracts use case", href: LINKS.useAi },
      { label: "For developers", href: "/for/developers" },
      { label: "For AI engineers", href: "/for/ai-engineers" },
      { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
    ],
    cta: {
      title: "Bridge Python and the document contract.",
      body: "Export JSON Schema from a LutaML model for Pydantic tooling, or import a JSON Schema into LutaML and test a lossless XML round trip with Canon.",
      actions: [
        { label: "Open the migration hub", href: LINKS.migrate },
        { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
      ],
    },
  },
  {
    slug: "openapi-typespec-smithy",
    path: "/compare/openapi-typespec-smithy",
    navTitle: "vs OpenAPI, TypeSpec and Smithy",
    metaTitle: "LutaML vs OpenAPI, TypeSpec and Smithy",
    metaDescription:
      "API contract languages describe endpoints and payloads; LutaML models documents and data losslessly. Where each fits and how to connect them through JSON Schema.",
    eyebrow: "Compare · OpenAPI, TypeSpec and Smithy",
    title: "LutaML vs OpenAPI 3.1, TypeSpec and Smithy",
    subtitle:
      "OpenAPI, TypeSpec and Smithy are API contract languages: they describe services, operations and payload schemas. LutaML is a document and data modelling runtime that can also model the API description documents themselves without losing their content.",
    actions: [
      { label: "OpenAPI 3.1 specification", href: "https://spec.openapis.org/oas/v3.1.1.html" },
      { label: "TypeSpec", href: "https://typespec.io/" },
      { label: "Smithy", href: "https://smithy.io/" },
    ],
    sections: [
      {
        id: "where-they-win",
        eyebrow: "Where they win",
        title: "Service contracts, SDK generation and API ecosystems.",
        bullets: [
          "OpenAPI 3.1 is the broad industry standard for describing HTTP APIs, with a huge tooling ecosystem for documentation, mocking, validation and code generation.",
          "TypeSpec is a language for defining APIs that emits OpenAPI, JSON Schema and other artefacts, with strong editor tooling and first-class support for multiple protocols.",
          "Smithy is a service-definition IDL with strong modelling features for RPC and HTTP services and a mature code generation ecosystem, especially in the AWS ecosystem.",
          "If your question is how a client calls an HTTP or RPC service, these are the right tools.",
        ],
        links: [
          { label: "OpenAPI Specification 3.1.1", href: "https://spec.openapis.org/oas/v3.1.1.html" },
          { label: "TypeSpec documentation", href: "https://typespec.io/" },
          { label: "Smithy documentation", href: "https://smithy.io/" },
        ],
      },
      {
        id: "where-they-stop",
        eyebrow: "Where they stop",
        title: "An endpoint contract is not a lossless document model.",
        paragraphs: [
          "API contracts describe operations, parameters, headers and message schemas. They are not designed to model arbitrary existing XML documents: namespaces, mixed content, comments, processing instructions, CDATA, XSD and RELAX NG constraints, or editorial residue from a published standard fall outside their purpose.",
          "They also do not supply an editing runtime with executable lens laws, Complement preservation, incremental projection or canonical-equivalence verification across XML, JSON and YAML.",
        ],
        bullets: [
          "No lossless parse-edit-emit for XML documents with unmodelled residue.",
          "No XSD or RELAX NG model import and generation.",
          "No executable lens laws or canonical-equivalence oracle.",
          "API contract languages do not run a shared model plan engine in Ruby, Rust, Python and TypeScript.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "Lens laws workflow", href: LINKS.lensLaws },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Document models, payload fidelity and cross-format contracts.",
        bullets: [
          "The contract covers documents or records that exist as XML, JSON, YAML and TOML, not only request/response messages.",
          "You need the OpenAPI or AsyncAPI document itself to round-trip losslessly while tooling edits or annotates it.",
          "You need the payload schema generated from an executable model with validation, exact numeric encoding and canonical identity.",
          "You need one model shared by service code, document pipelines and schema exports such as XSD and JSON Schema.",
        ],
        links: [
          { label: "Data contracts and APIs use case", href: LINKS.useContracts },
          { label: "lutaml/lutaml-openapi", href: "https://github.com/lutaml/lutaml-openapi" },
          { label: "lutaml/lutaml-asyncapi", href: "https://github.com/lutaml/lutaml-asyncapi" },
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "Describe the service in OpenAPI; model the document in LutaML.",
        paragraphs: [
          "Keep the service contract in OpenAPI, TypeSpec or Smithy. Model the document payloads and standards formats in LutaML and generate JSON Schema from the model for the API's schema components.",
          "LutaML can also model the OpenAPI 3.0/3.1 and AsyncAPI 2.x/3.x documents themselves as lossless LutaML models, so a pipeline that annotates or transforms API descriptions can round-trip them without losing extensions, vendor fields or formatting-sensitive content.",
          "The two layers do not overlap: the API contract answers who calls what; the executable model answers what the document means and how it survives a round trip.",
        ],
        links: [
          { label: "lutaml/lutaml-openapi", href: "https://github.com/lutaml/lutaml-openapi" },
          { label: "lutaml/lutaml-asyncapi", href: "https://github.com/lutaml/lutaml-asyncapi" },
          { label: "LutaML schema generation", href: LINKS.schemaGeneration },
          { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["OpenAPI 3.1 is the HTTP API description specification", "OpenAPI Specification 3.1.1"],
            ["TypeSpec emits API artefacts including OpenAPI", "TypeSpec documentation"],
            ["Smithy is a service-definition IDL", "Smithy documentation"],
            ["LutaML models OpenAPI and AsyncAPI documents losslessly", "lutaml/lutaml-openapi, lutaml/lutaml-asyncapi"],
            ["LutaML has no HTTP server or SDK generator", "LutaML documentation scope: modelling and serialization runtime"],
          ],
          note: "LutaML does not compete with API gateways, servers or SDK generators. The comparison is about where the data model lives.",
        },
        links: [
          { label: "lutaml-openapi repository", href: "https://github.com/lutaml/lutaml-openapi" },
          { label: "lutaml-asyncapi repository", href: "https://github.com/lutaml/lutaml-asyncapi" },
          { label: "Conformance page", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "Data contracts and APIs use case", href: LINKS.useContracts },
      { label: "Compare with ODCS and MCP", href: "/compare/odcs-mcp" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
      { label: "For architects", href: "/for/architects" },
    ],
    cta: {
      title: "Model the payload behind the API.",
      body: "Export JSON Schema from a LutaML model for your OpenAPI components, and test a lossless round trip of the API description itself with lutaml-openapi.",
      actions: [
        { label: "Read the data contracts use case", href: LINKS.useContracts },
        { label: "Open the migration hub", href: LINKS.migrate },
      ],
    },
  },
  {
    slug: "odcs-mcp",
    path: "/compare/odcs-mcp",
    navTitle: "vs ODCS and MCP",
    metaTitle: "LutaML vs ODCS and MCP",
    metaDescription:
      "ODCS is contract metadata and MCP is an agent tool protocol. LutaML is the executable model layer beneath both; here is the boundary and the integration pattern.",
    eyebrow: "Compare · ODCS and MCP",
    title: "LutaML vs ODCS and MCP",
    subtitle:
      "ODCS standardises data-contract metadata and MCP standardises how agents call tools. Neither is an executable model runtime. LutaML supplies the executable model, canonical identity and refusal boundaries underneath them.",
    actions: [
      { label: "ODCS standard", href: "https://bitol-io.github.io/open-data-contract-standard/" },
      { label: "Model Context Protocol", href: "https://modelcontextprotocol.io/" },
      { label: "Compare all alternatives", href: "/compare" },
    ],
    sections: [
      {
        id: "where-they-win",
        eyebrow: "Where they win",
        title: "Contract governance and agent tool interoperability.",
        bullets: [
          "ODCS (Open Data Contract Standard, hosted by BITOL) gives organisations a common YAML format for data contracts: ownership, terms, service levels, quality rules and references to schema definitions.",
          "It is vendor-neutral, readable by data catalogs and contract registries, and focuses on the organisational and governance layer of a data contract.",
          "MCP (Model Context Protocol) standardises how AI assistants discover and call tools and resources, with a growing ecosystem of clients and servers.",
          "If your problem is publishing contractual metadata across teams or connecting an agent to tools, ODCS and MCP are the standards to adopt.",
        ],
        links: [
          { label: "ODCS documentation", href: "https://bitol-io.github.io/open-data-contract-standard/" },
          { label: "Model Context Protocol", href: "https://modelcontextprotocol.io/" },
        ],
      },
      {
        id: "where-they-stop",
        eyebrow: "Where they stop",
        title: "Metadata and transport are not execution semantics.",
        paragraphs: [
          "An ODCS document describes a contract; it does not execute it. It does not by itself validate a payload, canonicalize a document, enforce an exact numeric encoding or provide a multi-language runtime with editing laws and lossless XML preservation.",
          "MCP defines how a tool is described and invoked. It does not define your domain model, how decimals are encoded on the wire, what the canonical identity of a payload is, or when a value must be refused rather than coerced.",
        ],
        bullets: [
          "ODCS has no executable validation model or canonical-equivalence oracle.",
          "MCP is a protocol, not a data modelling language or schema validator.",
          "Neither ships a lossless XML model with Complement preservation.",
          "LutaML does not ship an ODCS-native importer/exporter or an MCP server today; treat those as integration work.",
        ],
        links: [
          { label: "LutaML TypeScript runtime surface", href: "https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md" },
          { label: "Complement documentation", href: LINKS.complement },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Executable payload contracts with exact values.",
        bullets: [
          "The contract must validate payloads and enforce exact values: integers, decimals, rationals and floats as exact lexical strings, with JSON numbers refused.",
          "Consumers need a canonical SHA-256 identity for bundles and documents, and deterministic generated models, codecs and checksummed manifests.",
          "The same model is consumed across Ruby, Rust, Python and TypeScript, or is a lossless XML standards document.",
          "Refusals must be explicit and structured so an agent or pipeline can react to a reason instead of a generic parse error.",
        ],
        links: [
          { label: "AI agent contracts use case", href: LINKS.useAi },
          { label: "Data contracts and APIs use case", href: LINKS.useContracts },
          { label: "LML contract reference", href: LINKS.lmlContract },
          { label: "LML conformance reference", href: LINKS.lmlConformance },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "ODCS for metadata, LutaML for the model, MCP for transport.",
        paragraphs: [
          "Keep the organisational contract in ODCS. Define the payload model in LutaML and generate JSON Schema for the ODCS schema reference or the MCP tool description. At runtime, validate payloads with LutaML and return the canonical checksum and structured validation outcome alongside the result.",
          "For an agent tool, wrap the validated operation in an MCP server you already operate. The tool description carries the generated JSON Schema; the handler loads the input with a strict loader, acts on the validated model and includes the document checksum in the response so the caller can detect drift.",
          "This division keeps governance metadata, executable semantics and transport in the layers designed for them.",
        ],
        links: [
          { label: "AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
          { label: "LutaML schema generation", href: LINKS.schemaGeneration },
          { label: "For AI engineers", href: "/for/ai-engineers" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["ODCS is a data-contract metadata standard", "BITOL Open Data Contract Standard documentation"],
            ["MCP standardises tool and resource protocol", "Model Context Protocol documentation"],
            ["LutaML ships strict exact-value JSON and structured refusal codes", "lutaml-ts runtime surface; lutaml-rs README"],
            ["LutaML ships security bounds before materialization", "lutaml-rs src/lml/bounds.rs and tests/lml_security_bounds.rs"],
            ["LutaML has no ODCS importer or MCP server today", "LutaML repository and documentation scope"],
          ],
          note: "The integration pattern is a documented composition, not a claim that the pieces are packaged together.",
        },
        links: [
          { label: "TypeScript runtime surface", href: "https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md" },
          { label: "Security bounds source", href: "https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs" },
          { label: "Conformance page", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "AI agent contracts use case", href: LINKS.useAi },
      { label: "For AI engineers", href: "/for/ai-engineers" },
      { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
    ],
    cta: {
      title: "Put an executable model under your contract.",
      body: "Generate a JSON Schema from a LutaML model for your ODCS or MCP definition, then validate payloads with the strict loader and return the canonical checksum.",
      actions: [
        { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
        { label: "Open the migration hub", href: LINKS.migrate },
      ],
    },
  },
  {
    slug: "metaschema",
    path: "/compare/metaschema",
    navTitle: "vs NIST Metaschema",
    metaTitle: "LutaML vs NIST Metaschema (Java and XSLT)",
    metaDescription:
      "NIST Metaschema is the official reference framework for OSCAL and Metaschema-defined standards. LutaML offers lossless round-trip models and multi-runtime execution; here is how they differ and combine.",
    eyebrow: "Compare · NIST Metaschema",
    title: "LutaML vs NIST Metaschema Java and XSLT",
    subtitle:
      "NIST Metaschema is the normative modelling framework behind OSCAL, with an official Java implementation and XSLT transformation pipelines. LutaML implements Metaschema-defined standards as lossless editable models for multi-format pipelines. They serve different purposes and combine well.",
    actions: [
      { label: "NIST Metaschema", href: "https://pages.nist.gov/metaschema/" },
      { label: "metaschema-java", href: "https://github.com/usnistgov/metaschema-java" },
      { label: "metaschema-xslt", href: "https://github.com/usnistgov/metaschema-xslt" },
    ],
    sections: [
      {
        id: "where-metaschema-wins",
        eyebrow: "Where NIST Metaschema wins",
        title: "Normative authority for OSCAL and Metaschema standards.",
        bullets: [
          "Metaschema is NIST's own model-definition framework; its Java implementation and XSLT pipelines are the official reference used by NIST and the OSCAL tooling ecosystem.",
          "The Java framework provides model composition, constraint validation and schema/transformation generation for Metaschema-defined models, and the XSLT pipelines produce XML and JSON transformations.",
          "For OSCAL conformance and publication, the NIST toolchain is the authoritative implementation and the right reference when a question is what the standard requires.",
          "The documentation at pages.nist.gov/metaschema defines the modelling constructs and the official tooling around them.",
        ],
        links: [
          { label: "NIST Metaschema documentation", href: "https://pages.nist.gov/metaschema/" },
          { label: "metaschema-java", href: "https://github.com/usnistgov/metaschema-java" },
          { label: "metaschema-xslt", href: "https://github.com/usnistgov/metaschema-xslt" },
          { label: "NIST OSCAL", href: "https://pages.nist.gov/OSCAL/" },
        ],
      },
      {
        id: "where-it-stops",
        eyebrow: "Where it stops",
        title: "A single-standard reference stack, not a polyglot lossless runtime.",
        paragraphs: [
          "NIST Metaschema is designed around Metaschema-defined models and its Java/XSLT toolchain. It is not a general-purpose multi-format runtime for arbitrary XML, JSON, YAML and TOML models across Ruby, Rust, Python and TypeScript.",
          "It does not present an editing runtime with a first-class Complement for unmodelled document residue, executable lens laws, incremental projection or path-addressed patching. Its transformation pipelines are batch transforms rather than edit-preserving document merges.",
        ],
        bullets: [
          "Java/XSLT toolchain rather than a native runtime embedded in Ruby, Rust, Python and TypeScript applications.",
          "No Complement or edit-preserving merge for documents carrying unmodelled XML residue.",
          "No executable lens-laws contract or incremental projection.",
          "Scope is Metaschema-defined models rather than arbitrary schemas and standards documents.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "Lens laws workflow", href: LINKS.lensLaws },
          { label: "Runtime matrix", href: LINKS.runtimeMatrix },
        ],
      },
      {
        id: "when-lutaml",
        eyebrow: "When to choose LutaML",
        title: "Lossless models in Ruby and Metanorma pipelines.",
        bullets: [
          "You are integrating an OSCAL or Metaschema-defined standard into Ruby, Rust, Python or TypeScript applications and need executable model classes.",
          "You need to parse, annotate and re-emit OSCAL documents without losing comments, namespaces or extension content, and compare the result with Canon.",
          "You need the same model to emit XML, JSON and YAML and to share a Metaschema-derived contract across runtimes.",
          "You already publish with Metanorma and need OSCAL content integrated with the Metanorma toolchain.",
        ],
        links: [
          { label: "lutaml/oscal", href: "https://github.com/lutaml/oscal" },
          { label: "lutaml/metaschema", href: "https://github.com/lutaml/metaschema" },
          { label: "metanorma-plugin-oscal", href: "https://github.com/metanorma/metanorma-plugin-oscal" },
          { label: "OSCAL and Metaschema case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
        ],
      },
      {
        id: "use-both",
        eyebrow: "How to use both",
        title: "NIST Metaschema validates; LutaML edits and delivers.",
        paragraphs: [
          "Use the NIST Metaschema Java framework and XSLT pipelines as the normative validation and transformation authority for OSCAL. Their results define conformance to the NIST standard.",
          "Use lutaml/oscal and lutaml/metaschema for lossless editing inside Ruby and Metanorma workflows: the OSCAL gem generates 226 model classes for OSCAL 1.2.1 from the official NIST Metaschema definitions and supports XML, JSON and YAML serialization with round-trip fidelity. lutaml/metaschema parses NIST Metaschema definitions directly.",
          "A healthy pipeline runs both: LutaML carries the document through editing and multi-format delivery, Canon checks that the edited document is equivalent apart from the intended change, and the NIST toolchain performs the authoritative conformance validation before publication.",
        ],
        links: [
          { label: "lutaml/oscal", href: "https://github.com/lutaml/oscal" },
          { label: "lutaml/metaschema", href: "https://github.com/lutaml/metaschema" },
          { label: "Canon", href: LINKS.canon },
          { label: "metanorma-plugin-oscal", href: "https://github.com/metanorma/metanorma-plugin-oscal" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof and boundaries",
        title: "Claims and their sources.",
        table: {
          headers: ["Claim", "Source"],
          rows: [
            ["Metaschema is NIST's framework with official Java and XSLT implementations", "pages.nist.gov/metaschema, usnistgov/metaschema-java, usnistgov/metaschema-xslt"],
            ["lutaml/oscal generates 226 model classes for OSCAL 1.2.1 from official NIST Metaschema definitions", "lutaml/oscal README"],
            ["lutaml/metaschema parses NIST Metaschema definitions", "lutaml/metaschema repository and RubyGems metadata"],
            ["LutaML preserves unmodelled residue and checks canonical equivalence", "docs/complement.adoc; Canon; lens-laws workflow"],
            ["LutaML is not a substitute for NIST's authoritative OSCAL validation", "NIST Metaschema documentation; LutaML scope"],
          ],
          note: "The goal is separation of responsibilities. Use the normative implementation for conformance and LutaML for the executable editing model.",
        },
        links: [
          { label: "lutaml/oscal repository", href: "https://github.com/lutaml/oscal" },
          { label: "NIST OSCAL content", href: "https://github.com/usnistgov/oscal-content" },
          { label: "Conformance page", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "Standards and documents use case", href: LINKS.useStandards },
      { label: "For standards editors", href: "/for/standards-editors" },
      { label: "Compare with LinkML", href: "/compare/linkml" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
    ],
    cta: {
      title: "Read the OSCAL and Metaschema case study.",
      body: "The case study shows how the OSCAL model set is generated from NIST Metaschema definitions and how a lossless round trip is verified with Canon.",
      actions: [
        { label: "Read the case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
        { label: "Open the migration hub", href: LINKS.migrate },
      ],
    },
  },
];

export const comparisonsBySlug = Object.fromEntries(
  comparisons.map((page) => [page.slug, page]),
);
