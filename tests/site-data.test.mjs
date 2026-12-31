import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const releases = JSON.parse(readFileSync("src/data/releases.json", "utf8"));
const conformance = JSON.parse(readFileSync("src/data/conformance.json", "utf8"));
const playground = JSON.parse(readFileSync("src/data/playground.json", "utf8"));

function readDist(relative) {
  return readFileSync(`dist/${relative}`, "utf8");
}

function stripElement(html, tag) {
  let out = html;
  for (;;) {
    const lower = out.toLowerCase();
    const start = lower.indexOf(`<${tag}`);
    if (start < 0) return out;
    const openEnd = lower.indexOf(">", start);
    if (openEnd < 0) return out;
    const close = lower.indexOf(`</${tag}`, openEnd);
    if (close < 0) return out;
    const closeEnd = lower.indexOf(">", close);
    if (closeEnd < 0) return out;
    out = `${out.slice(0, start)} ${out.slice(closeEnd + 1)}`;
  }
}

function textOf(html) {
  const entities = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    "#39": "'",
  };
  return stripElement(stripElement(html, "script"), "style")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => entities[name])
    .replace(/\s+/g, " ")
    .trim();
}

function ensureBuild() {
  if (!existsSync("dist/index.html")) {
    execFileSync("npm", ["run", "build"], { stdio: "inherit" });
  }
}

