// Generate src/data/last-updated.json from git history.
//
// Runs before `astro build` (and `astro dev`, via the predev script) so guide
// and blog pages can show a "Last updated" timestamp derived from the last
// commit that touched each source file. Falls back to the previously
// generated value when git history is unavailable (for example in a shallow
// CI checkout).

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_FILE = "src/data/last-updated.json";

const roots = [
  { dir: "src/pages/guide", prefix: "/guide" },
  { dir: "src/pages/blog", prefix: "/blog" },
];

let previous = {};
if (existsSync(OUT_FILE)) {
  try {
    previous = JSON.parse(readFileSync(OUT_FILE, "utf8"));
  } catch {
    previous = {};
  }
}

const lastCommitDate = (file) => {
  try {
    return execFileSync(
      "git",
      ["log", "-1", "--follow", "--format=%cI", "--", file],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
  } catch {
    return "";
  }
};

const map = {};

for (const { dir, prefix } of roots) {
  if (!existsSync(dir)) continue;
  const files = readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort();

  for (const name of files) {
    const file = join(dir, name);
    const slug = name.replace(/\.md$/, "");
    const route = slug === "index" ? prefix : `${prefix}/${slug}`;
    const date = lastCommitDate(file) || previous[route] || "";
    if (date) map[route] = date;
  }
}

const sorted = Object.fromEntries(
  Object.entries(map).sort(([a], [b]) => a.localeCompare(b)),
);

writeFileSync(OUT_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`last-updated: ${Object.keys(sorted).length} page(s) -> ${OUT_FILE}`);
