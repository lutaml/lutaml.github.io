#!/usr/bin/env ruby
# frozen_string_literal: true

# Validate every ```lml fence in the website's Markdown pages with the
# Lutaml::Lml parser (lutaml/lutaml.github.io#27).
#
# Usage:
#   gem install lutaml
#   ruby scripts/validate-lml-snippets.rb
#
# Runs from the repository root (the script resolves paths relative to its
# own location). Exits 1, listing every invalid snippet, when any fence fails
# to parse.

require "stringio"
require "lutaml/lml"

ROOT = File.expand_path("..", __dir__)
FENCE = /\A```lml\s*\z/

def lml_fences(path)
  fences = []
  lines = File.readlines(path)
  index = 0
  while index < lines.size
    if lines[index].match?(FENCE)
      start_line = index + 1
      index += 1
      body = []
      while index < lines.size && !lines[index].start_with?("```")
        body << lines[index]
        index += 1
      end
      if index >= lines.size
        fences << [start_line, body.join, "unterminated lml fence"]
      else
        fences << [start_line, body.join, nil]
      end
    end
    index += 1
  end
  fences
end

errors = []
total = 0

Dir.glob(File.join(ROOT, "src", "pages", "**", "*.md")).sort.each do |path|
  relative = path.delete_prefix("#{ROOT}/")
  lml_fences(path).each do |line, code, fence_error|
    total += 1
    next errors << "#{relative}:#{line}: #{fence_error}" if fence_error

    begin
      Lutaml::Lml.parse_document(StringIO.new(code))
    rescue StandardError => e
      message = e.message.lines.first.to_s.strip
      errors << "#{relative}:#{line}: #{message}"
    end
  end
end

if errors.empty?
  puts "LML snippets OK (#{total} fences)"
else
  errors.each { |error| warn error }
  abort "#{errors.size} invalid LML snippet(s) in #{total} fences"
end