describe("generated site data integrity", () => {
  it("releases.json carries current versions and registry proof URLs", () => {
    const required = [
      "lutaml",
      "lutaml-rs",
      "lutaml-py",
      "lutaml-ts",
      "moxml",
      "canon",
      "canon-rs",
      "leptris",
      "yeptris",
      "metaschema",
    ];
    for (const key of required) {
      const pkg = releases.packages[key];
      assert.ok(pkg, `missing release entry ${key}`);
      assert.match(pkg.version, /^\d+\.\d+/, `${key} has no semantic version`);
      assert.match(pkg.url, /^https:\/\//, `${key} has no proof URL`);
      assert.match(pkg.registryUrl, /^https:\/\//, `${key} has no registry URL`);
    }
    assert.ok(Date.parse(releases.generatedAt) > 0, "generatedAt is not a timestamp");
  });

  it("conformance.json counts are internally consistent", () => {
    const { lmlRefusals, parityInventory, moxmlConformance, moxmlIdentity, lutamlTestsuite } =
      conformance;
    const sum = (obj) => Object.values(obj ?? {}).reduce((a, b) => a + b, 0);

    assert.equal(lmlRefusals.refusing + lmlRefusals.accepting, lmlRefusals.total);
    assert.equal(sum(lmlRefusals.byReason), lmlRefusals.refusing);
    assert.equal(sum(lmlRefusals.byKind), lmlRefusals.total);
    assert.ok(lmlRefusals.total > 0);

    assert.equal(sum(parityInventory.statuses), parityInventory.total);
    assert.ok(parityInventory.total > 0);
    assert.ok(parityInventory.baseline.rubyRelease);
    assert.ok(parityInventory.baseline.rustCrateVersion);

    assert.equal(sum(Object.fromEntries(moxmlConformance.families.map((f) => [f.name, f.cases]))), moxmlConformance.total);
    assert.equal(sum(Object.fromEntries(moxmlIdentity.families.map((f) => [f.name, f.cases]))), moxmlIdentity.total);
    assert.ok(moxmlConformance.total > 0 && moxmlIdentity.total > 0);

    assert.ok(lutamlTestsuite.runtimes.includes("ruby"));
    assert.ok(lutamlTestsuite.runtimes.includes("rust"));
    assert.ok(lutamlTestsuite.files > 0);
  });

  it("playground.json fixtures match their recorded SHA-256 checksums", () => {
    for (const key of ["shop-lml", "shop-json", "shop-xml", "shop-canonical-lml", "person-lml", "person-json"]) {
      const file = playground.files[key];
      assert.ok(file, `missing playground fixture ${key}`);
      const actual = `sha256:${createHash("sha256").update(file.content).digest("hex")}`;
      assert.equal(file.sha256, actual, `checksum mismatch for ${key}`);
    }
    const shop = JSON.parse(playground.files["shop-json"].content);
    assert.equal(shop.name, "Shop");
    assert.match(playground.files["shop-lml"].content, /models Shop/);
    assert.match(playground.files["shop-xml"].content, /<lml:document/);
    assert.deepEqual(JSON.parse(playground.files["person-json"].content), {
      name: "Ada",
      count: 2,
    });
  });
});

describe("built site smoke tests", () => {
  it("publishes every new route and the machine-readable data endpoints", () => {
    ensureBuild();

    const routes = [
      "index.html",
      "why-lutaml/index.html",
      "use-cases/index.html",
      "use-cases/standards-and-documents/index.html",
      "use-cases/lossless-xml/index.html",
      "use-cases/data-contracts-and-apis/index.html",
      "use-cases/ai-agent-contracts/index.html",
      "use-cases/regulated/index.html",
      "for/index.html",
      "for/developers/index.html",
      "for/standards-editors/index.html",
      "for/architects/index.html",
      "for/ai-engineers/index.html",
      "compare/index.html",
      "compare/linkml/index.html",
      "compare/xsd-generators/index.html",
      "compare/pydantic/index.html",
      "compare/openapi-typespec-smithy/index.html",
      "compare/odcs-mcp/index.html",
      "compare/metaschema/index.html",
      "migrate/index.html",
      "migrate/xsd/index.html",
      "migrate/relax-ng/index.html",
      "migrate/metaschema/index.html",
      "migrate/json-schema-openapi/index.html",
      "migrate/linkml/index.html",
      "migrate/pydantic/index.html",
      "migrate/lutaml-model/index.html",
      "migrate/shale/index.html",
      "conformance/index.html",
      "playground/index.html",
      "blog/2026-12-31-state-of-lutaml-2027/index.html",
      "blog/2026-12-31-case-study-metanorma-relaton-pubid/index.html",
      "blog/2026-12-31-case-study-niso-sts-round-trip/index.html",
      "blog/2026-12-31-case-study-oscal-metaschema/index.html",
      "blog/2026-12-31-case-study-iso-10303-step/index.html",
      "blog/2026-12-31-case-study-lossless-xml-integration/index.html",
      "blog/2026-12-31-case-study-ai-agent-contracts/index.html",
    ];

    for (const route of routes) {
      const html = readDist(route);
      assert.ok(html.length > 500, `${route} looks empty`);
      assert.match(html, /<main id="main-content">/, `${route} is missing the main landmark`);
    }

    const endpoints = [
      ["data/releases.json", releases],
      ["data/conformance.json", conformance],
      ["data/playground.json", playground],
    ];
    for (const [path, source] of endpoints) {
      const served = JSON.parse(readDist(path));
      assert.deepEqual(served, source, `${path} does not match its source data`);
    }
    const index = JSON.parse(readDist("data/index.json"));
    assert.ok(index.endpoints.some((e) => e.path === "/data/conformance.json"));
  });

  it("homepage carries the repositioning, generated versions and stack", () => {
    ensureBuild();
    const html = readDist("index.html");
    const text = textOf(html);
    assert.match(text, /Model once\. Prove it\. Run it everywhere\./);
    assert.match(text, /lossless executable information model/i);
    assert.match(text, new RegExp(`lutaml ${releases.packages.lutaml.version}`));
    assert.match(text, new RegExp(`lutaml-rs ${releases.packages["lutaml-rs"].version}`));
    assert.match(text, new RegExp(`lutaml-py ${releases.packages["lutaml-py"].version}`));
    assert.match(text, new RegExp(`lutaml-ts ${releases.packages["lutaml-ts"].version}`));
    assert.match(text, /Where existing tools stop/);
    assert.match(text, /Latest research and case studies/i);
    assert.match(text, /Leptris|leptris/);
    assert.match(text, /Moxml|moxml/);
    assert.match(text, /Metaschema|metaschema/);
    assert.match(html, /data-code-tabs/);
  });

  it("playground page ships the fixture editor, outputs and copy/download controls", () => {
    ensureBuild();
    const html = readDist("playground/index.html");
    assert.match(html, /id="playground-input"/);
    assert.match(html, /id="playground-output"/);
    assert.match(html, /id="playground-copy-input"/);
    assert.match(html, /id="playground-copy-output"/);
    assert.match(html, /id="playground-download-input"/);
    assert.match(html, /id="playground-download-output"/);
    assert.match(html, /data-playground-sample="shop"/);
    assert.match(html, /data-playground-sample="person"/);
    assert.match(html, /id="playground-data"/);
    assert.match(html, /models Shop/);
    assert.match(html, /does not compile LML or run a model in the browser/);
  });

  it("conformance page renders generated counts from conformance.json", () => {
    ensureBuild();
    const text = textOf(readDist("conformance/index.html"));
    assert.match(text, new RegExp(`${conformance.parityInventory.total} tracked features`));
    assert.match(text, new RegExp(`${conformance.lmlRefusals.total} cases, ${conformance.lmlRefusals.refusing} refusing`));
    assert.match(text, new RegExp(`${conformance.moxmlConformance.total} rows`));
    assert.match(text, new RegExp(`${conformance.moxmlIdentity.total} rows`));
    assert.match(text, /Named refusals, not silent fallbacks/);
  });
});
