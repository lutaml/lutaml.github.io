import type { LandingPage } from "./landing";

export const whyLutaml: LandingPage = {
  slug: "why-lutaml",
  path: "/why-lutaml",
  navTitle: "Why LutaML",
  metaTitle: "Why LutaML — the lossless executable information model",
  metaDescription:
    "LutaML is a lossless executable information model: one declaration, executable lens laws, preserved residue, canonical equivalence and shared runtimes for Ruby, Rust, Python and TypeScript.",
  eyebrow: "Why LutaML",
  title: "Model once. Prove it. Run it everywhere.",
  subtitle:
    "LutaML is a lossless executable information model. One declaration describes the data, the wire mappings and the constraints; the runtime proves the round trip with executable laws, preserves what the model does not describe, and runs the same contract across Ruby, Rust, Python and TypeScript.",
  actions: [
    { label: "See the conformance proof", href: "/conformance" },
    { label: "Take the 5-minute quickstart", href: "/guide/ruby-quick-start" },
    { label: "Compare the alternatives", href: "/compare" },
  ],
  highlights: [
    "Executable lens laws",
    "First-class Complement",
    "Canonical equivalence with Canon",
    "Ruby, Rust, Python and TypeScript",
    "Leptris C engines through Moxml",
    "NIST Metaschema and OSCAL",
  ],
  sections: [
    {
      id: "category",
      eyebrow: "The category",
      title: "A lossless executable information model is more than a schema.",
      paragraphs: [
        "A schema describes the shape of data. A serializer moves data between a class and one format. Neither by itself guarantees that parsing and emitting a document preserves it, that editing one field leaves the rest of the document intact, or that the same declaration means the same thing in another language.",
        "LutaML treats the model as an executable contract with four properties. The declarations are lossless: a model carries the mappings for each format and the Complement carries the residue the model does not describe. The behaviour is executable: parsing, validation, editing and emission are runtime operations, not code generation alone. The laws are enforced: round trips and edits are checked with executable laws and canonical equivalence. The contract is portable: LML and portable bundles carry the same model to the Ruby, Rust, Python and TypeScript runtimes, with a shared conformance corpus.",
      ],
      cards: [
        {
          eyebrow: "Lossless",
          title: "The Complement preserves residue",
          body: "Comments, processing instructions, namespace uses and prefix spellings, unknown children and text residue survive a parse, edit and emit cycle. Put is a merge, never a replacement.",
          href: "/use-cases/lossless-xml",
          hrefLabel: "Lossless XML use case",
        },
        {
          eyebrow: "Executable",
          title: "Lens laws run in CI",
          body: "GetPut, PutGet, PutPut, edit-aware put and complement stability run across XML adapters and key-value serializers, with Canon as the equivalence oracle.",
          href: "https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml",
          hrefLabel: "View the lens laws workflow",
        },
        {
          eyebrow: "Portable",
          title: "One contract, four runtimes",
          body: "LML and portable bundles define the model once. Ruby, Rust, Python and TypeScript execute the shared contract, tested against one conformance suite.",
          href: "https://github.com/lutaml/lutaml-testsuite",
          hrefLabel: "Inspect lutaml-testsuite",
        },
        {
          eyebrow: "Canonical",
          title: "Equivalence, not field spot-checks",
          body: "Canon and canon-rs provide canonical forms, SHA-256 digests and structured comparison for XML (C14N 1.1), JSON (RFC 8785 JCS) and YAML.",
          href: "https://github.com/moxml/canon-rs",
          hrefLabel: "Read the canon-rs repository",
        },
      ],
    },
    {
      id: "where-tools-stop",
      eyebrow: "The gap",
      title: "Where existing tool categories stop.",
      blocks: [
        {
          label: "Schema generators",
          title: "Generated classes cover the declared shape.",
          bullets: [
            "xsdata, xjc, generateDS and PolyXML compile schemas into typed classes and streaming codecs.",
            "They optimise for schema coverage and throughput; preserving comments, PIs, unknown children and prefix spellings through edits is outside the generated model.",
            "LutaML imports the schema and adds the Complement, executable lens laws and multi-format emission.",
          ],
        },
        {
          label: "Validators",
          title: "Validation checks a document; it does not round-trip it.",
          bullets: [
            "Validators and Python model libraries such as Pydantic and msgspec enforce types and constraints in one language.",
            "They do not provide a shared cross-language execution engine, incremental projection or edit-preserving residue.",
            "LutaML combines validation with serialization, editing and canonical comparison in one model.",
          ],
        },
        {
          label: "Serializers",
          title: "A serializer maps to one format; a model maps to many.",
          bullets: [
            "Hand-written or object-mapper serializers drift when formats and requirements multiply.",
            "They rarely prove their own round-trip properties or preserve unmodelled content.",
            "LutaML makes the round-trip properties executable laws and treats XML and key-value lanes as one mapping surface.",
          ],
        },
        {
          label: "API and contract formats",
          title: "A contract description is not an executable document model.",
          bullets: [
            "OpenAPI, TypeSpec and Smithy describe service endpoints and payloads; ODCS describes contract metadata; MCP defines a tool protocol.",
            "None of them execute a lossless document model or define canonical identity and exact-value wire encoding.",
            "LutaML sits underneath them as the executable model layer and can itself model OpenAPI and AsyncAPI documents losslessly.",
          ],
        },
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
    {
      id: "proof",
      eyebrow: "The proof",
      title: "What is tested, and where to check it.",
      table: {
        headers: ["Property", "Mechanism", "Where to check"],
        rows: [
          [
            "Round-trip laws",
            "GetPut, PutGet, PutPut, edit-aware put, complement stability",
            "Lens laws workflow (`bundle exec rake lens:laws`) and docs/complement.adoc",
          ],
          [
            "Cross-runtime conformance",
            "One corpus replayed in Ruby, Rust, Python and Node-WASM",
            "lutaml-testsuite manifest and the /conformance page",
          ],
          [
            "XML processing semantics",
            "One committed answer to node identity, namespaces, XPath, serialization and C14N",
            "moxml-testsuite conformance and identity corpora",
          ],
          [
            "Native engines",
            "leptris (XML), yeptris (YAML/JSON) and teptris (TOML) C engines with automatic fallback",
            "docs/_guides/native-engines.adoc and the leptris and yeptris repositories",
          ],
          [
            "Equivalence oracle",
            "Canonical forms, SHA-256 digests and structured diffs",
            "Canon, canon-rs and the lens-laws workflow",
          ],
          [
            "Standards in production",
            "NISO/ISO STS, OSCAL, ISO 10303/STEP and NIST Metaschema integrations",
            "Case studies linked from the /blog report and the use-case pages",
          ],
          [
            "Parity, stated honestly",
            "Reviewed feature inventory with status and tracking issues",
            "docs/parity/inventory.yaml and generated counts on /conformance",
          ],
        ],
      },
      links: [
        { label: "Conformance proof", href: "/conformance" },
        { label: "State of LutaML 2027", href: "/blog/2026-12-31-state-of-lutaml-2027" },
        { label: "Runtime matrix", href: "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc" },
        { label: "LML contract reference", href: "https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc" },
      ],
    },
    {
      id: "stack",
      eyebrow: "The stack",
      title: "An existing stack, not a roadmap promise.",
      cards: [
        {
          eyebrow: "Runtimes",
          title: "LutaML for Ruby, Rust, Python and TypeScript",
          body: "The Ruby gem is the reference implementation. lutaml-rs is the shared Rust engine with bindings. lutaml-py and lutaml-ts expose the LML contracts to Python and Node.",
          href: "/use-cases/data-contracts-and-apis",
          hrefLabel: "Explore the runtime use case",
        },
        {
          eyebrow: "Engines",
          title: "Leptris, yeptris and teptris",
          body: "Pure-C engines for XML, YAML/JSON and TOML. Adding a gem to the bundle switches the adapter to the native engine; removing it falls back to the standard Ruby adapter with no code change.",
          href: "https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc",
          hrefLabel: "Read the native engines guide",
        },
        {
          eyebrow: "XML model",
          title: "Moxml",
          body: "An independent cross-language XML processing model with Ruby, Rust, Python, TypeScript and C runtimes and a shared conformance corpus at moxml.org.",
          href: "https://www.moxml.org/",
          hrefLabel: "Visit moxml.org",
        },
        {
          eyebrow: "Equivalence",
          title: "Canon and canon-rs",
          body: "The canonicalization and comparison oracle used in tests and CI across Ruby and Rust.",
          href: "https://github.com/moxml/canon",
          hrefLabel: "Read the Canon repository",
        },
        {
          eyebrow: "Standards",
          title: "Metaschema, OSCAL, EXPRESS and STS",
          body: "lutaml/metaschema parses NIST Metaschema; lutaml/oscal ships OSCAL 1.2.1 models; Expressir handles ISO 10303 EXPRESS; sts-ruby handles NISO and ISO STS.",
          href: "/use-cases/standards-and-documents",
          hrefLabel: "Standards and documents use case",
        },
      ],
    },
    {
      id: "boundaries",
      eyebrow: "Boundaries",
      title: "What LutaML does not claim.",
      bullets: [
        "Parity across runtimes is tracked rather than assumed. The reviewed inventory records passing, partial, missing and Ruby-host-only rows, each with a tracking issue where one exists.",
        "The TypeScript runtime validates documents and bundles and generates codecs, but does not compile LML text or provide TOML/INI codecs; the Python runtime is at the 0.1.x line with tracked gaps.",
        "Incremental projection supports the compiled key-value lanes; other lanes refuse with a named DeltaUnsupportedError.",
        "LutaML is not an HTTP framework, an SDK generator, a contract registry, an MCP server or a certification scheme. It is the executable model layer those systems can share.",
      ],
      links: [
        { label: "Parity inventory", href: "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/inventory.yaml" },
        { label: "Runtime matrix", href: "https://github.com/lutaml/lutaml/blob/main/docs/runtime-matrix.adoc" },
        { label: "Conformance proof", href: "/conformance" },
      ],
    },
    {
      id: "audit",
      eyebrow: "Bring a schema audit",
      title: "Test the claim on one schema and one document.",
      paragraphs: [
        "A schema audit is a bounded exercise: one schema, one representative document and one edit. It produces a concrete diff and tells you what a migration would involve before anyone commits to it.",
      ],
      steps: [
        {
          title: "Pick one schema and one representative document.",
          body: "Choose a schema you know well and a document that exercises the awkward parts: namespaces, mixed content, comments, CDATA, extensions or large records.",
        },
        {
          title: "Import or declare the model.",
          body: "Use the migration guide for your schema format (XSD, RELAX NG, Metaschema, JSON Schema, OpenAPI) or declare the model in LML.",
          links: [
            { label: "Migration hub", href: "/migrate" },
            { label: "LML tutorial", href: "/guide/simple-tutorial" },
          ],
        },
        {
          title: "Parse, edit one value and emit again.",
          body: "Use from_xml_with_complement (or the key-value lane) and edit one modelled attribute. Unmodelled residue should merge back automatically.",
          links: [
            { label: "Complement documentation", href: "https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc" },
          ],
        },
        {
          title: "Compare the original and emitted documents with Canon.",
          body: "The Canon comparison is the acceptance criterion. An inserted element, a reordered child or a changed prefix spelling changes the canonical form and produces a structured diff.",
          links: [{ label: "Canon", href: "https://github.com/moxml/canon" }],
        },
        {
          title: "Share the result.",
          body: "If the diff is not empty, open an issue at github.com/lutaml/lutaml/issues with the minimal schema, the representative document and the Canon diff. That is the smallest useful bug report.",
          links: [{ label: "lutaml/lutaml issues", href: "https://github.com/lutaml/lutaml/issues" }],
        },
      ],
      note: "The audit runs locally with the published gem. This page does not collect your schema or document.",
    },
  ],
  related: [
    { label: "Conformance proof", href: "/conformance" },
    { label: "Compare overview", href: "/compare" },
    { label: "Use cases", href: "/use-cases" },
    { label: "For teams", href: "/for" },
    { label: "State of LutaML 2027", href: "/blog/2026-12-31-state-of-lutaml-2027" },
  ],
  cta: {
    title: "Read the proof before adopting the category.",
    body: "The conformance page shows the generated dataset sizes, the parity inventory and the refusal corpus. The State of LutaML 2027 report states the rubric, the results and the remaining gaps.",
    actions: [
      { label: "Open the conformance proof", href: "/conformance" },
      { label: "Read the report", href: "/blog/2026-12-31-state-of-lutaml-2027" },
    ],
  },
};
