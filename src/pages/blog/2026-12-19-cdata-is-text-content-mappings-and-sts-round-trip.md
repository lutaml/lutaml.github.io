---
layout: ../../layouts/BlogPost.astro
title: "CDATA Is Text: Content Mappings and the NISO/ISO STS Round-Trip"
description: "LutaML 0.12.16 reads CDATA sections as text in content mappings, and sts-ruby 0.6.21 round-trips the NISO/ISO STS reference documents and the TBX-ISO-TML example."
authors:
  - Ribose
date: 2026-12-19
---

# CDATA Is Text: Content Mappings and the NISO/ISO STS Round-Trip

Two data-loss bugs that share one root cause — text that the XML data model has always counted as text — are now fixed. LutaML 0.12.16 reads CDATA sections in content mappings, and sts-ruby 0.6.21 round-trips its reference documents and TBX example.

## CDATA is text

In XML, a CDATA section is text: the XML 1.0 Recommendation says so (section 2.7), and XPath's data model reports it the same way. LutaML's content mappings (`map_content`) bound only text-node children, so a model whose payload sits in a CDATA section came back empty:

```ruby
class TexMath < Lutaml::Model::Serializable
  attribute :content, :string, collection: true

  xml do
    element "tex-math"
    mixed_content
    map_content to: :content
  end
end

TexMath.from_xml('<tex-math><![CDATA[\alpha + \beta]]></tex-math>').content
# => []                        before 0.12.16
# => ["\\alpha + \\beta"]       in 0.12.16
```

The fix ([lutaml/lutaml#1684](https://github.com/lutaml/lutaml/pull/1684), released in 0.12.16) reads CDATA runs in document order on both lanes:

- **Interpretive path** — a parsed document's text now includes CDATA sections (the CDATA children of `Document#text` and a new `XmlElement#content_text`).
- **leptris plan lane** — the plan descriptor's `cdata` flag is set for content rules that did not ask for CDATA-only content, so the engine's content rows emit CDATA runs alongside text runs.

The plan `cdata` flag also rides content rules, so the native emission gate now tests scalar `cdata` rules directly instead of the flag. LML ordered-content capture moves its content-value cursor over text and CDATA nodes, so a CDATA token references its content index like a text token. With `cdata: true` the reading stays CDATA-only, as before.

## The NISO/ISO STS round trip

The second fix is in the NISO/ISO STS model set ([metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98), released as sts-ruby 0.6.21). The `Sts::NisoSts` models spelled their namespaced child rules with a prefix — `map_element "tbx:entailedTerm"`, `"mml:math"`, `"tbx:termEntry"`. The matcher keys on namespace URI and local name, so those rules never bound on the interpretive lane, and a mixed-content round trip moved the element to the end of the paragraph and emitted it double-prefixed (`tbx:tbx:entailedTerm`).

The fix ([metanorma/sts-ruby#102](https://github.com/metanorma/sts-ruby/pull/102)):

- Child rules use the local name — the child model's namespace class supplies the URI (`tbx:entailedTerm` → `entailedTerm`, `mml:math` → `math`).
- Duplicated legacy mappings are removed (`paragraph`/`term` `entailed_term`, `term_section` `term_entry`, `inline_formula`/`display_formula` `mml_math`).
- `ReferenceStandard#title` is a `NisoSts::Title` (mixed content with `xref`, `sup`, …) instead of a string.
- `TbxIsoTml::Xref#sup` is an `NisoSts::Sup`, and `usage_note` is a `TbxIsoTml::UsageNote` that declares the TBX namespace.

With those model fixes plus the lutaml 0.12.16 CDATA fix, the three reference documents in `spec/round_trip/reference_docs_spec.rb` and the TBX-ISO-TML example round-trip Canon-equivalent, and both issues are closed. The related `TexMath` CDATA gap ([metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71)) closed with lutaml 0.12.16.

## Links

- [lutaml/lutaml#1684 — xml: content mappings read CDATA sections as text](https://github.com/lutaml/lutaml/pull/1684)
- [metanorma/sts-ruby#102 — fix: bind namespaced child rules by local name](https://github.com/metanorma/sts-ruby/pull/102)
- [metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98) · [metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71)
- [lutaml on RubyGems](https://rubygems.org/gems/lutaml)
- [LutaML Project](https://lutaml.github.io/)
