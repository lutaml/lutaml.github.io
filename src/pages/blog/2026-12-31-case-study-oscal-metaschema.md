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

### What the metaschema gem generates

The `metaschema` gem covers more than parsing. It generates XSD 1.0 with built-in datatype restrictions and markup content models, JSON Schema draft-07 with imports resolved and inline definitions embedded, and standalone Ruby source for the generated `Lutaml::Model::Serializable` classes. It also emits a checksummed LML model bundle through `Metaschema::LmlModelExporter.export_from_file`, whose `verify_materialization` round trip is a checksum gate for the generated declarations. `Metaschema::ConstraintValidator` validates instances against the supported constraint subset: `allowed-values`, `matches`, `has-cardinality` and `is-unique`, including flag constraints. The feature matrix and known gaps are in the gem's `docs/metaschema-pipeline.adoc`.

### Regenerating the OSCAL models

How do you regenerate the models? In the `oscal` gem, model generation is a Ruby task rather than a hand edit. `bundle exec rake oscal:generate` regenerates OSCAL 1.2.1 into `lib/oscal/v1_2_1/all_models.rb`; `bundle exec rake oscal:generate[1.3.0]` targets a named version instead. At runtime `Oscal::VersionRegistry.available_versions` lists the registered versions, `Oscal::VersionRegistry.detect_version` reads the version from a document, and `Oscal::VersionRegistry.detect_model_type` identifies the root type. Each version gets its own `Lutaml::Model::Register` (`:oscal_1_2_1`) with a fallback chain to `:oscal_common` and `:default`, so the generated symbol type references resolve through the version module. The generated classes are standard `Lutaml::Model::Serializable` objects with typed attributes, and markup content fields such as `title`, `description` and `prose` return arrays; use `.content.join` for plain text or inspect the individual elements.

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

# Parse, build and round-trip a NIST Metaschema XML document
ms = Metaschema::Root.from_file("computer-example.xml")
ms.schema_name    # => "Computer Model"
ms.schema_version # => "0.0.5"

# Generate dynamic Ruby/LutaML classes from a Metaschema module
classes = Metaschema::ModelGenerator.generate_from_file("oscal_catalog_metaschema.xml")
catalog_class = classes["Assembly_catalog"]

# Generate XSD 1.0 and JSON Schema draft-07 from the same module
xsd = Metaschema::XsdSchemaGenerator.generate_from_file("oscal_catalog_metaschema.xml")
json_schema = Metaschema::JsonSchemaGenerator.generate_from_file("oscal_catalog_metaschema.xml")
```

The metaschema gem is a work in progress and may not support every construct of the Metaschema specification; `docs/metaschema-pipeline.adoc` records the feature matrix and known gaps. It validates Metaschema XML against the Metaschema XML Schema, generates XSD and JSON Schema as well as Ruby model classes, and validates generated instances against the supported constraint subset.

## Known limits of the metaschema gem

Two limitations matter before you rely on the generated classes for OSCAL interchange. The first is markup prose: the Metaschema specification says `markup-line` and `markup-multiline` serialize to Markdown strings in JSON and YAML, but the generated models do not yet implement that mapping. A global markup field carries only its text content and drops inline markup elements, an inline markup field keeps nested objects, and markup does not survive an XML -> JSON -> XML round trip intact. Mapping markup to and from Markdown is follow-up work. The second is coverage: the gem documents which Metaschema features are supported and which are not in `docs/metaschema-pipeline.adoc`, and unsupported constructs should be treated as outside the guarantee rather than as settled behavior.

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
bundle exec rake lens:laws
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
