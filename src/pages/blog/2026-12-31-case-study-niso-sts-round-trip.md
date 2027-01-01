---
layout: ../../layouts/BlogPost.astro
title: "Case study: NISO STS and ISO STS round-trip"
description: "Two silent data-loss bugs in NISO/ISO STS round trips: an empty CDATA array and a doubled namespace prefix, and how both were fixed."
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

### Why the prefix spelling never bound

Why did the rule never bind? The matcher does not parse prefix syntax out of the mapping string. It compares an element's expanded name, namespace URI plus local name, against each rule. A rule written as `map_element "tbx:entailedTerm"` asks the matcher for a local name that contains a colon, so it never matches `<tbx:entailedTerm>` in the `urn:iso:std:iso:30042:ed-1` namespace. The element is still valid in the source, and the serializer still knows a `tbx:entailedTerm` model elsewhere in the class graph, so the failure appears on output as an inserted or moved element rather than as a parse error. The same spelling was used across the NISO/ISO STS model set; the pull request touched 80 files, which is why three reference documents failed together and why the change has to be checked against the whole model set rather than one class.

### What a correct namespaced child rule looks like

The corrected rule is small, but the two spellings look natural in Ruby. The child rule names the local element only; the child class declares its namespace, and that declaration supplies the URI the matcher uses. This is an abbreviated view of `lib/sts/niso_sts/paragraph.rb` and `lib/sts/tbx_iso_tml/entailed_term.rb`:

```ruby
class Paragraph < Lutaml::Model::Serializable
  attribute :tbx_entailed_term, ::Sts::TbxIsoTml::EntailedTerm, collection: true

  xml do
    element "p"
    mixed_content
    map_content to: :text
    map_element "entailedTerm", to: :tbx_entailed_term
    # Before sts-ruby #102 this rule read "tbx:entailedTerm" and never bound.
  end
end

class EntailedTerm < Lutaml::Model::Serializable
  attribute :id, :string
  attribute :target, :string
  attribute :xtarget, :string
  attribute :lang, Lutaml::Xml::W3c::XmlLangType
  attribute :value, :string

  xml do
    element "entailedTerm"
    namespace ::Sts::Namespaces::TbxNamespace
    map_attribute "id", to: :id
    map_attribute "target", to: :target
    map_attribute "xtarget", to: :xtarget
    map_attribute "lang", to: :lang
    map_content to: :value
  end
end
```

## After

The three reference documents in `spec/round_trip/reference_docs_spec.rb` and the TBX-ISO-TML example round-trip Canon-equivalent. The published result in the [companion release post](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip) was 7422 examples, 0 failures and 16 pending for the sts-ruby suite, and 8652 examples with 0 failures for the lutaml suite that includes the new CDATA content spec.

The acceptance bar is canonical equivalence rather than a field assertion. Canon compares expanded names (namespace URI plus local name), so an inserted element, a reordered mixed-content child or a doubled prefix changes the canonical form:

```ruby
require "canon"

Canon.equivalent?(reference_xml, emitted_xml, profile: :spec_friendly)
# => true after the fixes; before them the structured diff reported the
#    inserted tbx:entailedTerm element and the moved mixed-content child.
```

The check compares the whole document, not selected fields. Expanded names mean a prefix change, a namespace binding change or a moved mixed-content child changes the comparison result; a field assertion on `title` or `tex-math` would pass while the document was still wrong. For your own STS models, the practical rule is to declare the namespace on the child class and write plain local names in every `map_element` rule, then run both specs above and let Canon compare the emitted document with the original. The one limitation of the profile is that `spec_friendly` compares document structure and content rather than byte-for-byte formatting: whitespace differences do not fail the check.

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

The sts-ruby repository is at [metanorma/sts-ruby](https://github.com/metanorma/sts-ruby). The two issues behind the work are [metanorma/sts-ruby#71](https://github.com/metanorma/sts-ruby/issues/71) (CDATA content) and [metanorma/sts-ruby#98](https://github.com/metanorma/sts-ruby/issues/98) (namespaced round trip). A passing run reports no failures and no pending entries for the three documents; when a document fails, the matcher prints the structured diff as in the inserted-element line above, so read the diff before changing a mapping.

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
