---
layout: ../../layouts/BlogPost.astro
title: "Case study: NISO STS and ISO STS round-trip"
description: "Two silent data-loss bugs in NISO/ISO STS documents: CDATA sections read as empty arrays and a namespaced child emitted with a doubled prefix. Here is the before, the fix and the Canon-equivalent after."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: NISO STS and ISO STS round-trip

Standards documents in NISO STS and ISO STS are dense with mixed content, MathML, terminology marked up with TBX, cross references and editorial markup. Two defects found in the sts-ruby models showed how a round trip can fail without crashing: a CDATA section came back as an empty array, and a namespaced element was emitted with a doubled prefix. Both produced well-formed output and both were caught only by comparing the emitted document with the original.

## Before

The first defect was in content mappings. `map_content` bound only text-node children, so a `tex-math` element whose payload sits in a CDATA section parsed to an empty content array. The XML 1.0 Recommendation treats CDATA as text; the model did not.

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
# Before 0.12.16: => []
# In 0.12.16:      => ["\\alpha + \\beta"]
```

The second defect was in the NISO/ISO STS model mappings. The models spelled namespaced child rules with a prefix (`map_element "tbx:entailedTerm"`, `"mml:math"`), while the matcher keys on namespace URI and local name. The rules therefore never bound on the interpretive lane, and a mixed-content round trip moved the element to the end of its paragraph and emitted the prefix twice. Three reference documents failed round-trip comparison and were listed in `PENDING_FILES`:

- `iso_std_iso_10303-31_ed-1_v1_en.xml`
- `iso_std_iso_34000_ed-1_v1_en.xml`
- `C070907e.xml`

The comparator reported the failure as an inserted element:

```text
Reason:  Element inserted: <{urn:iso:std:iso:30042:ed-1}tbx:entailedTerm> [target="term_3.1.1.5"] (1 children)
```

The doubled prefix in the input was `tbx:tbx:entailedTerm`.

## The fix

Two changes landed together:

1. **CDATA is text in content mappings** ([lutaml/lutaml#1684](https://github.com/lutaml/lutaml/pull/1684), released in lutaml 0.12.16). Content mappings read CDATA runs in document order on both the interpretive lane and the leptris plan lane, and the plan `cdata` flag is set for content rules that did not ask for CDATA-only content. The `cdata: true` opt-in keeps its meaning, so a model that deliberately asked for CDATA-only content is unaffected.
2. **Namespaced child rules bind by local name** ([metanorma/sts-ruby#102](https://github.com/metanorma/sts-ruby/pull/102), released in sts-ruby 0.6.21). Child rules use the local name and let the child model's namespace class supply the URI. Duplicated legacy mappings were removed, `ReferenceStandard#title` became a mixed-content model, and the TBX-ISO-TML `Xref#sup` and `usage_note` models declared their namespaces.

The tests were un-pended so a regression fails the build instead of being skipped.

## After

The three reference documents in `spec/round_trip/reference_docs_spec.rb` and the TBX-ISO-TML example round-trip Canon-equivalent. The published result in the [companion release post](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip) was 7422 examples, 0 failures and 16 pending for the sts-ruby suite, and 8652 examples with 0 failures for the lutaml suite that includes the new CDATA content spec.

The acceptance bar is canonical equivalence rather than a field assertion. Canon compares expanded names (namespace URI plus local name), so an inserted element, a reordered mixed-content child or a doubled prefix changes the canonical form:

```ruby
require "canon"

Canon.equivalent?(reference_xml, emitted_xml, profile: :spec_friendly)
# => true after the fixes; before them the structured diff reported the
#    inserted tbx:entailedTerm element and the moved mixed-content child.
```

## Reproduce the check

```sh
git clone https://github.com/metanorma/sts-ruby
cd sts-ruby
bundle install

# The reference document round trip
bundle exec rspec spec/round_trip/reference_docs_spec.rb

# The broader STS and TBX round trips
bundle exec rspec spec/sts_spec.rb

# The lutaml-side CDATA regression, in a separate clone of lutaml/lutaml:
#   cd lutaml && bundle exec rspec spec/lutaml/xml/cdata_content_spec.rb
```

The sts-ruby repository is at [metanorma/sts-ruby](https://github.com/metanorma/sts-ruby). The two issues behind the work are [metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71) (CDATA content) and [metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98) (namespaced round trip).

## What the case study demonstrates

The before-and-after is concrete: an empty content array becomes the CDATA text; a doubled `tbx:tbx:entailedTerm` becomes a correctly bound `tbx:entailedTerm`; three pending reference documents become passing Canon-equivalent round trips. The lesson generalises beyond STS. A round trip that returns most of a document passes any assertion written against the part it returns, and only canonical comparison against the whole input catches a silent move or a dropped section.

## Links

- [CDATA is text: content mappings and the NISO/ISO STS round trip](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip)
- [lutaml/lutaml#1684](https://github.com/lutaml/lutaml/pull/1684) and [metanorma/sts-ruby#102](https://github.com/metanorma/sts-ruby/pull/102)
- [metanorma/sts-ruby](https://github.com/metanorma/sts-ruby)
- [Complement documentation](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc)
- [Canon](https://github.com/moxml/canon)
- [Standards and documents use case](/use-cases/standards-and-documents)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
