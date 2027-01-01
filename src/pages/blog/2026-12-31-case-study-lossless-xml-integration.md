---
layout: ../../layouts/BlogPost.astro
title: "Case study: lossless XML integration with the first-class Complement"
description: "Before and after: how LutaML's Complement keeps comments, processing instructions and unknown children through parse, edit and put."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: lossless XML integration with the first-class Complement

Most XML integration begins with a model of the parts a service uses: an identifier, a title, a status. The document also contains comments, processing instructions, namespace declarations, extension elements and text residue that the model does not declare. A generated class has no field for that material, so a parse-and-emit cycle drops it. The output is still well-formed and the declared fields still match, which is why the loss is rarely noticed. If you have ever diffed an emitted document against its input, you have seen it.

LutaML 0.12.19 made the unmodelled residue first class. This case study shows the before and after on a small catalogue document and links the implementation, the tests and the equivalence check.

## Before

A model declares only the attributes it uses. The serializer emits the modelled subtree and leaves everything else behind.

```ruby
class Catalog < Lutaml::Model::Serializable
  attribute :uuid, :string

  xml do
    element "catalog"
    map_attribute "uuid", to: :uuid
  end
end

xml = <<~XML
  <?xml version="1.0"?>
  <catalog uuid="c1">
    <!-- editorial note -->
    <title>Standards catalogue</title>
    <ext:note xmlns:ext="urn:example:ext">keep me</ext:note>
  </catalog>
XML

model = Catalog.from_xml(xml)
model.uuid = "c2"
model.to_xml
```

Before 0.12.19, the emitted document keeps `<catalog uuid="c2">` and none of the rest: the comment is gone, the extension element is gone, and the namespace binding that carried `ext` has no reason to be emitted.

## After

How do you keep the rest? Since 0.12.19 every parsed XML model carries a `Lutaml::Model::Complement`. Parsing yields the model and the residue; serialization is a merge. Editing a modelled attribute projects the edit while the residue re-entangles around it.

```ruby
model, complement = Catalog.from_xml_with_complement(xml)

complement.unknown_children
# => {"ext:note" => [...]}
complement.comments
# => the "<!-- editorial note -->" entry
complement.namespaces
# => NamespaceUse(uri: "urn:example:ext", prefix: "ext") and others

model.uuid = "c2"
emitted = model.to_xml
# The emitted document keeps the comment, the PI and <ext:note xmlns:ext="...">,
# with uuid changed to "c2".

require "canon"
Canon.equivalent?(xml, emitted, profile: :spec_friendly)
```

The Complement holds ordered entries in source document order, namespace uses as URI and prefix pairs, the prefix spellings actually used, unknown children, text, comment and processing-instruction residue, and document-level residue outside the root element. Put is a merge, never a replacement.

Every parsed XML model carries its complement at `model.complement`, so the explicit `from_xml_with_complement` pair is a convenience rather than the only access. `Complement#empty?` answers whether a document carried residue, but it is not the same question as whether serialization needs a merge: clean documents still carry the namespace uses, prefix spellings and ordered entries that record how the document was written, and `merge_required?` tells the serialization lanes whether a merge changes the output. Residue nested below an element flags `nested_residue?` on the complements of its ancestors, so `empty?` answers false for every ancestor of residue, never for a sibling of the element carrying it.

For an explicit put, pass the complement back with `Catalog.to_xml_with_complement(model, complement)` or `model.to_xml(complement: complement)`. Additions ride the same merge: `complement.add_namespace("urn:example:added", prefix: "ex")` records a namespace that the emitted document declares, even though no modelled attribute refers to it.

```ruby
# Explicit put with the complement
emitted = Catalog.to_xml_with_complement(model, complement)

# Namespace additions are part of the merge
complement.add_namespace("urn:example:added", prefix: "ex")
model.to_xml
```

## Limitations and the key-value lanes

The guarantee is bounded by what the Complement records. It preserves unmodelled document material through parse, edit and put; it does not establish that the modelled values satisfy a schema or that an edit matches an intended business change, and those questions still belong to validation and to Canon comparison. On the key-value lanes, unmodelled keys are carried as `complement.unknown_fields` and merged back on put, with mapped keys taking precedence; a mapping that declares `map_unmapped` keeps its declared catch-all attribute instead, so its unknowns have a modelled home. On XML, a compiled-lane document whose nested residue cannot be attached records a named opt-out clause and takes the interpretive lane, as listed below; the fallback is part of the contract rather than a silent loss.

