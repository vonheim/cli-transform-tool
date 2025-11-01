#!/usr/bin/env node

import { stdin } from 'process';
import { detectFormat } from './format-detector';
import { parseJSON } from './parsers/json';
import { parseJSONLines } from './parsers/jsonlines';
import { parseCSV } from './parsers/csv';
import { parseMySQLTable } from './parsers/mysql';
import { formatJSON } from './formatters/json';
import { formatCSV } from './formatters/csv';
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

A command-line tool for transforming JSON, CSV, and other data formats.

Usage: tt [options]

Options:
  -i, --input-format <format>   Input format: json, jsonlines, csv, mysql
                                (auto-detected if not specified)
  -o, --output-format <format>  Output format: json, csv, tsv (default: json)
  -t, --transform <code>        JavaScript code to transform each row
                                Example: 'row => ({...row, doubled: row.x * 2})'
  -h, --help                    Show this help message

Examples:
  # Transform JSON array, adding a field
  echo '[{"x":1},{"x":2}]' | tt -t 'row => ({...row, y: row.x * 2})'

  # Convert CSV to JSON
  cat data.csv | tt -o json

  # Filter rows
  cat data.json | tt -t 'row => row.age > 18 ? row : null'

  # Transform MySQL output
  mysql -e "SELECT * FROM users" | tt -i mysql -o json
`);
}

async function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';

    stdin.setEncoding('utf8');

    stdin.on('data', chunk => {
      data += chunk;
    });

    stdin.on('end', () => {
      resolve(data);
    });

    stdin.on('error', reject);
  });
}

function parseInput(input: string, format: InputFormat): Row[] {
  switch (format) {
    case 'json':
      return parseJSON(input);
    case 'jsonlines':
      return parseJSONLines(input);
    case 'csv':
      return parseCSV(input);
    case 'mysql':
      return parseMySQLTable(input);
    default:
      throw new Error(`Unknown input format: ${format}`);
  }
}

function formatOutput(rows: Row[], format: OutputFormat): string {
  switch (format) {
    case 'json':
      return formatJSON(rows);
    case 'csv':
      return formatCSV(rows);
    case 'tsv':
      return formatCSV(rows, "\t");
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

    if (!input.trim()) {
      console.error('Error: No input provided');
      process.exit(1);
    }

    // Detect or use specified format
    const inputFormat = options.inputFormat || detectFormat(input);

    // Parse input
    let rows = parseInput(input, inputFormat);

    // Apply transformation if provided
    if (options.transformCode) {
      rows = transform(rows, options.transformCode);
    }

    // Format output
    const output = formatOutput(rows, options.outputFormat);

    // Write to stdout
    console.log(output);

  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
