---
layout: ../../layouts/BlogPost.astro
title: "CDATA is text: content mappings and the NISO/ISO STS round trip"
description: "LutaML 0.12.16 reads CDATA sections as text in content mappings, and sts-ruby 0.6.21 round-trips the NISO/ISO STS reference documents and the TBX-ISO-TML example."
authors:
  - Ribose
date: 2026-12-19
---

# CDATA is text: content mappings and the NISO/ISO STS round trip

We fixed two data-loss bugs that share one root cause — text that the XML data model has always counted as text. LutaML 0.12.16 reads CDATA sections in content mappings, and sts-ruby 0.6.21 round-trips its reference documents and TBX example.

Why did both bugs survive for as long as they did? Nothing crashed. A model that silently returns an empty array, and a round trip that silently moves an element, both produce well-formed output. The only thing that catches them is an equivalence check against the original document, which is exactly what both fixes now use as their acceptance bar.

## CDATA is text

In XML, a CDATA section is text: the XML 1.0 Recommendation says so in section 2.7, and XPath's data model reports it the same way. The distinction a CDATA section draws is lexical, not semantic — it tells a parser not to treat `<`, `&`, and the like as markup, and nothing more. If you treat CDATA as a thing apart from text, you are therefore reading the serialization rather than the document.

LutaML's content mappings inherited that misreading. `map_content` bound only text-node children, so if your model's payload sits in a CDATA section it comes back empty:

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

The payload is typical of where CDATA appears in real documents: mathematical and chemical notation, code samples, and any text that carries characters which would otherwise need escaping. If you model a `tex-math` element holding LaTeX, this is the case that reported the bug, in [metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71), where `Sts::NisoSts::TexMath#content` returned `[]` for exactly the input above.

### The fix reads CDATA runs in document order, on both lanes

