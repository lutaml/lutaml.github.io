import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { validateOutput } from "newsmlg2";

const POSTS_DIR = "src/pages/blog";
const OUT_DIR = "dist/news-data";
const BASE_URL = "https://www.lutaml.org";
const DATED_POST_RE = /^(\d{4}-\d{2}-\d{2})-(.+)\.(md|adoc)$/;

function walkFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function getDatedPosts() {
  return readdirSync(POSTS_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const [, date, slug] = name.match(DATED_POST_RE);
      return { name, id: `${date}-${slug}` };
    });
}

describe("NewsML-G2 spoke emission", () => {
  it("builds the site and emits a valid, deterministic NewsML-G2 feed", () => {
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });

    // 1. validateOutput returns []
    assert.deepStrictEqual(validateOutput(OUT_DIR), []);

    // 2. One article package per dated post, and one NewsItem per post in newsml.xml
    const posts = getDatedPosts();
    assert.ok(posts.length >= 1, "expected at least one dated post in src/pages/blog");

    const articlesDir = join(OUT_DIR, "articles");
    const emittedPackages = readdirSync(articlesDir).sort();
    assert.deepStrictEqual(
      emittedPackages,
      posts.map((p) => p.id),
    );

    for (const post of posts) {
      assert.ok(existsSync(join(articlesDir, post.id, "newsml.xml")));
      assert.ok(existsSync(join(articlesDir, post.id, "body.md")));
    }

    const feedXml = readFileSync(join(OUT_DIR, "newsml.xml"), "utf8");
    const newsItems = feedXml.match(/<newsItem\b/g) ?? [];
    assert.strictEqual(newsItems.length, posts.length);

    // 3. Every canonical equals https://www.lutaml.org/blog/<date>-<slug>/
    //    (the page's final URL, trailing slash included) and the matching
    //    page dist/blog/<date>-<slug>/index.html exists
    const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    const expectedCanonicals = posts.map((p) => `${BASE_URL}/blog/${p.id}/`);
    assert.deepStrictEqual(canonicals.slice().sort(), expectedCanonicals.slice().sort());

    for (const post of posts) {
      assert.ok(
        existsSync(join("dist", "blog", post.id, "index.html")),
        `missing built page dist/blog/${post.id}/index.html`,
      );
    }

    // 4. Re-emitting produces byte-identical output (determinism)
    const beforeFiles = walkFiles(OUT_DIR);
    const beforeBytes = new Map(beforeFiles.map((f) => [f, readFileSync(f)]));

    execFileSync("node", ["scripts/emit-newsml.mjs"], { stdio: "inherit" });

    const afterFiles = walkFiles(OUT_DIR);
    assert.deepStrictEqual(afterFiles, beforeFiles);
    for (const f of afterFiles) {
      assert.strictEqual(
        Buffer.compare(beforeBytes.get(f), readFileSync(f)),
        0,
        `non-deterministic output in ${f}`,
      );
    }
  });
});

// ---------------------------------------------------------------------------
// Folded posts (riboseinc/site-guidelines 09-news-editorial-policy.md).
//
// A post folded into a digest is archived, never deleted, and its URL must
// still resolve — to the section of the digest that absorbed it, never a 404.
// The redirect map is read straight from astro.config.mjs so this test cannot
// drift from the config it asserts.
// ---------------------------------------------------------------------------

const ARCHIVE_DIR = "archive/blog";
const { default: siteConfig } = await import("../astro.config.mjs");
const REDIRECTS = Object.entries(siteConfig.redirects ?? {});

