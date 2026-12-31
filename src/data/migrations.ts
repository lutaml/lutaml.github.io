import type { LandingPage } from "./landing";

const LINKS = {
  schemaImport:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-import.adoc",
  schemaGeneration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/schema-generation.adoc",
  xsdFeatures:
    "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-8-0-xsd-features.adoc",
  xsdTypeMigration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/xsd-type-migration.adoc",
  nsRestructuring:
    "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-8-0-namespace-restructuring.adoc",
  nsApiMigration:
    "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-9-0-namespace-api-migration.adoc",
  shaleGuide:
    "https://github.com/lutaml/lutaml/blob/main/docs/_migrations/0-1-0-migrate-from-shale.adoc",
  shaleComparison:
    "https://github.com/lutaml/lutaml/blob/main/docs/_pages/comparison-with-shale.adoc",
  renameDigest:
    "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-lutaml-rename",
  migrationIssue: "https://github.com/lutaml/lutaml/issues/1409",
  lmlCrossLanguage:
    "https://github.com/lutaml/lutaml/blob/main/docs/_guides/lml-cross-language.adoc",
  complement:
    "https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc",
  compatibilityShim: "https://rubygems.org/gems/lutaml-model",
  lutamlGem: "https://rubygems.org/gems/lutaml",
  rngRepo: "https://github.com/lutaml/rng",
  metaschemaRepo: "https://github.com/lutaml/metaschema",
  oscalRepo: "https://github.com/lutaml/oscal",
  openapiRepo: "https://github.com/lutaml/lutaml-openapi",
  asyncapiRepo: "https://github.com/lutaml/lutaml-asyncapi",
  lutamlPy: "https://github.com/lutaml/lutaml-py",
  lutamlTs: "https://github.com/lutaml/lutaml-ts",
  lutamlRs: "https://github.com/lutaml/lutaml-rs",
  conformance: "/conformance",
  playground: "/playground",
  compare: "/compare",
  audit: "/why-lutaml#audit",
};

