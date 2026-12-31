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
