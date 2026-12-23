---
layout: ../../layouts/Guide.astro
---

# Ruby Quick Start

Install the `lutaml` gem, define a model, and serialize it to and from the
formats your application needs.

## Installation

Add the gem to your Gemfile:

```ruby
gem "lutaml"
```

Then run `bundle install` (or `gem install lutaml`).

## Define a model

```ruby
require "lutaml/model"

class Person < Lutaml::Model::Serializable
  attribute :name, :string
  attribute :age, :integer

  xml do
    element "person"
    map_element "name", to: :name
    map_element "age", to: :age
  end

  key_value do
    map "name", to: :name
    map "age", to: :age
  end
end
```

`key_value` applies to JSON, YAML, TOML and Hash; `xml` applies to XML. The
`lutaml` gem ships a native Rust extension for hot paths and falls back to the
pure-Ruby lane when the extension is unavailable.

## Serialize and parse

```ruby
person = Person.new(name: "Ada", age: 36)

person.to_xml   # => <person><name>Ada</name><age>36</age></person>
person.to_json  # => {"name":"Ada","age":36}
person.to_yaml

Person.from_json('{"name":"Ada","age":36}')
Person.from_xml("<person><name>Ada</name><age>36</age></person>")
```

## Next steps

- [Simple Tutorial](/guide/simple-tutorial) — LutaML language basics.
- [Complement and round-trips](https://github.com/lutaml/lutaml/blob/main/docs/complement.adoc) — residue-preserving parsing.
- [Native engines](https://github.com/lutaml/lutaml/blob/main/docs/_guides/native-engines.adoc) — leptris, yeptris and the bundled `lutaml-rs` extension.
- [GitHub repository](https://github.com/lutaml/lutaml) — guides, schema generation, validation, and the API reference.
