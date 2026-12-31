---
layout: ../../layouts/BlogPost.astro
title: "Case study: validation receipts and refusal boundaries for AI agent contracts"
description: "Silent numeric coercion and ambiguous parsing break agent tool contracts. Here is how strict loaders, exact-value JSON, canonical checksums and named refusals turn a contract into a verifiable receipt."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: validation receipts and refusal boundaries for AI agent contracts

An agent tool call has the same problem as any other integration: if the parser quietly changes the payload, the caller cannot tell. JSON numbers pass through floating point, duplicate object keys disappear, YAML readers disagree about anchors and aliases, and a decimal such as `0.15` can return in exponent form. The call succeeds and the value is no longer the one the contract specified.

This case study shows the failure, the LutaML runtime primitives that answer it, and the receipt pattern a host can build from them. It also states what LutaML does not ship today.

## Before: silent acceptance

Three failure classes are common in agent pipelines:

1. **Inexact numbers.** A decimal or a large integer is parsed as a JSON number, loses lexical form or loses precision beyond 2^53, and is re-emitted differently.
2. **Ambiguous input.** Duplicate object keys are overwritten; YAML anchors, aliases and tags or YAML 1.1/1.2 divergent scalars make two readers disagree about the same bytes.
3. **Silent fallback.** A lane that cannot represent a construct emits a partial document rather than rejecting the request.

None of these throws an error at the boundary, so the agent and its caller both believe the payload was accepted as sent.

## After: strict loading, exact values and named refusals

The TypeScript and Rust runtimes consume the `portable-exact-json-v1` profile. Integers, decimals, rationals and floats travel as exact lexical strings (`"0.15"`, never `"0.15e1"`). Ruby's default `ruby-native-v1` JSON output is refused by name rather than coerced through floating point. The Rust README documents the profile and the refusal; the [lutaml-rs README](https://github.com/lutaml/lutaml-rs) is the source.

The strict loaders in TypeScript refuse unsafe or ambiguous input and return structured errors with `reason`, `model_id`, `location` and `detail`. The runtime surface document lists the checked conditions: duplicate JSON keys, anchors, aliases and tags in YAML, YAML-1.1/1.2 divergent scalars, lone UTF-16 surrogates, excessive depth and non-neutral values. The [TypeScript runtime surface](https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md) is the source.