The fix ([lutaml/lutaml#1684](https://github.com/lutaml/lutaml/pull/1684), released in 0.12.16) reads CDATA runs in document order on both lanes:

- **Interpretive path** — a parsed document's text now includes CDATA sections, through the CDATA children of `Document#text` and a new `XmlElement#content_text`.
- **leptris plan lane** — the plan descriptor's `cdata` flag is set for content rules that did not ask for CDATA-only content, so the engine's content rows emit CDATA runs alongside text runs.

Landing on both lanes is not redundancy. LutaML runs an interpretive lane that walks the parsed document and a compiled plan lane that executes precompiled descriptors, and a content-mapping fix that reached only one of them would make your model behave differently depending on which lane handled it. Document order matters for the same reason: a mixed-content element can interleave text and CDATA runs, and a fix that appended CDATA after the text would silently reorder the content it was supposed to preserve.

The plan `cdata` flag also rides content rules, so the native emission gate now tests scalar `cdata` rules directly instead of the flag. LML ordered-content capture moves its content-value cursor over text and CDATA nodes, so a CDATA token references its content index the way a text token does. The `cdata: true` opt-in keeps its meaning: with `cdata: true` the reading stays CDATA-only, as before, so if your model deliberately asked for CDATA content and nothing else it is unaffected. That opt-in is the scope of the change; content rules that did not set it now read CDATA text alongside text nodes.

The regression coverage is a new `spec/lutaml/xml/cdata_content_spec.rb` exercising both lanes at top level and nested, and the full suite ran at 8652 examples with 0 failures.

## The NISO/ISO STS round trip

The second fix is in the NISO/ISO STS model set ([metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98), released as sts-ruby 0.6.21).

The failure signature was stranger than a lost value. Round-tripping a reference document produced XML that contained elements the original did not, and in one paragraph an element spelled `tbx:tbx:entailedTerm` — prefixed twice. The comparator reported it as an inserted element:

```
Reason:  Element inserted: <{urn:iso:std:iso:30042:ed-1}tbx:entailedTerm> [target="term_3.1.1.5"] (1 children)
```

The cause was a spelling mismatch between the mappings and the matcher. The `Sts::NisoSts` models spelled their namespaced child rules with a prefix — `map_element "tbx:entailedTerm"`, `"mml:math"`, `"tbx:termEntry"` — but the matcher keys on namespace URI and local name, not on the prefixed spelling. Those rules therefore never bound on the interpretive lane, and a mixed-content round trip moved the element to the end of the paragraph and emitted it double-prefixed. The repository also mixed the two spellings across models: `map_element "entailedTerm"` in some files, `map_element "tbx:entailedTerm"` in others, while `TbxIsoTml::EntailedTerm` declares `element "entailedTerm"`.

Three reference documents failed the spec: `iso_std_iso_10303-31_ed-1_v1_en.xml`, `iso_std_iso_34000_ed-1_v1_en.xml`, and `C070907e.xml`. They were tracked by adding their basenames to `PENDING_FILES` until the model mapping was fixed — which is how a round-trip failure can stay visible to the maintainers and invisible to everyone else.

The fix ([metanorma/sts-ruby#102](https://github.com/metanorma/sts-ruby/pull/102)):

- Child rules use the local name — the child model's namespace class supplies the URI (`tbx:entailedTerm` → `entailedTerm`, `mml:math` → `math`).
- Duplicated legacy mappings are removed (`paragraph`/`term` `entailed_term`, `term_section` `term_entry`, `inline_formula`/`display_formula` `mml_math`).
- `ReferenceStandard#title` is a `NisoSts::Title` (mixed content with `xref`, `sup`, …) instead of a string.
- `TbxIsoTml::Xref#sup` is an `NisoSts::Sup`, and `usage_note` is a `TbxIsoTml::UsageNote` that declares the TBX namespace.

With those model fixes plus the lutaml 0.12.16 CDATA fix, the three reference documents in `spec/round_trip/reference_docs_spec.rb` and the TBX-ISO-TML example round-trip Canon-equivalent, and both issues are closed. The reference documents and the TBX round trip in `spec/sts_spec.rb` are un-pended, so they now fail the build instead of being skipped. The suite ran at 7422 examples with 0 failures and 16 pending. The related `TexMath` CDATA gap ([metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71)) closed with lutaml 0.12.16.

## Why the acceptance bar is equivalence, not a green test

Both fixes were verified by comparing a round trip against its input rather than by asserting on a few values, and that choice is what makes the fixes trustworthy. A round trip that returns most of a document passes any assertion written against the part it returns. Canon-equivalence — the [canon](https://github.com/lutaml/canon) contract's canonical form, digest, and structured comparison — is the check that fails when an element is inserted, reordered, or double-prefixed, because all three change the canonical form.

The two bugs also illustrate why CDATA handling belongs in the model layer rather than in application code. You can work around an empty content array by reading the raw element, but that workaround has to be repeated for every model, in every format, on every lane, and it stops working the moment a CDATA section appears somewhere the workaround did not look. Fixing the content mapping fixes it once.

If you maintain a model over mixed content, run `bundle exec rspec spec/lutaml/xml/cdata_content_spec.rb` in a checkout of `lutaml/lutaml` and use its top-level and nested cases as the template for your own CDATA regression test.

## Links

- [lutaml/lutaml#1684 — xml: content mappings read CDATA sections as text](https://github.com/lutaml/lutaml/pull/1684)
- [metanorma/sts-ruby#102 — fix: bind namespaced child rules by local name](https://github.com/metanorma/sts-ruby/pull/102)
- [metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98) · [metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71)
- [lutaml on RubyGems](https://rubygems.org/gems/lutaml)
- [LutaML 0.12.18–0.12.19: lossless editing, the native Ruby lane, and the grammar-lens extensions](/blog/2026-12-19-lutaml-lossless-editing-and-the-native-ruby-lane)
- [LutaML Project](https://www.lutaml.org/)
