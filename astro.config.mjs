import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

export default defineConfig({
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.lutaml.org",
  // Posts removed from the index under the news editorial policy
  // (riboseinc/site-guidelines 09-news-editorial-policy.md). Their sources are
  // archived under archive/blog/ — outside the src/pages/blog glob, so they
  // build no page and emit no NewsML item — and every original URL redirects to
  // the page that absorbed it. Never a 404.
  redirects: {
    // Delisted site notice: the design rationale lives on the About page.
    "/blog/2026-03-13-unified-design-and-logo": "/about/#the-name--logo",
    // Folded into the December 2026 digest.
    "/blog/2026-12-11-lutaml-model-renamed-to-lutaml":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-lutaml-rename",
    "/blog/2026-12-18-lutaml-0-12-sota-editing-laws":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#executable-lens-laws",
    "/blog/2026-12-18-sota-2027-roadmap":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-grammar-lens-extensions",
    "/blog/2026-12-19-canon-rs-canonicalization-equivalence-rust":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#canon-rs-the-equivalence-oracle-in-rust",
    "/blog/2026-12-19-lutaml-0-12-19-complement-native-lane":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/#the-first-class-complement",
    // The December 2026 digest was retitled and its slug changed; the old URL
    // redirects to the current page.
    "/blog/2026-12-19-lutaml-lossless-editing-and-sota-2027":
      "/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane/",
    // Folded into the LXR packages guide.
    "/blog/2026-04-08-lxr-packages-basics":
      "/blog/2026-04-08-lxr-packages/#what-an-lxr-package-is",
    "/blog/2026-04-08-lxr-packages-advanced":
      "/blog/2026-04-08-lxr-packages/#entrypoints-and-dependency-resolution",
    "/blog/2026-04-08-spa-generation":
      "/blog/2026-04-08-lxr-packages/#generating-spa-documentation",
    "/blog/2026-04-08-lxr-package-spa-generation":
      "/blog/2026-04-08-lxr-packages/#building-a-package",
  },
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    },
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
          properties: {
            className: ["heading-anchor"],
            ariaLabel: "Permalink to this heading",
          },
          content: {
            type: "element",
            tagName: "span",
            properties: { ariaHidden: "true" },
            children: [{ type: "text", value: "#" }],
          },
        },
      ],
    ],
  },
  // /docs/ is not part of this site: GitHub Pages serves it from the
  // lutaml/docs repository's own project site under this custom domain, so
  // legacy /docs/* tutorial redirects must live in that repository.
});