function escapeRe(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pageFile(routePath) {
  return join("dist", routePath.replace(/^\/+/, ""), "index.html");
}

function archivedPosts() {
  if (!existsSync(ARCHIVE_DIR)) return [];
  return readdirSync(ARCHIVE_DIR)
    .filter((name) => DATED_POST_RE.test(name))
    .sort()
    .map((name) => {
      const [, date, slug] = name.match(DATED_POST_RE);
      return { name, id: `${date}-${slug}` };
    });
}

describe("folded post redirects", () => {
  const archivedRoutes = new Set(archivedPosts().map((post) => `/blog/${post.id}`));

  it("every redirected URL resolves to a live destination (an anchor for folded posts)", () => {
    assert.ok(REDIRECTS.length > 0, "no redirects configured in astro.config.mjs");

    for (const [from, to] of REDIRECTS) {
      // 1. The redirected URL still serves a page (a static build has no
      //    Location header, so the stub IS the redirect).
      const stubFile = pageFile(from);
      assert.ok(existsSync(stubFile), `no built redirect stub for ${from}`);
      const stub = readFileSync(stubFile, "utf8");

      // 2. The stub's meta refresh carries the full destination; a folded post
      //    carries the fragment too, so the reader lands on the section that
      //    absorbed it rather than the page top.
      assert.match(
        stub,
        new RegExp(`http-equiv="refresh" content="0;url=${escapeRe(to)}"`),
        `${from} does not refresh to ${to}`,
      );
      assert.match(stub, /name="robots" content="noindex"/, `${from} stub is not noindex`);

      // 3. The destination must exist. A folded post (an archived source) must
      //    land on a live anchor of the digest that absorbed it; a renamed post
      //    redirects to its live page and needs no fragment.
      const [destRoute, fragment] = to.split("#");
      const destFile = pageFile(destRoute);
      assert.ok(existsSync(destFile), `no built page for redirect target ${destRoute}`);
      if (fragment || archivedRoutes.has(from)) {
        assert.ok(fragment, `folded post redirect ${from} -> ${to} has no fragment`);
        const destHtml = readFileSync(destFile, "utf8");
        assert.ok(
          destHtml.includes(`id="${fragment}"`),
          `${destRoute} has no anchor #${fragment} (redirect from ${from})`,
        );
      }
    }
  });

  it("every archived post is redirected, built nowhere, and absent from the feed", () => {
    const archived = archivedPosts();
    assert.ok(archived.length > 0, `expected archived posts in ${ARCHIVE_DIR}`);

    const feedXml = readFileSync(join(OUT_DIR, "newsml.xml"), "utf8");
    const redirectSources = new Set(REDIRECTS.map(([from]) => from));

    for (const post of archived) {
      const route = `/blog/${post.id}`;

      // An archived source lives outside src/pages/blog, so its route must
      // carry only the redirect stub — no article body, no pagefind body, no
      // NewsML article package, no NewsItem.
      const page = pageFile(route);
      assert.ok(existsSync(page), `archived ${route} serves nothing at all`);
      const html = readFileSync(page, "utf8");
      assert.ok(html.includes("Redirecting to"), `archived ${route} is not a redirect`);
      assert.ok(
        !html.includes("data-pagefind-body"),
        `archived ${route} still renders an article body`,
      );
      assert.ok(
        !existsSync(join(OUT_DIR, "articles", post.id)),
        `archived ${route} still emits a NewsML article package`,
      );
      assert.ok(
        !feedXml.includes(`${BASE_URL}${route}/`),
        `archived ${route} still appears in newsml.xml`,
      );

      // And each one must still be reachable through a redirect.
      assert.ok(redirectSources.has(route), `archived ${route} has no redirect`);
    }
  });
});

// ---------------------------------------------------------------------------
// Article structured data.
//
// Every blog post page emits the site-level WebSite node plus a BlogPosting
// and a BreadcrumbList for the article. The assertions follow the fields
// Google's Article and Breadcrumb structured-data guidance marks required or
// recommended, plus the datePublished timezone requirement in the 2027-01-01
// news audit.
// ---------------------------------------------------------------------------

const ISO_DATETIME_WITH_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

function readJsonLd(html) {
  return [
    ...html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((match) => JSON.parse(match[1]));
}

function assertHttpsUrl(value, label) {
  assert.equal(typeof value, "string", `${label} must be a string`);
  const url = new URL(value);
  assert.equal(url.protocol, "https:", `${label} must use https`);
  return url;
}

function distPathForSiteUrl(value, label) {
  const url = assertHttpsUrl(value, label);
  assert.equal(url.origin, BASE_URL, `${label} must point at ${BASE_URL}`);
  return join("dist", decodeURIComponent(url.pathname.replace(/^\/+/, "")));
}

describe("blog post structured data", () => {
  const posts = getDatedPosts();

  for (const post of posts) {
    it(`emits valid BlogPosting and BreadcrumbList JSON-LD for ${post.id}`, () => {
      const html = readFileSync(
        join("dist", "blog", post.id, "index.html"),
        "utf8",
      );
      const nodes = readJsonLd(html);
      const types = nodes.map((node) => node["@type"]);

      assert.strictEqual(
        types.filter((type) => type === "WebSite").length,
        1,
        `${post.id}: expected exactly one WebSite node`,
      );
      assert.strictEqual(
        types.filter((type) => type === "BlogPosting").length,
        1,
        `${post.id}: expected exactly one BlogPosting node`,
      );
      assert.strictEqual(
        types.filter((type) => type === "BreadcrumbList").length,
        1,
        `${post.id}: expected exactly one BreadcrumbList node`,
      );

      const article = nodes.find((node) => node["@type"] === "BlogPosting");
      const breadcrumb = nodes.find((node) => node["@type"] === "BreadcrumbList");

      for (const node of nodes) {
        assert.equal(node["@context"], "https://schema.org");
      }

      const canonicalMatch = html.match(
        /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i,
      );
      assert.ok(canonicalMatch, `${post.id}: missing canonical link`);
      const canonical = canonicalMatch[1];

      assert.ok(
        typeof article.headline === "string" && article.headline.length > 0,
        `${post.id}: headline is required`,
      );
      assert.equal(article.url, canonical, `${post.id}: article url must match canonical`);
      assert.ok(
        typeof article.description === "string" && article.description.length > 0,
        `${post.id}: description is required`,
      );

      const datePublished = article.datePublished;
      assert.match(
        datePublished,
        ISO_DATETIME_WITH_ZONE,
        `${post.id}: datePublished needs a time and timezone`,
      );
      assert.ok(
        !Number.isNaN(Date.parse(datePublished)),
        `${post.id}: datePublished must parse as a date`,
      );
      assert.ok(
        datePublished.startsWith(post.id.slice(0, 10)),
        `${post.id}: datePublished must match the post date`,
      );
      assert.match(
        article.dateModified,
        ISO_DATETIME_WITH_ZONE,
        `${post.id}: dateModified needs a time and timezone`,
      );

      const authors = Array.isArray(article.author) ? article.author : [article.author];
      assert.ok(authors.length > 0, `${post.id}: author is required`);
      for (const author of authors) {
        assert.ok(
          typeof author.name === "string" && author.name.length > 0,
          `${post.id}: author.name is required`,
        );
        assertHttpsUrl(author.url, `${post.id}: author.url`);
      }

      assert.ok(
        typeof article.publisher?.name === "string" && article.publisher.name.length > 0,
        `${post.id}: publisher.name is required`,
      );
      assertHttpsUrl(article.publisher.url, `${post.id}: publisher.url`);
      assert.ok(
        existsSync(
          distPathForSiteUrl(article.publisher.logo?.url, `${post.id}: publisher.logo.url`),
        ),
        `${post.id}: publisher logo file must exist`,
      );

      const image = Array.isArray(article.image) ? article.image[0] : article.image;
      const imageUrl = typeof image === "string" ? image : image?.url;
      assert.ok(
        existsSync(distPathForSiteUrl(imageUrl, `${post.id}: image`)),
        `${post.id}: image file must exist`,
      );

      assert.equal(
        article.mainEntityOfPage?.["@type"],
        "WebPage",
        `${post.id}: mainEntityOfPage must be a WebPage`,
      );
      assert.equal(
        article.mainEntityOfPage?.["@id"],
        canonical,
        `${post.id}: mainEntityOfPage must identify the canonical page`,
      );

      const items = breadcrumb.itemListElement;
      assert.ok(Array.isArray(items) && items.length >= 2, `${post.id}: breadcrumb needs at least two items`);
      items.forEach((item, index) => {
        assert.equal(item["@type"], "ListItem");
        assert.equal(item.position, index + 1);
        assert.ok(typeof item.name === "string" && item.name.length > 0);
        assertHttpsUrl(item.item, `${post.id}: breadcrumb item ${item.position}`);
      });
      assert.equal(items[0].item, `${BASE_URL}/`);
      assert.equal(items[items.length - 1].item, canonical);
    });
  }
});

// ---------------------------------------------------------------------------
// Prose word floor (800 words) from the 2027-01-01 news audit.
//
// The count matches the audit's extractProse/countWords method: take the
// page's <main> (or <article>) region, strip script/style/svg/pre/code blocks
// and HTML comments, strip the remaining tags, decode entities, and count
// whitespace-separated tokens containing a letter or number.
// ---------------------------------------------------------------------------

function stripTagBlock(html, tagName, replacement) {
  let current = html;
  for (;;) {
    const lower = current.toLowerCase();
    const openToken = `<${tagName}`;
    const closeToken = `</${tagName}`;
    let start = lower.indexOf(openToken);
    while (start !== -1) {
      const nextChar = lower[start + openToken.length];
      if (!nextChar || /[\s/>]/.test(nextChar)) break;
      start = lower.indexOf(openToken, start + openToken.length);
    }
    if (start === -1) break;
    const closeStart = lower.indexOf(closeToken, start + openToken.length);
    if (closeStart === -1) {
      current = current.slice(0, start) + replacement;
      break;
    }
    const closeEnd = current.indexOf(">", closeStart + closeToken.length);
    if (closeEnd === -1) {
      current = current.slice(0, start) + replacement;
      break;
    }
    current = current.slice(0, start) + replacement + current.slice(closeEnd + 1);
  }
  return current;
}

function stripComments(html, replacement) {
  let current = html;
  for (;;) {
    const start = current.indexOf("<!--");
    if (start === -1) break;
    const end = current.indexOf("-->", start + 4);
    if (end === -1) {
      current = current.slice(0, start) + replacement;
      break;
    }
    current = current.slice(0, start) + replacement + current.slice(end + 3);
  }
  return current;
}

function firstTagBlock(html, tagName) {
  const lower = html.toLowerCase();
  const openToken = `<${tagName}`;
  let start = lower.indexOf(openToken);
  while (start !== -1) {
    const nextChar = lower[start + openToken.length];
    if (!nextChar || /[\s/>]/.test(nextChar)) break;
    start = lower.indexOf(openToken, start + openToken.length);
  }
  if (start === -1) return null;
  const openEnd = html.indexOf(">", start);
  if (openEnd === -1) return null;
  const closeStart = lower.indexOf(`</${tagName}`, openEnd + 1);
  if (closeStart === -1) return null;
  return html.slice(openEnd + 1, closeStart);
}

function decodeEntities(input) {
  return String(input).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity) => {
    switch (entity.toLowerCase()) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      case "nbsp":
        return " ";
      case "copy":
        return "©";
      case "hellip":
        return "…";
      case "mdash":
        return "—";
      case "ndash":
        return "–";
      default:
        break;
    }
    try {
      const lower = entity.toLowerCase();
      if (lower.startsWith("#x")) return String.fromCodePoint(Number.parseInt(lower.slice(2), 16));
      if (lower.startsWith("#")) return String.fromCodePoint(Number.parseInt(lower.slice(1), 10));
    } catch {
      // An invalid code point leaves the entity untouched.
    }
    return match;
  });
}

