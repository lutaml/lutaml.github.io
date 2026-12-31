#!/usr/bin/env node
// Generate the site's machine-readable proof data from live public sources.
//
//   npm run data:refresh
//
// Writes:
//   src/data/releases.json     current published versions from RubyGems, crates.io,
//                              PyPI and the npm registry
//   src/data/conformance.json  conformance dataset sizes, parity inventory counts,
//                              LML refusal-corpus counts and suite metadata
//   src/data/playground.json   checksum-verified lutaml-testsuite fixtures used by
//                              the /playground page
//
// The build itself is hermetic: Astro reads the committed JSON files and never
// fetches. Refresh this data deliberately, review the diff, and commit it.
// Every count in conformance.json is computed from the upstream file at its
// source URL; nothing is hand-edited. If a source cannot be reached, the
// previous value is kept and the script reports the failure.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { load as yamlLoad } from "js-yaml";

const USER_AGENT = "lutaml-site-data/1.0 (+https://www.lutaml.org)";
const TIMEOUT_MS = 20000;

const RELEASES_OUT = "src/data/releases.json";
const CONFORMANCE_OUT = "src/data/conformance.json";
const PLAYGROUND_OUT = "src/data/playground.json";

const RUBYGEMS = "https://rubygems.org/api/v1/gems";
const CRATES = "https://crates.io/api/v1/crates";
const PYPI = "https://pypi.org/pypi";
const NPM = "https://registry.npmjs.org";

const RAW_LUTAML_TESTS = "https://raw.githubusercontent.com/lutaml/lutaml-testsuite/main";
const RAW_MOXML_TESTS = "https://raw.githubusercontent.com/moxml/moxml-testsuite/main";
const RAW_PARITY = "https://raw.githubusercontent.com/lutaml/lutaml-rs/main/docs/parity/inventory.yaml";

const PACKAGES = [
  {
    key: "lutaml",
    ecosystem: "rubygems",
    package: "lutaml",
    repo: "https://github.com/lutaml/lutaml",
    label: "LutaML for Ruby",
  },
  {
    key: "lutaml-rs",
    ecosystem: "crates",
    package: "lutaml-rs",
    repo: "https://github.com/lutaml/lutaml-rs",
    label: "LutaML Rust engine",
  },
  {
    key: "lutaml-crate",
    ecosystem: "crates",
    package: "lutaml",
    repo: "https://github.com/lutaml/lutaml-rs/tree/main/crates/lutaml",
    label: "LutaML Rust facade crate",
  },
  {
    key: "lutaml-py",
    ecosystem: "pypi",
    package: "lutaml",
    repo: "https://github.com/lutaml/lutaml-py",
    label: "LutaML for Python",
  },
  {
    key: "lutaml-ts",
    ecosystem: "npm",
    package: "lutaml",
    repo: "https://github.com/lutaml/lutaml-ts",
    label: "LutaML for TypeScript and Node",
  },
  {
    key: "moxml",
    ecosystem: "rubygems",
    package: "moxml",
    repo: "https://github.com/moxml/moxml-ruby",
    label: "Moxml for Ruby",
  },
  {
    key: "moxml-rs",
    ecosystem: "crates",
    package: "moxml",
    repo: "https://github.com/moxml/moxml-rs",
    label: "Moxml for Rust",
  },
  {
    key: "moxml-py",
    ecosystem: "pypi",
    package: "moxml",
    repo: "https://github.com/moxml/moxml-py",
    label: "Moxml for Python",
  },
  {
    key: "moxml-ts",
    ecosystem: "npm",
    package: "@moxml/moxml",
    repo: "https://github.com/moxml/moxml-ts",
    label: "Moxml for TypeScript",
  },
  {
    key: "canon",
    ecosystem: "rubygems",
    package: "canon",
    repo: "https://github.com/moxml/canon",
    label: "Canon for Ruby",
  },
  {
    key: "canon-rs",
    ecosystem: "crates",
    package: "canon-rs",
    repo: "https://github.com/moxml/canon-rs",
    label: "Canon for Rust",
  },
  {
    key: "leptris",
    ecosystem: "rubygems",
    package: "leptris",
    repo: "https://github.com/leptris/leptris-ruby",
    label: "Leptris XML engine for Ruby",
  },
  {
    key: "leptris-rs",
    ecosystem: "crates",
    package: "leptris",
    repo: "https://github.com/leptris/leptris-rs",
    label: "Leptris XML engine for Rust",
  },
  {
    key: "yeptris",
    ecosystem: "rubygems",
    package: "yeptris",
    repo: "https://github.com/leptris/yeptris-ruby",
    label: "Yeptris YAML and JSON engine for Ruby",
  },
  {
    key: "yeptris-rs",
    ecosystem: "crates",
    package: "yeptris",
    repo: "https://github.com/leptris/yeptris-rs",
    label: "Yeptris YAML and JSON engine for Rust",
  },
  {
    key: "metaschema",
    ecosystem: "rubygems",
    package: "metaschema",
    repo: "https://github.com/lutaml/metaschema",
    label: "NIST Metaschema parser for Ruby",
  },
  {
    key: "expressir",
    ecosystem: "rubygems",
    package: "expressir",
    repo: "https://github.com/expressir/expressir",
    label: "Expressir EXPRESS parser",
  },
  {
    key: "lutaml-hal",
    ecosystem: "rubygems",
    package: "lutaml-hal",
    repo: "https://github.com/lutaml/lutaml-hal",
    label: "LutaML HAL API client",
  },
];