export const migrations: LandingPage[] = [
  {
    slug: "xsd",
    path: "/migrate/xsd",
    navTitle: "From XSD",
    metaTitle: "Migrate from XSD to LutaML",
    metaDescription:
      "Import XSD schemas into LutaML models or LML source, generate XSD back from models, and verify round-trip compatibility.",
    eyebrow: "Migrate · XSD",
    title: "From XSD to LutaML models",
    subtitle:
      "LutaML imports W3C XML Schema into Ruby model classes or LML source and generates XSD from models. Import the schema, round-trip a real document, and decide where the model becomes the source of truth.",
    actions: [
      { label: "Schema import guide", href: LINKS.schemaImport },
      { label: "XSD features guide", href: LINKS.xsdFeatures },
      { label: "Try the playground", href: LINKS.playground },
    ],
    sections: [
      {
        id: "what-you-have",
        eyebrow: "Starting point",
        title: "An XSD schema and documents that follow it.",
        paragraphs: [
          "XSD describes a document's structure and types. Generated classes from an XSD-first compiler cover the declared shape; LutaML adds a lossless round trip and multi-format emission. The import creates `Lutaml::Model::Serializable` classes with XML mappings, and the reverse direction generates XSD from a model.",
        ],
      },
      {
        id: "steps",
        eyebrow: "Steps",
        title: "Import, verify, then edit.",
        steps: [
          {
            title: "Generate model classes from the XSD.",
            body: "Call `Lutaml::Model::Schema.from_xml` with the schema text. It resolves XSD imports and includes itself and returns generated Ruby sources; pass `create_files: true` and `output_dir:` to write them to disk, or `load_classes: true` to load the classes before returning.",
            links: [{ label: "XSD import reference", href: LINKS.schemaImport }],
          },
          {
            title: "Or translate the XSD to LML.",
            body: "`Lutaml::Lml.from_xsd` translates an XSD document into LML source text. For the supported subset (top-level elements with inline or named complex types, sequences, cardinality, builtin and simple types, direct attributes and the target namespace), compiling the LML and generating XSD reproduces the source schema. Unsupported constructs are skipped rather than mis-emitted.",
            links: [{ label: "XSD to LML reference", href: LINKS.schemaImport }],
          },
          {
            title: "Round-trip a real document and compare with Canon.",
            body: "Parse a representative document with the generated model, edit a modelled value, emit it again, and compare the original and emitted documents with Canon. Unmodelled residue is preserved through the Complement.",
            links: [
              { label: "Complement documentation", href: LINKS.complement },
              { label: "Canon", href: "https://github.com/moxml/canon" },
            ],
          },
          {
            title: "Generate XSD from the model when the model is the source of truth.",
            body: "Use `Lutaml::Model::Schema.to_xsd` or `Lutaml::Xml::Schema::XsdSchema.generate` to emit XSD from a LutaML model.",
            links: [{ label: "XSD features guide", href: LINKS.xsdFeatures }],
          },
        ],
        code: [
          {
            label: "Ruby: import XSD into model classes",
            language: "ruby",
            code: `require "lutaml/model"

Lutaml::Model::Schema.from_xml(
  File.read("person.xsd"),
  options: { output_dir: "lib/models", create_files: true }
)`,
          },
          {
            label: "Ruby: XSD to LML and back to XSD",
            language: "ruby",
            code: `require "lutaml/lml"

lml = Lutaml::Lml.from_xsd(File.read("person.xsd"))
classes = Lutaml::Lml.compile(lml, namespace: MyModels)
regenerated = Lutaml::Xml::Schema::XsdSchema.generate(MyModels::Person)`,
          },
        ],
        note: "The commands and API names above are taken from docs/_guides/schema-import.adoc in lutaml/lutaml. Run them against your own schema and keep the Canon comparison as the acceptance test.",
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What the XSD importer does and does not cover.",
        bullets: [
          "XSD to LML skips constructs without an LML representation yet: group references, wildcards, simpleContent/complexContent extensions, key/unique constraints and facet restrictions. They are skipped rather than mis-emitted.",
          "JSON Schema and RELAX NG to LML importers are not available yet; the Ruby-source importers remain the way to import those formats.",
          "LutaML does not publish a W3C XSTS conformance score. If your requirement is an XSD-first compiler with published XSTS coverage across seven languages, evaluate PolyXML or xsdata as well; see the comparison page.",
          "Namespace API changes between 0.8 and 0.12 are documented in the migration guides; follow them if you are upgrading an existing lutaml-model project.",
        ],
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "Namespace restructuring migration", href: LINKS.nsRestructuring },
          { label: "XSD type migration", href: LINKS.xsdTypeMigration },
          { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
        ],
      },
      {
        id: "proof",
        eyebrow: "Proof",
        title: "Documentation and reproduction.",
        links: [
          { label: "Schema import guide", href: LINKS.schemaImport },
          { label: "XSD features guide", href: LINKS.xsdFeatures },
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
          { label: "XSD type migration", href: LINKS.xsdTypeMigration },
          { label: "Conformance proof", href: LINKS.conformance },
        ],
      },
    ],
    related: [
      { label: "Lossless XML use case", href: "/use-cases/lossless-xml" },
      { label: "From RELAX NG", href: "/migrate/relax-ng" },
      { label: "From Metaschema", href: "/migrate/metaschema" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
    ],
    cta: {
      title: "Run the audit on one schema.",
      body: "Bring one XSD and one representative document. Import the schema, round-trip the document and compare with Canon before committing to a broader migration.",
      actions: [
        { label: "See the audit checklist", href: LINKS.audit },
        { label: "Browse all migration guides", href: "/migrate" },
      ],
    },
  },
  {
    slug: "relax-ng",
    path: "/migrate/relax-ng",
    navTitle: "From RELAX NG",
    metaTitle: "Migrate from RELAX NG to LutaML",
    metaDescription:
      "Import RELAX NG XML (.rng) and compact (.rnc) schemas into LutaML model classes, and generate RELAX NG from models.",
    eyebrow: "Migrate · RELAX NG",
    title: "From RELAX NG (RNG and RNC) to LutaML models",
    subtitle:
      "LutaML imports RELAX NG XML syntax and compact syntax into Ruby model classes and generates RELAX NG from models. The import is round-trip-compatible with RELAX NG generation for the supported grammar subset.",
    actions: [
      { label: "Schema import guide", href: LINKS.schemaImport },
      { label: "lutaml/rng", href: LINKS.rngRepo },
    ],
    sections: [
      {
        id: "steps",
        eyebrow: "Steps",
        title: "Require rng, import, round-trip.",
        steps: [
          {
            title: "Add the rng gem to the bundle.",
            body: "RELAX NG parsing lives in the lutaml/rng gem. Calling `Schema.from_relaxng` without the rng gem loaded raises an error instructing you to add `gem \"rng\"` to your Gemfile. RNC is a thin adapter over RNG: the compact source is compiled to an RNG grammar and then to LutaML classes.",
            links: [{ label: "lutaml/rng", href: LINKS.rngRepo }],
          },
          {
            title: "Import the schema.",
            body: "Call `Lutaml::Model::Schema.from_relaxng` for RNG or `from_rnc` for RNC. Both return a hash mapping generated class names to Ruby source by default and accept the same file-generation options as XSD import (`output_dir`, `create_files`, `module_namespace`). Pass `location:` for the source file or directory when the schema has local include directives.",
            links: [{ label: "RELAX NG import reference", href: LINKS.schemaImport }],
          },
          {
            title: "Verify round-trip compatibility.",
            body: "The import is round-trip-compatible with `Lutaml::Xml::Schema::RelaxngSchema.generate`: generating RNG from a model and compiling the RNG back yields equivalent class source. Use that loop as the smoke test on your schema.",
            links: [{ label: "Schema import guide", href: LINKS.schemaImport }],
          },
        ],
        code: [
          {
            label: "Ruby: import RNC with includes",
            language: "ruby",
            code: `require "lutaml/xml"
require "rng"

Lutaml::Model::Schema.from_rnc(
  File.read("reference-docs/v3.rnc"),
  location: "reference-docs/v3.rnc",
  output_dir: "lib/rfcxml",
  create_files: true,
  module_namespace: "RfcXml",
)`,
          },
        ],
      },
      {
        id: "supported",
        eyebrow: "Coverage",
        title: "Supported RELAX NG constructs.",
        bullets: [
          "Grammar structures: `<grammar>`, `<start>`, `<define>`, `<ref>`, `<element>` (nested and ref-targeted), `<attribute>` and `<import_model>` for fragment defines.",
          "Combinators and content: `<optional>`, `<zeroOrMore>`, `<oneOrMore>`, `<group>`, `<choice>`, `<text/>`, `<data type=\"...\"/>` (string, integer, boolean, float, decimal, date, dateTime and time), `<empty/>` and `<mixed>`.",
          "Unsupported constructs are outside the documented subset; verify your schema with the RNG round-trip loop and report gaps with a minimal schema.",
        ],
        links: [
          { label: "Supported constructs in the import guide", href: LINKS.schemaImport },
          { label: "RELAX NG specification", href: "https://relaxng.org/" },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What to verify on your schema.",
        bullets: [
          "RELAX NG to LML text import is not available yet; RELAX NG import produces Ruby model classes.",
          "Schematron rules and embedded annotations outside the documented subset are not part of the import.",
          "Keep a Canon-equivalence check on representative documents before replacing an existing RNG validator in production.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "Canon", href: "https://github.com/moxml/canon" },
        ],
      },
    ],
    related: [
      { label: "From XSD", href: "/migrate/xsd" },
      { label: "Lossless XML use case", href: "/use-cases/lossless-xml" },
      { label: "Compare with XSD generators", href: "/compare/xsd-generators" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Round-trip an RNG or RNC schema.",
      body: "Import the schema, generate RELAX NG back, and compare the two. Then parse a representative document and verify the Canon equivalence.",
      actions: [
        { label: "Browse all migration guides", href: "/migrate" },
        { label: "See the conformance proof", href: LINKS.conformance },
      ],
    },
  },
  {
    slug: "metaschema",
    path: "/migrate/metaschema",
    navTitle: "From Metaschema",
    metaTitle: "Migrate from Metaschema (NIST) to LutaML",
    metaDescription:
      "Parse NIST Metaschema definitions, generate Ruby model classes with XML and JSON round-trip fidelity, and use the OSCAL 1.2.1 model set.",
    eyebrow: "Migrate · Metaschema",
    title: "From NIST Metaschema to LutaML models",
    subtitle:
      "The metaschema gem parses, builds and round-trips NIST Metaschema XML, validates against the Metaschema schema and generates Ruby model classes with XML and JSON round-trip fidelity. The oscal gem ships 226 model classes generated from the official OSCAL 1.2.1 Metaschema definitions.",
    actions: [
      { label: "lutaml/metaschema", href: LINKS.metaschemaRepo },
      { label: "lutaml/oscal", href: LINKS.oscalRepo },
      { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
    ],
    sections: [
      {
        id: "steps",
        eyebrow: "Steps",
        title: "Parse the Metaschema, generate models, verify.",
        steps: [
          {
            title: "Parse the Metaschema definition.",
            body: "Load a Metaschema XML document with `Metaschema::Root.from_file` and inspect or validate it. The gem parses, builds and round-trips Metaschema XML and can generate XSD and JSON Schema from Metaschema definitions.",
            links: [{ label: "lutaml/metaschema", href: LINKS.metaschemaRepo }],
          },
          {
            title: "Generate Ruby model classes.",
            body: "`Metaschema::ModelGenerator` generates Ruby classes from Metaschema XML definitions with XML and JSON round-trip fidelity. For OSCAL, use the oscal gem directly: all 226 model classes for OSCAL 1.2.1 are generated from the official NIST Metaschema definitions, covering all eight OSCAL root document types.",
            links: [{ label: "lutaml/oscal", href: LINKS.oscalRepo }],
          },
          {
            title: "Round-trip and compare.",
            body: "Parse XML, JSON or YAML with the generated classes, edit, emit again and verify with Canon. The NIST Metaschema Java/XSLT toolchain remains the normative validation authority for OSCAL; keep it in the pipeline for conformance checks.",
            links: [
              { label: "OSCAL and Metaschema case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
              { label: "NIST Metaschema Java", href: "https://github.com/usnistgov/metaschema-java" },
            ],
          },
        ],
        code: [
          {
            label: "Ruby: parse a Metaschema and parse OSCAL",
            language: "ruby",
            code: `require "metaschema"
ms = Metaschema::Root.from_file("computer-example.xml")

require "oscal"
doc = Oscal.parse(File.read("catalog.xml"))   # or catalog.json / catalog.yaml
puts doc.class`,
          },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "Known limits.",
        bullets: [
          "The metaschema gem is a work in progress and may not support every Metaschema construct; check its README for the current scope.",
          "NIST Metaschema Java and XSLT are the official reference implementations and the right tool for authoritative OSCAL conformance validation.",
          "LutaML does not claim full Metaschema constraint parity; its OSCAL models target round-trip fidelity and integration with Ruby and Metanorma pipelines.",
        ],
        links: [
          { label: "metaschema gem README", href: LINKS.metaschemaRepo },
          { label: "NIST OSCAL", href: "https://pages.nist.gov/OSCAL/" },
          { label: "Compare with NIST Metaschema", href: "/compare/metaschema" },
        ],
      },
    ],
    related: [
      { label: "Standards and documents use case", href: "/use-cases/standards-and-documents" },
      { label: "OSCAL and Metaschema case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
      { label: "From XSD", href: "/migrate/xsd" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Use the OSCAL model set directly.",
      body: "Start with the oscal gem for OSCAL 1.2.1 documents, or parse your own Metaschema definition with the metaschema gem and generate classes from it.",
      actions: [
        { label: "Read the OSCAL case study", href: "/blog/2026-12-31-case-study-oscal-metaschema" },
        { label: "Open the playground", href: LINKS.playground },
      ],
    },
  },
  {
    slug: "json-schema-openapi",
    path: "/migrate/json-schema-openapi",
    navTitle: "From JSON Schema and OpenAPI",
    metaTitle: "Migrate from JSON Schema, OpenAPI and AsyncAPI to LutaML",
    metaDescription:
      "Generate Ruby model classes from JSON Schema, model OpenAPI and AsyncAPI documents losslessly, and generate JSON Schema from LutaML models.",
    eyebrow: "Migrate · JSON Schema and OpenAPI",
    title: "From JSON Schema, OpenAPI and AsyncAPI to LutaML",
    subtitle:
      "LutaML generates Ruby model classes from JSON Schema, models OpenAPI 3.0/3.1 and AsyncAPI 2.x/3.x documents as lossless LutaML models, and generates JSON Schema back from a model.",
    actions: [
      { label: "Schema import guide", href: LINKS.schemaImport },
      { label: "Schema generation guide", href: LINKS.schemaGeneration },
      { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
    ],
    sections: [
      {
        id: "json-schema",
        eyebrow: "JSON Schema",
        title: "Import JSON Schema definitions into Ruby classes.",
        paragraphs: [
          "`Lutaml::Model::Schema::JsonSchema.generate_model_classes` takes a JSON Schema as a Ruby hash and returns a hash mapping each `$defs` definition name to Ruby class source. Each generated class inherits from `Lutaml::Model::Serializable`, with attributes built from the schema properties and support for polymorphism through `oneOf`.",
          "In the other direction, `Lutaml::Model::Schema.to_json` generates JSON Schema from a model, including properties, validation constraints, enumerations, polymorphism, inheritance and choice attributes.",
        ],
        code: [
          {
            label: "Ruby: JSON Schema to model classes",
            language: "ruby",
            code: `require "lutaml/model/schema/json_schema"
require "json"

schema = JSON.parse(File.read("your_schema.json"))
model_classes = Lutaml::Model::Schema::JsonSchema.generate_model_classes(schema)
puts model_classes["Person"]`,
          },
          {
            label: "Ruby: model to JSON Schema",
            language: "ruby",
            code: `require "lutaml/model"

class Person < Lutaml::Model::Serializable
  attribute :name, :string
  attribute :age, :integer
end

puts Lutaml::Model::Schema.to_json(Person)`,
          },
        ],
        links: [
          { label: "JSON Schema import reference", href: LINKS.schemaImport },
          { label: "Schema generation guide", href: LINKS.schemaGeneration },
          { label: "JSON Schema specification", href: "https://json-schema.org/" },
        ],
      },
      {
        id: "openapi",
        eyebrow: "OpenAPI and AsyncAPI",
        title: "Model the API description document itself.",
        paragraphs: [
          "The lutaml-openapi and lutaml-asyncapi repositories model OpenAPI 3.0/3.1 and AsyncAPI 2.x/3.x documents as lossless LutaML models. Use them when a pipeline needs to read, annotate or transform an API description without losing extensions, vendor fields or formatting-sensitive content.",
          "These gems model the API description; they are not an HTTP server, router or SDK generator. For service contracts, keep OpenAPI, TypeSpec or Smithy as the API definition and use LutaML for the payload and document models.",
        ],
        links: [
          { label: "lutaml/lutaml-openapi", href: LINKS.openapiRepo },
          { label: "lutaml/lutaml-asyncapi", href: LINKS.asyncapiRepo },
          { label: "Compare with OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What to verify.",
        bullets: [
          "JSON Schema import generates Ruby model classes; there is no JSON Schema to LML text importer yet.",
          "Generated classes are a starting point. Review constraints, defaults and polymorphic cases that your schema uses, and add mappings and validations where needed.",
          "For lossless XML round trips, pair the imported model with the Complement and verify with Canon.",
        ],
        links: [
          { label: "Complement documentation", href: LINKS.complement },
          { label: "JSON Schema specification", href: "https://json-schema.org/" },
        ],
      },
    ],
    related: [
      { label: "Data contracts and APIs use case", href: "/use-cases/data-contracts-and-apis" },
      { label: "From XSD", href: "/migrate/xsd" },
      { label: "From Pydantic", href: "/migrate/pydantic" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Generate a schema from a model and compare.",
      body: "Import your JSON Schema, review the generated classes, and export JSON Schema from the refined model to see the differences explicitly.",
      actions: [
        { label: "Open the playground", href: LINKS.playground },
        { label: "Read the data contracts use case", href: "/use-cases/data-contracts-and-apis" },
      ],
    },
  },
  {
    slug: "linkml",
    path: "/migrate/linkml",
    navTitle: "From LinkML",
    metaTitle: "Migrate from LinkML to LutaML (and use both)",
    metaDescription:
      "Bridge LinkML to LutaML through JSON Schema or parallel declarations; there is no native LinkML importer today.",
    eyebrow: "Migrate · LinkML",
    title: "From LinkML to LutaML",
    subtitle:
      "LutaML does not ship a native LinkML importer. The documented bridge is JSON Schema: generate JSON Schema from the LinkML schema, import it into LutaML, and keep semantic annotations in LinkML.",
    actions: [
      { label: "Compare with LinkML", href: "/compare/linkml" },
      { label: "Schema import guide", href: LINKS.schemaImport },
      { label: "LinkML documentation", href: "https://linkml.io/linkml/" },
    ],
    sections: [
      {
        id: "steps",
        eyebrow: "Steps",
        title: "Bridge through JSON Schema.",
        steps: [
          {
            title: "Generate JSON Schema from the LinkML schema.",
            body: "LinkML provides a JSON Schema generator. Use it to emit the structural part of the model.",
            links: [{ label: "LinkML JSON Schema generator", href: "https://linkml.io/linkml/generators/json-schema.html" }],
          },
          {
            title: "Import the JSON Schema into LutaML.",
            body: "Use `Lutaml::Model::Schema::JsonSchema.generate_model_classes` to create Ruby model classes from the generated schema, then review the constraints and mappings.",
            links: [{ label: "JSON Schema import reference", href: LINKS.schemaImport }],
          },
          {
            title: "Keep semantics where they live.",
            body: "Semantic annotations that JSON Schema cannot express stay in the LinkML schema. Use LinkML for vocabulary and validation, and LutaML for the lossless document runtime and multi-format emission.",
            links: [{ label: "Compare with LinkML", href: "/compare/linkml" }],
          },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What the bridge does not carry.",
        bullets: [
          "There is no native LinkML importer or exporter in LutaML today.",
          "JSON Schema carries structural constraints; LinkML-specific semantic features such as URIs, ontology mappings and rules remain in LinkML.",
          "RDF and JSON-LD serialization exist in the Ruby gem, but LinkML remains the stronger choice for ontology-first modelling.",
        ],
        links: [
          { label: "LutaML RDF serialization guide", href: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/rdf-serialization.adoc" },
          { label: "LinkML documentation", href: "https://linkml.io/linkml/" },
        ],
      },
    ],
    related: [
      { label: "Compare with LinkML", href: "/compare/linkml" },
      { label: "Data contracts and APIs use case", href: "/use-cases/data-contracts-and-apis" },
      { label: "From JSON Schema and OpenAPI", href: "/migrate/json-schema-openapi" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Read the full comparison.",
      body: "The LinkML comparison states where LinkML wins, where it stops, when to choose LutaML and how to use both together.",
      actions: [
        { label: "Compare with LinkML", href: "/compare/linkml" },
        { label: "Browse all migration guides", href: "/migrate" },
      ],
    },
  },
  {
    slug: "pydantic",
    path: "/migrate/pydantic",
    navTitle: "From Pydantic",
    metaTitle: "Migrate from Pydantic to LutaML (and bridge with JSON Schema)",
    metaDescription:
      "Bridge Pydantic models and LutaML through JSON Schema, or use lutaml-py for lossless documents in Python services.",
    eyebrow: "Migrate · Pydantic",
    title: "From Pydantic to LutaML",
    subtitle:
      "Pydantic and LutaML meet at JSON Schema. Keep Pydantic at the Python HTTP edge, generate JSON Schema from LutaML for Pydantic and datamodel-code-generator, or import a Pydantic-generated JSON Schema into LutaML.",
    actions: [
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
      { label: "Schema import guide", href: LINKS.schemaImport },
      { label: "lutaml-py", href: LINKS.lutamlPy },
    ],
    sections: [
      {
        id: "bridge",
        eyebrow: "Two directions",
        title: "Share the schema, keep the runtime each side needs.",
        steps: [
          {
            title: "From Pydantic to LutaML.",
            body: "Generate JSON Schema from the Pydantic model with `model_json_schema()`, then import that schema into LutaML with `Lutaml::Model::Schema::JsonSchema.generate_model_classes`, or use datamodel-code-generator to produce target-language models from the same JSON Schema.",
            links: [
              { label: "JSON Schema import reference", href: LINKS.schemaImport },
              { label: "datamodel-code-generator", href: "https://github.com/datamodel-code-generator/datamodel-code-generator" },
            ],
          },
          {
            title: "From LutaML to Pydantic.",
            body: "Generate JSON Schema from the LutaML model with `Lutaml::Model::Schema.to_json` and use it to validate Pydantic payloads or to drive datamodel-code-generator.",
            links: [{ label: "Schema generation guide", href: LINKS.schemaGeneration }],
          },
          {
            title: "Use lutaml-py for Python document work.",
            body: "The pip package `lutaml` exposes `lutaml.compile` and `lutaml.load` for pure-LML model codecs over the Rust engine, plus `PortableBundle.load` and portable document validation. It also ships optional canonical-equivalence functions when built with the canon feature.",
            links: [{ label: "lutaml-py README", href: LINKS.lutamlPy }],
          },
        ],
        code: [
          {
            label: "Python: Pydantic JSON Schema and lutaml-py codecs",
            language: "python",
            code: `# Pydantic side: generate JSON Schema
from pydantic import BaseModel

class Book(BaseModel):
    title: str
    author: str

print(Book.model_json_schema())

# LutaML Python side: compile LML and use generated classes
import lutaml

LML = """
class Book {
  attribute title, String
  attribute author, String
}
"""
BookModel = lutaml.compile(LML).Book
book = BookModel.from_json('{"title":"Dune","author":"Frank Herbert"}')
print(book.to_json())`,
          },
        ],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "What to keep in mind.",
        bullets: [
          "LutaML's Python runtime is at the 0.1.x line with tracked parity gaps; Pydantic is more mature for Python-native API models.",
          "JSON Schema bridges carry structure, not Pydantic-specific validators or Rust codec behaviour.",
          "LutaML does not provide an HTTP framework; keep Pydantic at the FastAPI boundary and use LutaML for the canonical document model.",
        ],
        links: [
          { label: "Runtime matrix", href: "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc" },
          { label: "Parity inventory", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml" },
          { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
        ],
      },
    ],
    related: [
      { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
      { label: "From JSON Schema and OpenAPI", href: "/migrate/json-schema-openapi" },
      { label: "From LinkML", href: "/migrate/linkml" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Read the Pydantic comparison.",
      body: "The comparison page states where Pydantic and msgspec win, where they stop and the documented way to use both with LutaML.",
      actions: [
        { label: "Compare with Pydantic and msgspec", href: "/compare/pydantic" },
        { label: "Read the AI contracts case study", href: "/blog/2026-12-31-case-study-ai-agent-contracts" },
      ],
    },
  },
  {
    slug: "lutaml-model",
    path: "/migrate/lutaml-model",
    navTitle: "From lutaml-model",
    metaTitle: "Migrate from lutaml-model to lutaml",
    metaDescription:
      "The lutaml-model gem is now published as lutaml. The require entry point is unchanged; a 0.9.x compatibility shim depends on lutaml ~> 0.12.",
    eyebrow: "Migrate · lutaml-model",
    title: "From lutaml-model to lutaml",
    subtitle:
      "The library formerly published as lutaml-model is now published as lutaml on RubyGems, and the repository moved to lutaml/lutaml. The entry point `require \"lutaml/model\"` did not change, so source code needs no edits.",
    actions: [
      { label: "Read the rename section", href: LINKS.renameDigest },
      { label: "Migration issue #1409", href: LINKS.migrationIssue },
      { label: "lutaml on RubyGems", href: LINKS.lutamlGem },
    ],
    sections: [
      {
        id: "before-after",
        eyebrow: "Before and after",
        title: "Change the Gemfile, keep the code.",
        table: {
          headers: ["Before", "After", "Notes"],
          rows: [
            ["`gem \"lutaml-model\", \"~> 0.8\"`", "`gem \"lutaml\", \"~> 0.12\"`", "lutaml-model is retired at 0.8.219; existing ~> 0.8 pins keep resolving"],
            ["`gem \"lutaml-model\", \"~> 0.9\"`", "`gem \"lutaml\", \"~> 0.12\"`", "The 0.9.x compatibility shim depends on lutaml ~> 0.12"],
            ["`require \"lutaml/model\"`", "`require \"lutaml/model\"`", "Unchanged"],
            ["Repository lutaml/lutaml-model", "Repository lutaml/lutaml", "umbrella repo became lutaml/lutaml-legacy and is archived"],
          ],
          note: "Source: the lutaml rename section of the December 2026 digest and the master migration issue lutaml/lutaml#1409.",
        },
        code: [
          {
            label: "Gemfile migration",
            language: "ruby",
            code: `# Before
# gem "lutaml-model", "~> 0.8"

# After
gem "lutaml", "~> 0.12"

# require "lutaml/model" is unchanged`,
          },
        ],
        links: [
          { label: "Rename section of the digest", href: LINKS.renameDigest },
          { label: "Master migration issue", href: LINKS.migrationIssue },
          { label: "lutaml on RubyGems", href: LINKS.lutamlGem },
          { label: "lutaml-model compatibility shim", href: LINKS.compatibilityShim },
        ],
      },
      {
        id: "consumers",
        eyebrow: "Already migrated",
        title: "The Metanorma ecosystem moved first.",
        paragraphs: [
          "metanorma, metanorma-standoc, metanorma-cli, metanorma-plugin-lutaml, relaton, pubid and their dependent gems moved to `lutaml ~> 0.12.0`. The current relaton gemspec pins `lutaml ~> 0.12.23`, and pubid pins `lutaml ~> 0.12.48`.",
        ],
        links: [
          { label: "Metanorma, Relaton and pubid case study", href: "/blog/2026-12-31-case-study-metanorma-relaton-pubid" },
          { label: "relaton gemspec", href: "https://github.com/relaton/relaton/blob/main/relaton.gemspec" },
          { label: "pubid gemspec", href: "https://github.com/metanorma/pubid/blob/main/pubid.gemspec" },
        ],
      },
      {
        id: "also",
        eyebrow: "Adjacent migrations",
        title: "API changes that landed around the rename.",
        bullets: [
          "Namespace API changes: see the 0.8.0 namespace restructuring and the 0.9.0 namespace API migration guide.",
          "XSD type changes: see the XSD type migration guide and the XSD features guide.",
          "The umbrella gem and lutaml-lml were subsumed into the renamed repository; the CLI is planned to return inside the lutaml gem, tracked in lutaml/lutaml#1573.",
        ],
        links: [
          { label: "Namespace restructuring", href: LINKS.nsRestructuring },
          { label: "Namespace API migration (0.9.0)", href: LINKS.nsApiMigration },
          { label: "XSD type migration", href: LINKS.xsdTypeMigration },
          { label: "XSD features guide", href: LINKS.xsdFeatures },
          { label: "CLI plan (lutaml/lutaml#1573)", href: "https://github.com/lutaml/lutaml/issues/1573" },
        ],
      },
    ],
    related: [
      { label: "From Shale", href: "/migrate/shale" },
      { label: "Migration hub", href: "/migrate" },
      { label: "Conformance proof", href: LINKS.conformance },
      { label: "State of LutaML 2027", href: "/blog/2026-12-31-state-of-lutaml-2027" },
    ],
    cta: {
      title: "Update the Gemfile and run the suite.",
      body: "Replace the gem name, run bundle update, and run your test suite. The require path is unchanged, so failures point at API changes rather than load errors.",
      actions: [
        { label: "Read the rename digest", href: LINKS.renameDigest },
        { label: "Browse all migration guides", href: "/migrate" },
      ],
    },
  },
  {
    slug: "shale",
    path: "/migrate/shale",
    navTitle: "From Shale",
    metaTitle: "Migrate from Shale to LutaML",
    metaDescription:
      "Step-by-step migration from Shale to Lutaml::Model: base class, value types, adapter configuration and custom serialization methods.",
    eyebrow: "Migrate · Shale",
    title: "From Shale to LutaML",
    subtitle:
      "LutaML provides a superset of Shale's feature set with a similar API. The official migration guide covers the base class, value types, adapter configuration and custom serialization methods, plus the differences such as XML default namespaces and mixed content.",
    actions: [
      { label: "Shale migration guide", href: LINKS.shaleGuide },
      { label: "Comparison with Shale", href: LINKS.shaleComparison },
      { label: "Schema import guide", href: LINKS.schemaImport },
    ],
    sections: [
      {
        id: "steps",
        eyebrow: "Steps",
        title: "Four changes cover most Shale code.",
        steps: [
          {
            title: "Replace the base class or use inclusion.",
            body: "Replace `Shale::Mapper` with `Lutaml::Model::Serializable`. LutaML also supports `include Lutaml::Model::Serialize` for classes that already inherit from another base, which Shale does not.",
            links: [{ label: "Shale migration guide", href: LINKS.shaleGuide }],
          },
          {
            title: "Replace value types.",
            body: "Replace `Shale::Type::Integer` with `Lutaml::Model::Type::Integer`, or use the type symbols and strings supported by LutaML (`attribute :length, :integer`). LutaML supports Decimal, DateTime and Hash in addition to the Shale value types.",
            links: [{ label: "Comparison with Shale", href: LINKS.shaleComparison }],
          },
          {
            title: "Configure adapters with Lutaml::Model::Config.",
            body: "Replace `Shale.xml_adapter = ...` with a `Lutaml::Model::Config.configure` block. The XML adapter class is `Lutaml::Model::Xml::NokogiriAdapter` or the native leptris adapter.",
            links: [{ label: "Shale migration guide", href: LINKS.shaleGuide }],
          },
          {
            title: "Rewrite custom serialization methods with :with.",
            body: "Shale applies custom serialization to the whole object with `:using`; LutaML applies it per attribute with `:with`, using `to:` and `from:` hooks on XML and key-value mappings.",
            links: [{ label: "Shale migration guide", href: LINKS.shaleGuide }],
          },
        ],
        code: [
          {
            label: "Before and after",
            language: "ruby",
            code: `# Shale
class Person < Shale::Mapper
  attribute :name, Shale::Type::String
  attribute :age, Shale::Type::Integer
end

# LutaML
require "lutaml/model"

class Person < Lutaml::Model::Serializable
  attribute :name, :string
  attribute :age, :integer
end`,
          },
        ],
      },
      {
        id: "differences",
        eyebrow: "Differences",
        title: "What LutaML adds beyond Shale.",
        bullets: [
          "XML default namespaces (without a prefix) and mixed-content support.",
          "Additional value types including Decimal, DateTime and Hash.",
          "Validation for collection ranges, fixed values and custom rules.",
          "Lossless round trips with the Complement, executable lens laws and incremental projection.",
          "CSV is not supported in LutaML; Shale supports it. Keep a CSV step or a separate library where CSV is required.",
        ],
        links: [{ label: "Comparison with Shale", href: LINKS.shaleComparison }],
      },
      {
        id: "boundaries",
        eyebrow: "Boundaries",
        title: "Check before you switch.",
        bullets: [
          "Shale supports CSV and LutaML does not; verify your adapters and formats.",
          "Adapter configuration and base class changes are mechanical, but custom serialization methods need per-attribute rewrites.",
          "Run your existing round-trip tests; add a Canon-equivalence check for XML documents that carry unmodelled content.",
        ],
        links: [
          { label: "Canon", href: "https://github.com/moxml/canon" },
          { label: "Complement documentation", href: LINKS.complement },
        ],
      },
    ],
    related: [
      { label: "From lutaml-model", href: "/migrate/lutaml-model" },
      { label: "From XSD", href: "/migrate/xsd" },
      { label: "Lossless XML use case", href: "/use-cases/lossless-xml" },
      { label: "All migration guides", href: "/migrate" },
    ],
    cta: {
      title: "Read the official migration guide.",
      body: "The guide walks through each step with before-and-after code and lists the options that differ between Shale and LutaML.",
      actions: [
        { label: "Shale migration guide", href: LINKS.shaleGuide },
        { label: "Compare LutaML and Shale", href: LINKS.shaleComparison },
      ],
    },
  },
];

export const migrationsBySlug = Object.fromEntries(
  migrations.map((page) => [page.slug, page]),
);
