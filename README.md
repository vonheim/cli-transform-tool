# cli-transform-tool

Convert between JSON, CSV, YAML, TOML with optional JavaScript transforms.

A command-line utility for converting data between formats and transforming it using JavaScript expressions. Designed for composability with standard Unix tools via stdin/stdout.

The command-line tool is invoked as `tt` for brevity.

## Installation

```bash
npm install -g cli-transform-tool
```

## Quick Start

```bash
# Convert JSON to CSV
echo '[{"name":"Alice","age":30}]' | tt -o csv

# Convert CSV to JSON
cat data.csv | tt -o json

# Transform data inline
echo '[{"x":1},{"x":2}]' | tt -t 'row => ({...row, doubled: row.x * 2})'
```

## Usage

```
tt [options]

Options:
  -i, --input-format <format>   Input format: json, jsonlines, csv, mysql, bson, yaml, toml
                                (auto-detected for text formats)
  -o, --output-format <format>  Output format: json, jsonlines, csv, tsv, bson, yaml, toml
                                (default: json)
  -t, --transform <code>        JavaScript code to transform each row
  -V, --version                 Output the version number
  -h, --help                    Display help for command
```

## Examples

### Basic Format Conversion

Convert JSON array to CSV:
```bash
echo '[{"name":"Alice","age":30},{"name":"Bob","age":25}]' | tt -o csv
```

Convert CSV to JSON Lines:
```bash
cat users.csv | tt -o jsonlines
```

Convert YAML to JSON:
```bash
cat config.yaml | tt -o json
```

Convert JSON to TOML:
```bash
echo '{"database":"localhost","port":5432}' | tt -o toml
```

### JavaScript Transformations

Add computed fields:
```bash
echo '[{"price":100},{"price":200}]' | tt -t 'row => ({...row, tax: row.price * 0.1, total: row.price * 1.1})'
```

Output:
```json
[
  {"price": 100, "tax": 10, "total": 110},
  {"price": 200, "tax": 20, "total": 220}
]
```

Rename fields:
```bash
echo '[{"firstName":"Alice","lastName":"Smith"}]' | tt -t 'row => ({name: `${row.firstName} ${row.lastName}`})'
```

Output:
```json
[
  {"name": "Alice Smith"}
]
```

Extract nested fields:
```bash
echo '[{"user":{"name":"Alice","email":"alice@example.com"}}]' | tt -t 'row => ({name: row.user.name, email: row.user.email})'
```

### Filtering Data

Filter rows by condition (return null to exclude):
```bash
echo '[{"name":"Alice","age":30},{"name":"Bob","age":17},{"name":"Charlie","age":25}]' | tt -t 'row => row.age >= 18 ? row : null'
```

Output:
```json
[
  {"name": "Alice", "age": 30},
  {"name": "Charlie", "age": 25}
]
```

Filter and transform:
```bash
echo '[{"product":"Widget","price":50},{"product":"Gadget","price":150}]' | tt -t 'row => row.price > 100 ? {...row, category: "premium"} : null'
```

Output:
```json
[
  {"product": "Gadget", "price": 150, "category": "premium"}
]
```

Keep only specific fields:
```bash
echo '[{"id":1,"name":"Alice","email":"alice@example.com","password":"secret"}]' | tt -t 'row => ({id: row.id, name: row.name, email: row.email})'
```

### Working with Different Formats

MySQL table output to JSON:
```bash
mysql -e "SELECT * FROM users" | tt -i mysql -o json
```

JSON Lines to CSV:
```bash
cat logs.jsonl | tt -i jsonlines -o csv
```

BSON to YAML:
```bash
cat data.bson | tt -i bson -o yaml
```

## Supported Formats

### Input Formats
- JSON (arrays and objects)
- JSON Lines (newline-delimited JSON)
- CSV (comma-separated values)
- TSV (tab-separated values, via CSV parser)
- YAML (single and multi-document)
- TOML (tables and array-of-tables)
- BSON (binary JSON)
- MySQL table output (ASCII table format)

### Output Formats
- JSON (pretty-printed arrays)
- JSON Lines (newline-delimited JSON)
- CSV (comma-separated values)
- TSV (tab-separated values)
- YAML (human-readable format)
- TOML (configuration format)
- BSON (binary JSON)

## Transform Function Details

The `-t` / `--transform` option accepts JavaScript code that processes each row. The code can be:

1. **Arrow function**: `'row => ({...row, newField: value})'`
2. **Expression**: `'row.field * 2'`
3. **Function body**: `'return {...row, computed: row.a + row.b}'`

The transform function receives:
- `row`: The current row object
- `index`: The row index (0-based)

Return values:
- **Object**: Include the row in output
- **null or undefined**: Exclude the row (filter it out)

## Format-Specific Notes

**BSON**:
- Input must be explicitly specified with `-i bson` (cannot auto-detect binary formats)
- ObjectIds are converted to hex strings
- Binary data is preserved as Buffers (base64 in JSON output)
- Dates are preserved as JavaScript Date objects

**YAML**:
- Supports both single documents and multi-document format (--- separator)
- Auto-detects document structure

**TOML**:
- Single objects output as flat TOML tables
- Multiple objects output as array-of-tables syntax `[[data]]`
- Parses any array-of-tables section on input

**CSV/TSV**:
- First row is treated as header
- All values are strings unless transformed

## Auto-Detection

For text-based formats, tt automatically detects the input format by analyzing the content structure. Binary formats (BSON) must be explicitly specified with the `-i` flag.

Detection order:
1. MySQL table format (ASCII tables with borders)
2. JSON (arrays/objects)
3. JSON Lines (newline-delimited JSON)
4. TOML (key=value pairs or [sections])
5. YAML (key: value pairs or document markers)
6. CSV (consistent delimiters)

## Error Handling

Errors are reported to stderr with context:

```bash
$ echo 'invalid json' | tt
Error: Failed to parse JSON: Unexpected token i in JSON at position 0

Run "tt --help" for more information.
```

Transform errors include row numbers:
```bash
$ echo '[{"x":1},{"y":2}]' | tt -t 'row => row.x * 2'
Error: Error transforming row 1: Cannot read property 'x' of undefined

Run "tt --help" for more information.
```

## Contributing

Contributions are welcome. Please ensure:
- Code passes TypeScript compilation
- Tests are included for new features
- Documentation is updated

## License

MIT

## Related Tools

- [jq](https://stedolan.github.io/jq/) - JSON processor with its own query language
- [miller](https://github.com/johnkerl/miller) - Like awk/sed/cut/join/sort for CSV/JSON/etc
- [xsv](https://github.com/BurntSushi/xsv) - Fast CSV toolkit written in Rust
