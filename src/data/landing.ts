// Shared content model for the static landing pages (/use-cases, /for,
// /compare, /migrate). Every page renders through components/Landing.astro.

export interface LinkRef {
  label: string;
  href: string;
  note?: string;
}

export interface Card {
  eyebrow?: string;
  title: string;
  body: string;
  href?: string;
  hrefLabel?: string;
}

export interface Step {
  title: string;
  body: string;
  links?: LinkRef[];
}

export interface CodeSample {
  label: string;
  language: string;
  code: string;
}

export interface DataTable {
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface CompareBlock {
  label: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Callout {
  title: string;
  body: string;
  links?: LinkRef[];
}

export interface Section {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: string;
  paragraphs?: string[];
  bullets?: string[];
  cards?: Card[];
  steps?: Step[];
  code?: CodeSample[];
  tabbedCode?: boolean;
  table?: DataTable;
  blocks?: CompareBlock[];
  callout?: Callout;
  links?: LinkRef[];
  note?: string;
}

export interface LandingPage {
  slug: string;
  path: string;
  navTitle: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: LinkRef[];
  highlights?: string[];
  sections: Section[];
  related?: LinkRef[];
  cta?: {
    title: string;
    body: string;
    actions: LinkRef[];
  };
}
