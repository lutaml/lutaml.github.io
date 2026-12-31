// Code samples used across the homepage, use cases, comparison pages and the
// playground. They mirror verified examples in the runtime repositories.

export interface Snippet {
  label: string;
  language: string;
  code: string;
}

export const bookLml = `class Book {
  attribute title, String
  attribute author, String
  attribute isbn, String { pattern /[0-9-]+/ }
}`;

export const bookRuby = `require "lutaml/model"

class Book < Lutaml::Model::Serializable
  attribute :title, :string
  attribute :author, :string
  attribute :isbn, :string

  key_value do
    map "title", to: :title
    map "author", to: :author
    map "isbn", to: :isbn
  end

  xml do
    element "book"
    map_element "title", to: :title
    map_element "author", to: :author
    map_element "isbn", to: :isbn
  end
end

book = Book.from_xml(
  "<book><title>Dune</title><author>Frank Herbert</author>" \\
  "<isbn>978-0441172719</isbn></book>"
)
book.to_json`;

export const bookRust = `use lutaml_rs::lml::LmlRuntime;

const LML: &str = r#"
class Book {
  attribute title, String
  attribute author, String
  attribute isbn, String { pattern /[0-9-]+/ }
}
"#;

let runtime = LmlRuntime::from_lml(LML)?;
let codec = runtime.codec("Book")?;
let book = codec.from_json(
    r#"{"title":"Dune","author":"Frank Herbert","isbn":"978-0441172719"}"#,
)?;
println!("{}", codec.to_json(&book)?);`;

export const bookPython = `import lutaml

LML = """
class Book {
  attribute title, String
  attribute author, String
  attribute isbn, String { pattern /[0-9-]+/ }
}
"""

Book = lutaml.compile(LML).Book
book = Book.from_json(
    '{"title":"Dune","author":"Frank Herbert","isbn":"978-0441172719"}'
)
print(book.to_json())`;

export const bookTypeScript = `import { loadDocument } from "lutaml";

// Validate an LML v2 JSON document exported by Ruby (\`lutaml lml export\`)
// and read its canonical SHA-256 identity.
const loaded = loadDocument(bytes, "json");
console.log(loaded.version, loaded.checksum);

// Generate typed models plus JSON/YAML/XML codecs and a checksummed manifest:
//   npx lutaml generate bundle.json --out src/generated
//   npx lutaml verify artifacts src/generated --expected-sha256 <digest>`;

export const homeCodeTabs: Snippet[] = [
  { label: "LML", language: "lml", code: bookLml },
  { label: "Ruby", language: "ruby", code: bookRuby },
  { label: "Rust", language: "rust", code: bookRust },
  { label: "Python", language: "python", code: bookPython },
  { label: "TypeScript", language: "typescript", code: bookTypeScript },
];

export const complementBefore = `# A model describes only the attributes it declares.
class Catalog < Lutaml::Model::Serializable
  attribute :uuid, :string

  xml do
    element "catalog"
    map_attribute "uuid", to: :uuid
  end
end

# Input carries a comment, a processing instruction and an unknown child.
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
# A plain model serializer drops the comment, the PI and <ext:note>.`;

export const complementAfter = `model, complement = Catalog.from_xml_with_complement(xml)

complement.unknown_children   # => {"ext:note" => [...]}
complement.comments           # => [<!-- editorial note -->]
complement.namespaces         # => [NamespaceUse(uri: "urn:example:ext", prefix: "ext")]

model.uuid = "c2"
model.to_xml                  # merges model + complement: residue survives the edit

# Canon checks canonical equivalence instead of asserting a few values.
require "canon"
Canon.equivalent?(expected_xml, model.to_xml, profile: :spec_friendly)`;

export const deltaPutSnippet = `doc = Doc.new(id: "d1", entries: [Entry.new(name: "a", value: 1)])

# A full render establishes the baseline and arms dirty tracking.
previous = doc.to_hash

doc.entries[0].value = 2
updated = Doc.delta_put(previous, doc)
updated == doc.to_hash # => true, byte-for-byte parity with a full emission

# The same API works for serialized JSON, YAML and TOML strings.
json = doc.to_json
doc.id = "d2"
Doc.delta_put(json, doc, format: :json) == doc.to_json # => true

# Lanes without incremental support raise DeltaUnsupportedError with a named
# opt-out clause instead of emitting a partial document.`;

export const exactJsonSnippet = `import { loadDocument } from "lutaml";

// Strict LML v2 document validation: duplicate keys, unsafe YAML, lone
// surrogates and non-neutral numbers are refused with a structured code.
const loaded = loadDocument(bytes, "json");

console.log(loaded.version);   // 1 or 2
console.log(loaded.checksum);  // canonical SHA-256 of the document

// JSON codecs consume portable-exact-json-v1 only: integers, decimals,
// rationals and floats travel as exact strings. Ruby's default ruby-native-v1
// output is refused by name rather than coerced through floating point.`;

export const conformanceCommands = `# Lens laws (GetPut, PutGet, PutPut, edit-aware put, complement stability)
bundle exec rake lens:laws

# Rust conformance and the Rust-native lens-laws oracle (with canon-rs)
cargo test --locked --all-targets
cargo test --locked --features canon --test canon_lens_laws

# LML conformance corpus (independent package, never written by the checker)
bundle exec ruby -Ilib scripts/lml/export_conformance.rb --check
bundle exec rspec spec/lutaml/model/lml_conformance_spec.rb

# Shared cross-runtime suite
git clone https://github.com/lutaml/lutaml-testsuite
# moxml conformance and identity datasets
rake corpus:check`;
