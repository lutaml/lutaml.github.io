import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

export default defineConfig({
  integrations: [vue()],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.lutaml.org",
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
  // The VitePress site served the guide under /docs/. Keep those URLs alive
  // now that the guide lives at /guide/. In a static build Astro emits
  // meta-refresh pages for these entries (the accepted mechanism on static
  // hosting such as GitHub Pages).
  redirects: {
    "/docs": "/guide/",
    "/docs/": "/guide/",
    "/docs/simple-tutorial": "/guide/simple-tutorial",
    "/docs/annotations": "/guide/annotations",
    "/docs/associations": "/guide/associations",
    "/docs/class-enum-abstract-entities": "/guide/class-enum-abstract-entities",
    "/docs/code-comments": "/guide/code-comments",
  },
});
