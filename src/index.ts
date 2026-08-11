#!/usr/bin/env node

import { stdin } from 'process';
import { Command } from 'commander';
import { detectFormat, detectBinaryFormat } from './format-detector';
import { parseJSON } from './parsers/json';
import { parseJSONLines } from './parsers/jsonlines';
import { parseCSV } from './parsers/csv';
import { parseMySQLTable } from './parsers/mysql';
import { parseBSON } from './parsers/bson';
import { parseYAML } from './parsers/yaml';
import { parseTOML } from './parsers/toml';
import { parseExcel } from './parsers/excel';
import { formatJSON } from './formatters/json';
import { formatJSONLines } from './formatters/jsonlines';
import { formatCSV } from './formatters/csv';
import { formatBSON } from './formatters/bson';
import { formatYAML } from './formatters/yaml';
import { formatTOML } from './formatters/toml';
import { formatExcel } from './formatters/excel';
import { transform } from './transformer';
import { InputFormat, OutputFormat, Row } from './types';
import { version } from '../package.json';

// Valid format constants for validation
const VALID_INPUT_FORMATS: readonly InputFormat[] = ['json', 'jsonlines', 'csv', 'mysql', 'bson', 'yaml', 'toml', 'excel'];
const VALID_OUTPUT_FORMATS: readonly OutputFormat[] = ['json', 'jsonlines', 'csv', 'tsv', 'bson', 'yaml', 'toml', 'excel'];

// Set up CLI with Commander
const program = new Command();

program
  .name('tt')
  .description('Command-line tool for transforming JSON, CSV, BSON, YAML, TOML, and other data formats')
  .version(version)
  .option('-i, --input-format <format>', 'Input format: json, jsonlines, csv, mysql, bson, yaml, toml, excel (auto-detected for text formats and excel)')
  .option('-o, --output-format <format>', 'Output format: json, jsonlines, csv, tsv, bson, yaml, toml, excel', 'json')
  .option('-t, --transform <code>', 'JavaScript code to transform each row')
  .addHelpText('after', `
Examples:
  # Transform JSON array, adding a field
  echo '[{"x":1},{"x":2}]' | tt -t 'row => ({...row, y: row.x * 2})'

  # Convert CSV to JSON
  cat data.csv | tt -o json

  # Convert JSON to JSON Lines
  cat data.json | tt -o jsonlines

  # Convert JSON to BSON
  cat data.json | tt -o bson > data.bson

  # Convert BSON to JSON
  cat data.bson | tt -i bson -o json

  # Convert JSON to YAML
  cat data.json | tt -o yaml

  # Convert YAML to JSON
  cat data.yaml | tt -i yaml -o json

  # Convert JSON to TOML
  cat data.json | tt -o toml

  # Convert TOML to JSON
  cat config.toml | tt -i toml -o json

  # Transform BSON data
  cat data.bson | tt -i bson -t 'row => ({...row, processed: true})'

  # Filter rows (return null to exclude)
  cat data.json | tt -t 'row => row.age > 18 ? row : null'

  # Convert Excel to JSON (auto-detected, reads first sheet)
  cat data.xlsx | tt -o json

  # Convert Excel to CSV
  cat data.xlsx | tt -o csv

  # Convert JSON to Excel
  cat data.json | tt -o excel > data.xlsx

  # Transform MySQL output
  mysql -e "SELECT * FROM users" | tt -i mysql -o json

Notes:
  - BSON input must be specified with --input-format bson (cannot auto-detect)
  - BSON ObjectIds are converted to hex strings
  - BSON Binary data is preserved as Buffers (base64 in JSON output)
  - BSON Dates are preserved as JavaScript Date objects
  - YAML supports both single documents and multi-document format (--- separator)
  - TOML outputs arrays as array-of-tables syntax ([[data]])
  - Excel input is auto-detected from its ZIP signature (--input-format excel also works)
  - Excel reads the first sheet; dates are preserved as JavaScript Date objects
  - Excel output writes all rows to a single sheet named "Sheet1"
`);

async function readStdin(): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];

    stdin.on('data', chunk => {
      chunks.push(Buffer.from(chunk));
    });

    stdin.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    stdin.on('error', reject);
  });
}

function parseInput(input: Buffer, format: InputFormat): Row[] {
  switch (format) {
    case 'json':
      return parseJSON(input);
    case 'jsonlines':
      return parseJSONLines(input);
    case 'csv':
      return parseCSV(input);
    case 'mysql':
      return parseMySQLTable(input);
    case 'bson':
      return parseBSON(input);
    case 'yaml':
      return parseYAML(input);
    case 'toml':
      return parseTOML(input);
    case 'excel':
      return parseExcel(input);
    default:
      throw new Error(`Unknown input format: ${format}`);
  }
}

function formatOutput(rows: Row[], format: OutputFormat): string | Buffer {
  switch (format) {
    case 'json':
      return formatJSON(rows);
    case 'jsonlines':
      return formatJSONLines(rows);
    case 'csv':
      return formatCSV(rows);
    case 'tsv':
      return formatCSV(rows, "\t");
    case 'bson':
      return formatBSON(rows);
    case 'yaml':
      return formatYAML(rows);
    case 'toml':
      return formatTOML(rows);
    case 'excel':
      return formatExcel(rows);
    default:
      throw new Error(`Unknown output format: ${format}`);
  }
}

async function main() {
  // Parse command-line arguments with Commander
  program.parse();
  const options = program.opts();

  // Validate input format if provided
  if (options.inputFormat && !VALID_INPUT_FORMATS.includes(options.inputFormat)) {
    console.error(`Error: Invalid input format: "${options.inputFormat}"`);
    console.error(`Valid formats: ${VALID_INPUT_FORMATS.join(', ')}`);
    process.exit(1);
  }

  // Validate output format
  if (!VALID_OUTPUT_FORMATS.includes(options.outputFormat)) {
    console.error(`Error: Invalid output format: "${options.outputFormat}"`);
    console.error(`Valid formats: ${VALID_OUTPUT_FORMATS.join(', ')}`);
    process.exit(1);
  }

  try {
    // Read input from stdin
    const input = await readStdin();

    if (input.length === 0) {
      console.error('Error: No input received. Usage: cat file.json | tt -o csv');
      console.error('Run "tt --help" for more information.');
      process.exit(1);
    }

    // Detect or use specified format
    let inputFormat: InputFormat;
    if (options.inputFormat) {
      inputFormat = options.inputFormat as InputFormat;
    } else {
      const binaryFormat = detectBinaryFormat(input);
      if (binaryFormat) {
        inputFormat = binaryFormat;
      } else {
        // Fall back to text-based detection
        const text = input.toString('utf8');
        if (!text.trim()) {
          console.error('Error: Input is empty or contains only whitespace');
          console.error('Run "tt --help" for more information.');
          process.exit(1);
        }
        inputFormat = detectFormat(text);
      }
    }

    // Parse input
    let rows = parseInput(input, inputFormat);

    // Apply transformation if provided
    if (options.transform) {
      rows = transform(rows, options.transform);
    }

    // Format output
    const output = formatOutput(rows, options.outputFormat as OutputFormat);

    // Write to stdout (binary-aware)
    if (Buffer.isBuffer(output)) {
      process.stdout.write(output);
    } else {
      console.log(output);
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}`);
    console.error('\nRun "tt --help" for more information.');
    process.exit(1);
  }
}

main();
