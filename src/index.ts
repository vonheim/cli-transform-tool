#!/usr/bin/env node

import { stdin } from 'process';
import { detectFormat } from './format-detector';
import { parseJSON } from './parsers/json';
import { parseJSONLines } from './parsers/jsonlines';
import { parseCSV } from './parsers/csv';
import { parseMySQLTable } from './parsers/mysql';
import { parseBSON } from './parsers/bson';
import { parseYAML } from './parsers/yaml';
import { formatJSON } from './formatters/json';
import { formatCSV } from './formatters/csv';
import { formatBSON } from './formatters/bson';
import { formatYAML } from './formatters/yaml';
import { transform } from './transformer';
import { InputFormat, OutputFormat, Row } from './types';

interface CliOptions {
  inputFormat?: InputFormat;
  outputFormat: OutputFormat;
  transformCode?: string;
  showHelp: boolean;
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {
    outputFormat: 'json',
    showHelp: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '-i':
      case '--input-format':
        options.inputFormat = args[++i] as InputFormat;
        break;
      case '-o':
      case '--output-format':
        options.outputFormat = args[++i] as OutputFormat;
        break;
      case '-t':
      case '--transform':
        options.transformCode = args[++i];
        break;
      case '--help':
      case '-h':
        options.showHelp = true;
        break;
    }
  }

  return options;
}

function showHelp() {
  console.log(`
tt - Transform Tool

A command-line tool for transforming JSON, CSV, BSON, YAML, and other data formats.

Usage: tt [options]

Options:
  -i, --input-format <format>   Input format: json, jsonlines, csv, mysql, bson, yaml
                                (auto-detected for text formats, required for bson)
  -o, --output-format <format>  Output format: json, csv, tsv, bson, yaml (default: json)
  -t, --transform <code>        JavaScript code to transform each row
                                Example: 'row => ({...row, doubled: row.x * 2})'
  -h, --help                    Show this help message

Examples:
  # Transform JSON array, adding a field
  echo '[{"x":1},{"x":2}]' | tt -t 'row => ({...row, y: row.x * 2})'

  # Convert CSV to JSON
  cat data.csv | tt -o json

  # Convert JSON to BSON
  cat data.json | tt -o bson > data.bson

  # Convert BSON to JSON
  cat data.bson | tt -i bson -o json

  # Convert JSON to YAML
  cat data.json | tt -o yaml

  # Convert YAML to JSON
  cat data.yaml | tt -i yaml -o json

  # Transform BSON data
  cat data.bson | tt -i bson -t 'row => ({...row, processed: true})'

  # Filter rows
  cat data.json | tt -t 'row => row.age > 18 ? row : null'

  # Transform MySQL output
  mysql -e "SELECT * FROM users" | tt -i mysql -o json

Notes:
  - BSON input must be specified with --input-format bson (cannot auto-detect)
  - BSON ObjectIds are converted to hex strings
  - BSON Binary data is preserved as Buffers (base64 in JSON output)
  - BSON Dates are preserved as JavaScript Date objects
  - YAML supports both single documents and multi-document format (--- separator)
`);
}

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
    default:
      throw new Error(`Unknown input format: ${format}`);
  }
}

function formatOutput(rows: Row[], format: OutputFormat): string | Buffer {
  switch (format) {
    case 'json':
      return formatJSON(rows);
    case 'csv':
      return formatCSV(rows);
    case 'tsv':
      return formatCSV(rows, "\t");
    case 'bson':
      return formatBSON(rows);
    case 'yaml':
      return formatYAML(rows);
    default:
      throw new Error(`Unknown output format: ${format}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const options = parseArgs(args);

  if (options.showHelp) {
    showHelp();
    process.exit(0);
  }

  try {
    // Read input from stdin
    const input = await readStdin();

    if (input.length === 0) {
      console.error('Error: No input provided');
      process.exit(1);
    }

    // Detect or use specified format
    let inputFormat: InputFormat;
    if (options.inputFormat) {
      inputFormat = options.inputFormat;
    } else {
      // Auto-detection only works for text formats
      const text = input.toString('utf8');
      if (!text.trim()) {
        console.error('Error: No input provided');
        process.exit(1);
      }
      inputFormat = detectFormat(text);
    }

    // Parse input
    let rows = parseInput(input, inputFormat);

    // Apply transformation if provided
    if (options.transformCode) {
      rows = transform(rows, options.transformCode);
    }

    // Format output
    const output = formatOutput(rows, options.outputFormat);

    // Write to stdout (binary-aware)
    if (Buffer.isBuffer(output)) {
      process.stdout.write(output);
    } else {
      console.log(output);
    }

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
