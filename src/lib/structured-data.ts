// Structured data for the site and its blog posts.
//
// Every page emits the site-level WebSite node from Base.astro. Blog posts add
// a BlogPosting node and a BreadcrumbList node. The publication date is stored
// as a bare date in post front matter; the site default time and timezone are
// attached here so datePublished is an ISO 8601 timestamp with an explicit
// offset, matching the +08:00 timestamps in last-updated.json.

export const SITE_ORIGIN = "https://www.lutaml.org";
export const DEFAULT_PUBLISH_TIME = "00:00:00";
export const PUBLISH_TIMEZONE = "+08:00";
export const DEFAULT_DESCRIPTION =
  "LutaML is a universal bidirectional layer between information models and their representations.";

export interface BlogPostStructuredDataInput {
  title: string;
  description?: string;
  authors?: string[];
  date?: unknown;
  updated?: string;
  canonicalURL: string;
}

const AUTHOR_URLS: Record<string, string> = {
  Ribose: "https://www.ribose.com/",
};

export function canonicalUrl(
  pathname: string,
  site: URL | string = SITE_ORIGIN,
): string {
  const canonicalPath = pathname.replace(/\/+$/, "") || "/";
  return new URL(canonicalPath, site).href;
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function websiteStructuredData(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "LutaML",
    url: SITE_ORIGIN,
    description: DEFAULT_DESCRIPTION,
  };
}

function isUtcMidnight(value: Date): boolean {
  return (
    value.getUTCHours() === 0 &&
    value.getUTCMinutes() === 0 &&
    value.getUTCSeconds() === 0 &&
    value.getUTCMilliseconds() === 0
  );
}

export function toIsoDatePublished(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    if (isUtcMidnight(value)) {
      return `${value.toISOString().slice(0, 10)}T${DEFAULT_PUBLISH_TIME}${PUBLISH_TIMEZONE}`;
    }
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim() !== "") {
    const text = value.trim();
    const dateOnly = text.match(
      /^(\d{4}-\d{2}-\d{2})(?:T00:00:00(?:\.000)?Z)?$/,
    );
    if (dateOnly) {
      return `${dateOnly[1]}T${DEFAULT_PUBLISH_TIME}${PUBLISH_TIMEZONE}`;
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(text)) {
      return `${text}${PUBLISH_TIMEZONE}`;
    }
    if (/^\d{4}-\d{2}-\d{2}T./.test(text) && !Number.isNaN(Date.parse(text))) {
      return text;
    }
  }
  throw new Error(`Unsupported post date: ${String(value)}`);
}

function toIsoDateModified(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "string" && value.trim() !== "") {
    const text = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return `${text}T${DEFAULT_PUBLISH_TIME}${PUBLISH_TIMEZONE}`;
    }
    if (/^\d{4}-\d{2}-\d{2}T./.test(text)) {
      const hasZone = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(text);
      const candidate = hasZone ? text : `${text}${PUBLISH_TIMEZONE}`;
      if (!Number.isNaN(Date.parse(candidate))) return candidate;
    }
  }
  return undefined;
}

function authorNode(name: string): Record<string, unknown> {
  return {
    "@type": "Organization",
    name,
    url: AUTHOR_URLS[name] ?? `${SITE_ORIGIN}/about/`,
  };
}

export function blogPostStructuredData({
  title,
  description,
  authors,
  date,
  updated,
  canonicalURL,
}: BlogPostStructuredDataInput): Record<string, unknown>[] {
  const datePublished = toIsoDatePublished(date);
  const dateModified = toIsoDateModified(updated) ?? datePublished;
  const names = (authors ?? []).filter(
    (name): name is string => typeof name === "string" && name.trim() !== "",
  );
  const author =
    names.length === 0
      ? authorNode("LutaML")
      : names.length === 1
        ? authorNode(names[0])
        : names.map(authorNode);

  const blogPosting: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalURL}#article`,
    headline: title,
    url: canonicalURL,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalURL,
    },
    datePublished,
    dateModified,
    inLanguage: "en",
    author,
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: "LutaML",
      url: `${SITE_ORIGIN}/`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/web-app-manifest-512x512.png`,
        width: 512,
        height: 512,
      },
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_ORIGIN}/og-image.png`,
      width: 1200,
      height: 630,
    },
  };
  if (description) blogPosting.description = description;

  const breadcrumbList: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${canonicalURL}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${SITE_ORIGIN}/blog/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: canonicalURL,
      },
    ],
  };

  return [blogPosting, breadcrumbList];
}