## Where the guarantee is enforced

The guarantee is not a documentation promise. Three mechanisms carry it:

1. **Both XML lanes participate.** The interpretive XML lane threads the complement directly. The leptris compiled lane threads root-level residue into the hydrated root's complement and node-level residue into the node's own complement. Where a nested residue shape cannot be carried, the compiled lane records a named opt-out clause and hands the document to the interpretive lane. The clauses are `complement_unknown_children`, `complement_comments`, `complement_processing_instructions`, `complement_text_residue`, `complement_document_residue`, `complement_namespace_additions`, `complement_nested_residue` and `complement_prefix_spelling`; `PLAN_COMPILE_STATS=1` exposes the histogram, and no residue is dropped silently.
2. **The lens-laws workflow runs complement stability in CI.** The lens laws workflow runs `bundle exec rake lens:laws`, which includes complement stability alongside GetPut, PutGet, PutPut and edit-aware put. The [workflow](https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml) is public.
3. **Canon equivalence is the acceptance bar.** Round-trip checks compare canonical forms (inclusive C14N 1.1 for XML, RFC 8785 JCS for JSON and deterministic YAML), so an inserted element, a reordered mixed-content child or a changed prefix spelling fails the check.

The implementation landed in [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704) and [lutaml/lutaml#1705](https://github.com/lutaml/lutaml/pull/1705), closing [lutaml/lutaml#1690](https://github.com/lutaml/lutaml/issues/1690). A self-contained OSCAL catalog fixture verifies Canon-equivalent round trips through parse, edit and put on the XML and key-value lanes.

## Related lossless-XML behaviour

- **CDATA is text.** Since lutaml 0.12.16, content mappings read CDATA runs in document order on both lanes ([lutaml/lutaml#1684](https://github.com/lutaml/lutaml/pull/1684)). Before the fix, a `tex-math` element holding CDATA parsed to an empty content array.
- **Incremental projection.** Delta put re-emits only mutated subtrees with parity to full emission on the compiled key-value lanes; XML and other lanes raise `DeltaUnsupportedError` naming the opt-out rather than emitting a partial document.
- **Named refusals.** The [conformance page](/conformance) lists the refusal mechanisms and their sources, including the Complement opt-out clauses.

## Reproduce the check

```sh
# Clone lutaml/lutaml and run the executable lens laws
git clone https://github.com/lutaml/lutaml
cd lutaml
bundle install
bundle exec rake lens:laws

# Inspect the compiled-lane opt-out histogram on a document
PLAN_COMPILE_STATS=1 bundle exec rspec
```

The Complement reference is [docs/complement.adoc](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc). The Canon oracle is at [moxml/canon](https://github.com/moxml/canon) with its Rust port at [moxml/canon-rs](https://github.com/moxml/canon-rs). The underlying XML processing model is documented at [moxml.org](https://www.moxml.org/).

## Before and after at a glance

| Input construct | Plain model serializer | LutaML 0.12.19 with Complement |
|---|---|---|
| XML comment inside the root | Dropped | Preserved in source order |
| Processing instruction | Dropped | Preserved |
| Unknown extension child (`<ext:note>`) | Dropped | Preserved in `unknown_children` |
| Namespace declaration and prefix spelling | Dropped if unused | Preserved in `namespaces` and `prefix_spellings` |
| CDATA content in a mapped content element | Empty array before 0.12.16 | Text in document order on both lanes |
| Edit of a modelled attribute | Full re-render | Edit projects; residue merges back |

## Links

- [Complement documentation](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc)
- [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704) and [lutaml/lutaml#1705](https://github.com/lutaml/lutaml/pull/1705)
- [CDATA is text: content mappings and the NISO/ISO STS round trip](/blog/2026-12-19-cdata-is-text-content-mappings-and-sts-round-trip)
- [Lens laws workflow](https://github.com/lutaml/lutaml/actions/workflows/lens-laws.yml)
- [moxml.org](https://www.moxml.org/) and [Canon](https://github.com/moxml/canon)
- [Lossless XML use case](/use-cases/lossless-xml)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
