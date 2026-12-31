---
layout: ../../layouts/BlogPost.astro
title: "Case study: OSCAL 1.2.1 and NIST Metaschema in LutaML"
description: "226 OSCAL 1.2.1 model classes generated from the official NIST Metaschema definitions, eight root document types, XML/JSON/YAML round-trip fidelity and Complement-preserving edits."
authors:
  - Ribose
date: 2026-12-31
---

# Case study: OSCAL 1.2.1 and NIST Metaschema in LutaML

OSCAL is NIST's Open Security Controls Assessment Language, defined with the NIST Metaschema modelling framework. Its documents exist in XML, JSON and YAML and are edited across security, compliance and publication tools. The LutaML side of this integration has two gems: `metaschema`, which parses and generates NIST Metaschema definitions, and `oscal`, which ships generated model classes for OSCAL.

## Before

Working with OSCAL outside the NIST Java/XSLT toolchain meant writing model classes per format or transforming documents with format-specific scripts. A transformation from XML to JSON or YAML can drop document residue: comments, processing instructions, namespace declarations and extension elements that the transformation schema does not name. For a security document under review, those are often exactly the annotations that carry context.

The Metaschema definitions themselves also needed a Ruby-side parser for workflows that generate schemas or classes without invoking the Java framework.

## After

Two capabilities now exist:

1. **`lutaml/metaschema`** parses, builds and round-trips NIST Metaschema XML documents, validates them against the Metaschema XML Schema, generates XSD and JSON Schema from a Metaschema definition, and generates `Lutaml::Model::Serializable` Ruby classes from Metaschema XML definitions with XML and JSON round-trip fidelity. The gem is documented at [lutaml/metaschema](https://github.com/lutaml/metaschema).
2. **`lutaml/oscal`** generates all 226 model classes for OSCAL 1.2.1 from the official NIST Metaschema definitions. It covers all eight OSCAL root document types:

| Document type | Class name | XML root element |
|---|---|---|
| Control catalog | `Catalog` | `<catalog>` |
| Control profile | `Profile` | `<profile>` |
| Component definition | `ComponentDefinition` | `<component-definition>` |
| System security plan | `SystemSecurityPlan` | `<system-security-plan>` |
| Assessment plan | `AssessmentPlan` | `<assessment-plan>` |
| Assessment results | `AssessmentResults` | `<assessment-results>` |
| Plan of action and milestones | `PlanOfActionAndMilestones` | `<plan-of-action-and-milestones>` |
| Mapping collection | `MappingCollection` | `<mapping-collection>` |

The gem supports XML, JSON and YAML serialization with round-trip fidelity and is used by [metanorma-plugin-oscal](https://github.com/metanorma/metanorma-plugin-oscal). The counts and root-type list come from the [lutaml/oscal README](https://github.com/lutaml/oscal).

On top of the generated classes, the 0.12.19 Complement work was verified against a self-contained OSCAL catalog fixture: parse, edit and put round trips are Canon-equivalent, and unmodelled residue survives the edit. The work landed in [lutaml/lutaml#1704](https://github.com/lutaml/lutaml/pull/1704) and [lutaml/lutaml#1705](https://github.com/lutaml/lutaml/pull/1705).

## Round-trip demonstration

The following example uses the documented `Oscal.parse` entry point from the oscal README and Canon for the comparison. It shows the same document object emitting all three formats and the XML round trip being checked for equivalence.

```ruby
require "oscal"
require "canon"

original = File.read("catalog.xml")

# Auto-detects XML, JSON or YAML
doc = Oscal.parse(original)
puts doc.class          # the generated OSCAL catalog class

# One model, three formats
File.write("catalog.json", doc.to_json)
File.write("catalog.yaml", doc.to_yaml)

# Parse, edit one value, emit again
edited = Oscal.parse(original)
# edited.title = "..."  # edit a modelled attribute here
emitted = edited.to_xml

# Compare canonical forms, not a few fields
puts Canon.equivalent?(original, emitted, profile: :spec_friendly)
```

For a lossless edit that touches a modelled value while keeping comments and extension content, use the with-complement entry points described in the [Complement documentation](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc); put merges the model and its Complement.

## Parsing a Metaschema definition

```ruby
require "metaschema"

# Parse, validate or round-trip a NIST Metaschema XML document
ms = Metaschema::Root.from_file("computer-example.xml")

# Generate Ruby classes from a Metaschema definition
# Metaschema::ModelGenerator.to_ruby_source(...) — see the gemspec README
# for the current arguments and options.
```

The metaschema gem is a work in progress and may not support every construct of the Metaschema specification; its README states that boundary. It generates XSD and JSON Schema as well as Ruby model classes, and it validates Metaschema XML against the Metaschema XML Schema.

## The boundary with NIST Metaschema Java and XSLT

The NIST Metaschema Java framework and XSLT pipelines remain the authoritative implementation of the standard for OSCAL conformance. The recommended pipeline uses both:

- **NIST Metaschema Java/XSLT** performs the authoritative validation and schema transformation against the standard.
- **LutaML** carries the document through lossless editing, multi-format emission and integration with Ruby and Metanorma pipelines.
- **Canon** checks that an edited document is canonical-equivalent to the original apart from the intended change.

The full comparison is on the [LutaML vs NIST Metaschema](/compare/metaschema) page and in the [Metaschema migration guide](/migrate/metaschema).

## Reproduce the check

```sh
# The OSCAL model gem
git clone https://github.com/lutaml/oscal
# follow its README to install and run the model specs

# The Metaschema parser gem
gem install metaschema
ruby -e 'require "metaschema"; ms = Metaschema::Root.from_file(ARGV[0]); puts ms.class' computer-example.xml

# The lutaml-side OSCAL catalog complement fixture
# spec/fixtures/... in lutaml/lutaml, exercised by:
bundle exec rake sota:laws
```

## Links

- [lutaml/oscal](https://github.com/lutaml/oscal)
- [lutaml/metaschema](https://github.com/lutaml/metaschema)
- [metanorma-plugin-oscal](https://github.com/metanorma/metanorma-plugin-oscal)
- [NIST OSCAL](https://pages.nist.gov/OSCAL/) and [NIST Metaschema](https://pages.nist.gov/metaschema/)
- [metaschema-java](https://github.com/usnistgov/metaschema-java) and [metaschema-xslt](https://github.com/usnistgov/metaschema-xslt)
- [Complement documentation](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc)
- [Compare with NIST Metaschema](/compare/metaschema)
- [State of LutaML 2027](/blog/2026-12-31-state-of-lutaml-2027)