function sha256(text) {
  return `sha256:${createHash("sha256").update(text).digest("hex")}`;
}

async function fetchText(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "user-agent": USER_AGENT, accept: "*/*" },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  return JSON.parse(await fetchText(url));
}

async function readPrevious(path) {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

function registryUrl(ecosystem, pkg) {
  switch (ecosystem) {
    case "rubygems":
      return `${RUBYGEMS}/${pkg}.json`;
    case "crates":
      return `${CRATES}/${pkg}`;
    case "pypi":
      return `${PYPI}/${pkg}/json`;
    case "npm":
      return `${NPM}/${encodeURIComponent(pkg)}/latest`;
    default:
      throw new Error(`unknown ecosystem: ${ecosystem}`);
  }
}

function packagePageUrl(ecosystem, pkg) {
  switch (ecosystem) {
    case "rubygems":
      return `https://rubygems.org/gems/${pkg}`;
    case "crates":
      return `https://crates.io/crates/${pkg}`;
    case "pypi":
      return `https://pypi.org/project/${pkg}/`;
    case "npm":
      // The npm website blocks non-browser clients; the registry document is
      // the machine-checkable proof of the published version.
      return `${NPM}/${encodeURIComponent(pkg)}/latest`;
    default:
      throw new Error(`unknown ecosystem: ${ecosystem}`);
  }
}

async function fetchVersion(spec) {
  const url = registryUrl(spec.ecosystem, spec.package);
  const data = await fetchJson(url);
  let version;
  switch (spec.ecosystem) {
    case "rubygems":
      version = data.version;
      break;
    case "crates":
      version = data.crate?.max_stable_version ?? data.crate?.max_version;
      break;
    case "pypi":
      version = data.info?.version;
      break;
    case "npm":
      version = data.version;
      break;
  }
  if (!version) {
    throw new Error(`no version field in ${url}`);
  }
  return {
    key: spec.key,
    label: spec.label,
    ecosystem: spec.ecosystem,
    package: spec.package,
    version,
    repo: spec.repo,
    url: packagePageUrl(spec.ecosystem, spec.package),
    registryUrl: url,
  };
}

async function generateReleases(previous) {
  const packages = {};
  const failures = [];
  for (const spec of PACKAGES) {
    try {
      packages[spec.key] = await fetchVersion(spec);
    } catch (error) {
      failures.push(`${spec.key}: ${error.message}`);
      if (previous?.packages?.[spec.key]) {
        packages[spec.key] = { ...previous.packages[spec.key], stale: true };
      }
    }
  }
  const sorted = Object.fromEntries(
    Object.entries(packages).sort(([a], [b]) => a.localeCompare(b)),
  );
  return {
    document: {
      generatedAt: new Date().toISOString(),
      note: "Generated by scripts/generate-site-data.mjs from public package registries. Run npm run data:refresh to update.",
      packages: sorted,
    },
    failures,
  };
}

function sizeOf(value) {
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") return Object.keys(value).length;
  if (typeof value === "number") return value;
  return 0;
}

function countFamilies(cases) {
  const families = {};
  for (const [name, rows] of Object.entries(cases ?? {})) {
    families[name] = Array.isArray(rows)
      ? rows.length
      : rows && typeof rows === "object"
        ? Object.values(rows).reduce(
            (total, value) => total + (Array.isArray(value) ? value.length : 1),
            0,
          )
        : 1;
  }
  const total = Object.values(families).reduce((sum, n) => sum + n, 0);
  return {
    families: Object.entries(families)
      .map(([name, cases]) => ({ name, cases }))
      .sort((a, b) => b.cases - a.cases || a.name.localeCompare(b.name)),
    total,
  };
}

async function generateConformance(previous) {
  const conformance = {};
  const failures = [];

  // 1. lutaml-testsuite manifest: runtimes and file count.
  try {
    const manifest = await fetchJson(`${RAW_LUTAML_TESTS}/manifest.json`);
    conformance.lutamlTestsuite = {
      suite: manifest.suite,
      name: manifest.name,
      runtimes: manifest.runtimes ?? [],
      files: (manifest.files ?? []).length,
      sources: (manifest.sources ?? []).map((source) => ({
        repository: source.repository,
        path: source.path,
        revision: source.revision,
      })),
      manifestUrl: `${RAW_LUTAML_TESTS}/manifest.json`,
      repoUrl: "https://github.com/lutaml/lutaml-testsuite",
      ciWorkflowUrl:
        "https://github.com/lutaml/lutaml-testsuite/actions/workflows/conformance.yml",
    };
  } catch (error) {
    failures.push(`lutaml-testsuite: ${error.message}`);
    conformance.lutamlTestsuite = previous?.lutamlTestsuite ?? null;
  }

  // 2. moxml conformance datasets: dataset sizes, labelled as rows, not passes.
  try {
    const moxml = await fetchJson(`${RAW_MOXML_TESTS}/tests/moxml-conformance.json`);
    const counts = countFamilies(moxml.cases);
    conformance.moxmlConformance = {
      schema: moxml.schema,
      generator: moxml.generator,
      total: counts.total,
      families: counts.families,
      datasetUrl: `${RAW_MOXML_TESTS}/tests/moxml-conformance.json`,
      repoUrl: "https://github.com/moxml/moxml-testsuite",
    };
  } catch (error) {
    failures.push(`moxml-conformance: ${error.message}`);
    conformance.moxmlConformance = previous?.moxmlConformance ?? null;
  }

  // 3. moxml identity corpus: cross-runtime rows.
  try {
    const identity = await fetchJson(`${RAW_MOXML_TESTS}/tests/identity-corpus.json`);
    const counts = countFamilies(identity.cases);
    conformance.moxmlIdentity = {
      schema: identity.schema,
      generator: identity.generator,
      total: counts.total,
      families: counts.families,
      datasetUrl: `${RAW_MOXML_TESTS}/tests/identity-corpus.json`,
      repoUrl: "https://github.com/moxml/moxml-testsuite",
    };
  } catch (error) {
    failures.push(`moxml-identity: ${error.message}`);
    conformance.moxmlIdentity = previous?.moxmlIdentity ?? null;
  }

  // 4. LML conformance corpus indexes (core, parity, preservation).
  const indexes = [
    ["core", "corpus/lml_conformance/core/index.json"],
    ["parity", "corpus/lml_conformance/parity/index.json"],
    ["preservation", "corpus/lml_conformance/preservation/index.json"],
  ];
  conformance.lmlConformance = {};
  for (const [id, path] of indexes) {
    try {
      const index = await fetchJson(`${RAW_LUTAML_TESTS}/${path}`);
      conformance.lmlConformance[id] = {
        generation: index.generation,
        cases: sizeOf(index.cases),
        refused: sizeOf(index.refused),
        profiles: sizeOf(index.profiles),
        targetProfiles: sizeOf(index.target_profiles),
        sourceExpectations: sizeOf(index.source_expectations),
        sourceRevision: index.source_revision ?? null,
        indexUrl: `${RAW_LUTAML_TESTS}/${path}`,
      };
    } catch (error) {
      failures.push(`lml-${id}: ${error.message}`);
      conformance.lmlConformance[id] = previous?.lmlConformance?.[id] ?? null;
    }
  }

  // 5. LML refusal corpus: refusal counts by named reason.
  try {
    const refusals = await fetchJson(`${RAW_LUTAML_TESTS}/corpus/lml_conformance/r2_refusals.json`);
    const rows = Array.isArray(refusals) ? refusals : [];
    const refusing = rows.filter((row) => row.expect !== null && row.expect !== undefined);
    const byReason = {};
    for (const row of refusing) {
      const reason = row.expect?.reason ?? "unspecified";
      byReason[reason] = (byReason[reason] ?? 0) + 1;
    }
    const byKind = {};
    for (const row of rows) {
      const kind = row.kind ?? "unspecified";
      byKind[kind] = (byKind[kind] ?? 0) + 1;
    }
    conformance.lmlRefusals = {
      total: rows.length,
      refusing: refusing.length,
      accepting: rows.length - refusing.length,
      byReason: Object.fromEntries(
        Object.entries(byReason).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      ),
      byKind: Object.fromEntries(
        Object.entries(byKind).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      ),
      datasetUrl: `${RAW_LUTAML_TESTS}/corpus/lml_conformance/r2_refusals.json`,
    };
  } catch (error) {
    failures.push(`lml-refusals: ${error.message}`);
    conformance.lmlRefusals = previous?.lmlRefusals ?? null;
  }

  // 6. Ruby/Rust parity inventory (counts computed from the reviewed YAML).
  try {
    const inventory = yamlLoad(await fetchText(RAW_PARITY));
    const features = Array.isArray(inventory.features) ? inventory.features : [];
    const statuses = {};
    for (const feature of features) {
      const status = feature.status ?? "unspecified";
      statuses[status] = (statuses[status] ?? 0) + 1;
    }
    conformance.parityInventory = {
      total: features.length,
      statuses: Object.fromEntries(
        Object.entries(statuses).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
      ),
      baseline: {
        rubyRelease: inventory.baseline?.ruby_release ?? null,
        rustCrateVersion: inventory.baseline?.rust_crate_version ?? null,
        refreshed: inventory.baseline?.refreshed ?? null,
      },
      inventoryUrl: RAW_PARITY,
      readmeUrl:
        "https://github.com/lutaml/lutaml-rs/blob/main/docs/parity/README.adoc",
    };
  } catch (error) {
    failures.push(`parity-inventory: ${error.message}`);
    conformance.parityInventory = previous?.parityInventory ?? null;
  }

  return {
    document: {
      generatedAt: new Date().toISOString(),
      note: "Generated by scripts/generate-site-data.mjs from upstream datasets. Counts are dataset sizes derived from the linked source files, not hand-edited metrics. Run npm run data:refresh to update.",
      ...conformance,
    },
    failures,
  };
}

const PLAYGROUND_FILES = [
  ["shop-lml", "corpus/lml/shop/shop.lml"],
  ["shop-json", "corpus/lml/shop/expected.json"],
  ["shop-xml", "corpus/lml/shop/expected.xml"],
  ["shop-canonical-lml", "corpus/lml/shop/expected.lml"],
  ["person-lml", "corpus/lml/kv_model.lml"],
  ["person-json", "corpus/lml/kv_model.expected.json"],
];

async function generatePlayground(previous) {
  const manifest = await fetchJson(`${RAW_LUTAML_TESTS}/manifest.json`);
  const expected = new Map(
    (manifest.files ?? []).map((file) => [file.path, file.sha256]),
  );
  const files = {};
  const failures = [];
  for (const [key, path] of PLAYGROUND_FILES) {
    try {
      const content = await fetchText(`${RAW_LUTAML_TESTS}/${path}`);
      const actual = sha256(content);
      if (expected.get(path) !== actual) {
        throw new Error(`checksum mismatch for ${path}: manifest ${expected.get(path)} != ${actual}`);
      }
      files[key] = { path, sha256: actual, content };
    } catch (error) {
      failures.push(`${key}: ${error.message}`);
      if (previous?.files?.[key]) files[key] = previous.files[key];
    }
  }
  return {
    document: {
      generatedAt: new Date().toISOString(),
      note: "Generated by scripts/generate-site-data.mjs from lutaml/lutaml-testsuite. Each fixture is checksum-verified against manifest.json.",
      source: {
        repoUrl: "https://github.com/lutaml/lutaml-testsuite",
        manifestUrl: `${RAW_LUTAML_TESTS}/manifest.json`,
      },
      files,
    },
    failures,
  };
}

async function main() {
  const failures = [];

  const releases = await generateReleases(await readPrevious(RELEASES_OUT));
  writeJson(RELEASES_OUT, releases.document);
  failures.push(...releases.failures);

  const conformance = await generateConformance(await readPrevious(CONFORMANCE_OUT));
  writeJson(CONFORMANCE_OUT, conformance.document);
  failures.push(...conformance.failures);

  const playground = await generatePlayground(await readPrevious(PLAYGROUND_OUT));
  writeJson(PLAYGROUND_OUT, playground.document);
  failures.push(...playground.failures);

  if (failures.length) {
    console.warn(`data:refresh completed with ${failures.length} source failure(s); previous values kept where available:`);
    for (const failure of failures) console.warn(`  - ${failure}`);
    process.exitCode = 1;
  } else {
    console.log(
      `data:refresh OK -> ${RELEASES_OUT} (${Object.keys(releases.document.packages).length} packages), ` +
        `${CONFORMANCE_OUT}, ${PLAYGROUND_OUT} (${Object.keys(playground.document.files).length} fixtures)`,
    );
  }
}

await main();
