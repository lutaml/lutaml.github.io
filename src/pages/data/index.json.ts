const body = {
  name: "LutaML site data",
  description:
    "Machine-readable data consumed by the LutaML website. Regenerate releases and conformance data with npm run data:refresh.",
  endpoints: [
    {
      path: "/data/releases.json",
      description:
        "Current published versions of the LutaML, Moxml, Canon, Leptris and ecosystem packages, read from RubyGems, crates.io, PyPI and the npm registry.",
    },
    {
      path: "/data/conformance.json",
      description:
        "Dataset sizes and suite metadata generated from lutaml-testsuite, moxml-testsuite and the lutaml-rs parity inventory.",
    },
    {
      path: "/data/playground.json",
      description:
        "Checksum-verified LML fixtures from lutaml-testsuite used by the playground page.",
    },
    {
      path: "/news-data/newsml.xml",
      description: "NewsML-G2 feed of dated blog posts and reports.",
    },
  ],
};

export function GET() {
  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
