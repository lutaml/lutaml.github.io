// Shared site structure: navigation, footer groups, and the canonical links
// used across the homepage, landing pages, comparison battlecards and blogs.

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export const useCaseLinks: NavLink[] = [
  { label: "Standards and documents", href: "/use-cases/standards-and-documents" },
  { label: "Lossless XML", href: "/use-cases/lossless-xml" },
  { label: "Data contracts and APIs", href: "/use-cases/data-contracts-and-apis" },
  { label: "AI agent contracts", href: "/use-cases/ai-agent-contracts" },
  { label: "Regulated systems", href: "/use-cases/regulated" },
];

export const audienceLinks: NavLink[] = [
  { label: "Developers", href: "/for/developers" },
  { label: "Standards editors", href: "/for/standards-editors" },
  { label: "Architects", href: "/for/architects" },
  { label: "AI engineers", href: "/for/ai-engineers" },
];

export const compareLinks: NavLink[] = [
  { label: "Compare overview", href: "/compare" },
  { label: "vs LinkML", href: "/compare/linkml" },
  { label: "vs XSD generators", href: "/compare/xsd-generators" },
  { label: "vs Pydantic and msgspec", href: "/compare/pydantic" },
  { label: "vs OpenAPI, TypeSpec and Smithy", href: "/compare/openapi-typespec-smithy" },
  { label: "vs ODCS and MCP", href: "/compare/odcs-mcp" },
  { label: "vs NIST Metaschema", href: "/compare/metaschema" },
];

export const proofLinks: NavLink[] = [
  { label: "Conformance proof", href: "/conformance" },
  { label: "Playground", href: "/playground" },
  { label: "Migrate", href: "/migrate" },
  { label: "State of LutaML 2027", href: "/blog/2026-12-31-state-of-lutaml-2027" },
];

export const researchLinks: NavLink[] = [
  { label: "State of LutaML 2027", href: "/blog/2026-12-31-state-of-lutaml-2027" },
  {
    label: "Case study: Metanorma, Relaton and pubid",
    href: "/blog/2026-12-31-case-study-metanorma-relaton-pubid",
  },
  {
    label: "Case study: NISO STS and ISO STS round-trip",
    href: "/blog/2026-12-31-case-study-niso-sts-round-trip",
  },
  {
    label: "Case study: OSCAL and Metaschema",
    href: "/blog/2026-12-31-case-study-oscal-metaschema",
  },
  {
    label: "Case study: ISO 10303 and STEP EXPRESS",
    href: "/blog/2026-12-31-case-study-iso-10303-step",
  },
  {
    label: "Case study: lossless XML integration",
    href: "/blog/2026-12-31-case-study-lossless-xml-integration",
  },
  {
    label: "Case study: AI agent contracts",
    href: "/blog/2026-12-31-case-study-ai-agent-contracts",
  },
];

export const stateOfLutaMLUrl = "/blog/2026-12-31-state-of-lutaml-2027";

export const footerGroups: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Why LutaML", href: "/why-lutaml" },
      { label: "Use cases", href: "/use-cases" },
      { label: "For teams", href: "/for" },
      { label: "Compare", href: "/compare" },
      { label: "Conformance proof", href: "/conformance" },
      { label: "Playground", href: "/playground" },
      { label: "Migrate", href: "/migrate" },
    ],
  },
  {
    title: "Use cases",
    links: useCaseLinks,
  },
  {
    title: "Proof and research",
    links: [
      { label: "State of LutaML 2027", href: stateOfLutaMLUrl },
      {
        label: "NISO STS case study",
        href: "/blog/2026-12-31-case-study-niso-sts-round-trip",
      },
      {
        label: "OSCAL case study",
        href: "/blog/2026-12-31-case-study-oscal-metaschema",
      },
      {
        label: "ISO 10303 case study",
        href: "/blog/2026-12-31-case-study-iso-10303-step",
      },
      {
        label: "AI contracts case study",
        href: "/blog/2026-12-31-case-study-ai-agent-contracts",
      },
      {
        label: "lutaml-testsuite",
        href: "https://github.com/lutaml/lutaml-testsuite",
        external: true,
      },
      { label: "Conformance proof", href: "/conformance" },
      { label: "Data endpoints", href: "/data/index.json" },
      { label: "Specifications", href: "/docs/" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "lutaml (Ruby)", href: "https://github.com/lutaml/lutaml", external: true },
      { label: "lutaml-rs (Rust)", href: "https://github.com/lutaml/lutaml-rs", external: true },
      { label: "lutaml-py (Python)", href: "https://github.com/lutaml/lutaml-py", external: true },
      { label: "lutaml-ts (TypeScript)", href: "https://github.com/lutaml/lutaml-ts", external: true },
      { label: "Moxml", href: "https://www.moxml.org/", external: true },
      { label: "Canon", href: "https://github.com/moxml/canon", external: true },
      { label: "Leptris engines", href: "https://github.com/leptris/leptris-rs", external: true },
      { label: "Metaschema", href: "https://github.com/lutaml/metaschema", external: true },
    ],
  },
];

export const quickstartUrl = "/guide/ruby-quick-start";
export const conformanceUrl = "/conformance";
export const migrateUrl = "/migrate";
export const auditUrl = "/why-lutaml#audit";