function extractProse(html) {
  let region = firstTagBlock(html, "main") ?? firstTagBlock(html, "article");
  if (region === null) {
    region = stripTagBlock(html, "nav", " ");
    region = stripTagBlock(region, "header", " ");
    region = stripTagBlock(region, "footer", " ");
    region = stripTagBlock(region, "aside", " ");
  }
  let cleaned = stripTagBlock(region, "script", " ");
  cleaned = stripTagBlock(cleaned, "style", " ");
  cleaned = stripTagBlock(cleaned, "svg", " ");
  cleaned = stripTagBlock(cleaned, "pre", " ");
  cleaned = stripTagBlock(cleaned, "code", " ");
  cleaned = stripComments(cleaned, " ");
  let previous;
  do {
    previous = cleaned;
    cleaned = cleaned.replace(/<[^>]+>/g, " ");
  } while (cleaned !== previous);
  return decodeEntities(cleaned).replace(/\s+/g, " ").trim();
}

function countWords(text) {
  if (!text) return 0;
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

describe("blog post prose floor (2027-01-01 news audit)", () => {
  const posts = getDatedPosts();

  for (const post of posts) {
    it(`meets the 800-word prose floor for ${post.id}`, () => {
      const html = readFileSync(
        join("dist", "blog", post.id, "index.html"),
        "utf8",
      );
      const words = countWords(extractProse(html));
      assert.ok(
        words >= 800,
        `${post.id}: ${words} prose words, below the 800-word floor`,
      );
    });
  }
});