A real refusal row from the shared LML refusal corpus shows the shape. This case is in `corpus/lml_conformance/r2_refusals.json` in [lutaml-testsuite](https://github.com/lutaml/lutaml-testsuite):

```json
{
  "name": "name_foo?",
  "kind": "document",
  "input": "{\"lml\":2,\"model\":\"A\",\"register\":\"default\",\"attributes\":[{\"name\":\"foo?\",\"type\":{\"kind\":\"builtin\",\"name\":\"string\"}}]}",
  "expect": {
    "reason": "invalid_document",
    "location": "/attributes/0/name",
    "detail": "attribute name \"foo?\" must match \\A[a-z_][a-zA-Z0-9_]*\\z"
  }
}
```

The corpus also covers `non_serializable_default`, `reserved_member` and `unsupported_mapping` reasons, alongside accepted controls. The current generated counts are on the [conformance page](/conformance); the dataset itself is the source of truth.

## Building a validation receipt

LutaML does not prescribe one receipt format. It provides deterministic inputs a host can record with the result:

| Receipt field | Runtime source | Purpose |
|---|---|---|
| Document or bundle version | `loaded.version` from `loadDocument`, or the bundle version | Selects the contract revision enforced |
| Canonical checksum | `loaded.checksum` (canonical JSON SHA-256) or `bundleChecksum(bundle)` | Pins the validated bytes; a later change is detectable |
| Model checksums | `modelChecksum()` in lutaml-ts | Detects drift in one model of a bundle |
| Validation outcome | Success, or `reason`, `model_id`, `location`, `detail` from `LmlError` / `ValidationError` | Makes the refusal actionable for the caller |
| Security bounds applied | `LmlSecurityBounds` defaults or explicit overrides (`CODE_MAX_INPUT_BYTES`, `CODE_MAX_TREE_DEPTH`, `CODE_MAX_NODES`, `CODE_MAX_COLLECTION_LENGTH`, `CODE_MAX_RECURSION_DEPTH`) | Shows which limits were enforced before materialization |
| Artifact digest | Manifest digest from `generateArtifacts` / `verifyArtifacts` | Verifies generated models and codecs are unchanged |

The bounds are implemented in [lutaml-rs/src/lml/bounds.rs](https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs) and tested in [tests/lml_security_bounds.rs](https://github.com/lutaml/lutaml-rs/blob/main/tests/lml_security_bounds.rs).

## Code: validate, pin the identity, refuse with structure

```ts
import { loadDocument, validateBundle, ValidationError } from "lutaml";

function handleToolCall(bytes: Uint8Array, bundleData: unknown, trustedChecksum: string) {
  // Strict load of one LML v2 document: throws on unsafe or ambiguous input.
  const loaded = loadDocument(bytes, "json");

  // Compose the receipt the tool result carries.
  const receipt = {
    version: loaded.version,
    checksum: loaded.checksum,
    outcome: "accepted",
  };

  // Bundle validation with trusted checksum pins and declared capabilities.
  try {
    const validated = validateBundle(bundleData, {
      expectedChecksum: trustedChecksum,
      supportedCapabilities: ["json", "xml"],
    });
    return { ...receipt, modelChecksums: validated.modelChecksums };
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    // reason, model_id, location and detail are structured fields.
    return { outcome: "refused", reason: error.reason, location: error.location, detail: error.detail };
  }
}
```

The examples follow the [lutaml-ts README](https://github.com/lutaml/lutaml-ts) and [runtime surface](https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md). On the Ruby side the portable export is:

```ruby
require "lutaml/model"
require "lutaml/model/lml"

# Export a supported model as an LML document and verify it against the
# current source class (source-drift check).
document = Lutaml::Model::Lml.export(Catalog::Item)
File.write("item.lml.json", document.to_json)
Lutaml::Model::Lml.verify(document)

# For cross-runtime delivery use Lml.export_bundle and Lml.portable_json:
# Ruby's ordinary to_json emits ruby-native-v1, which the portable readers refuse.
```

The portable workflow is documented in [Cross-language models with LML](https://github.com/lutaml/lutaml/blob/main/docs/_guides/lml-cross-language.adoc): export roots into a versioned LML bundle, validate versions, IDs, references, defaults, capabilities and checksums, verify the pinned manifest and file hashes, materialize classes, and replay the pinned cases.

## The MCP boundary

The Model Context Protocol standardises how agents discover and invoke tools; it does not define the payload's domain model, exact numeric encoding or canonical identity. LutaML does not ship an MCP server. The composition is:

1. Declare the tool input and output models once (LML or a supported model definition).
2. Generate JSON Schema for the tool description and typed codecs for the handler.
3. In the handler, load the input with a strict loader, enforce the declared security bounds, and act on the validated model.
4. Return the canonical checksum and validation outcome alongside the result, so the caller can detect drift or relay a named refusal.

The [ODCS and MCP comparison](/compare/odcs-mcp) states the division of responsibility and the limits in full.

## Reproduce the checks

```sh
# The refusal corpus row above
curl -s https://raw.githubusercontent.com/lutaml/lutaml-testsuite/main/corpus/lml_conformance/r2_refusals.json

# The shared corpus manifest
curl -s https://raw.githubusercontent.com/lutaml/lutaml-testsuite/main/manifest.json

# The TypeScript runtime surface and README
# https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md

# The Rust security bounds
# https://github.com/lutaml/lutaml-rs/blob/main/src/lml/bounds.rs
```

For a local walkthrough of the verified fixtures, open the [playground](/playground). For the generated counts and dataset sizes, open the [conformance page](/conformance).

## Links

- [AI agent contracts use case](/use-cases/ai-agent-contracts)
- [For AI engineers](/for/ai-engineers)
- [Compare with ODCS and MCP](/compare/odcs-mcp)
- [lutaml-ts runtime surface](https://github.com/lutaml/lutaml-ts/blob/main/docs/runtime-surface.md)
- [lutaml-rs README](https://github.com/lutaml/lutaml-rs)
- [LML contract reference](https://github.com/lutaml/lutaml/blob/main/docs/_references/lml-contract.adoc)
- [LML cross-language guide](https://github.com/lutaml/lutaml/blob/main/docs/_guides/lml-cross-language.adoc)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
