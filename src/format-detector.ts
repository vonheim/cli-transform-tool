import * as XLSX from 'xlsx';
import { InputFormat } from './types';

/**
 * Attempts to auto-detect a binary input format by inspecting magic bytes.
 * Excel files are ZIP archives, so a ZIP signature is confirmed by actually
 * reading it as a workbook (to avoid misdetecting other ZIP-based files).
 * Note: BSON cannot be auto-detected and must be specified with --input-format.
 */
export function detectBinaryFormat(input: Buffer): InputFormat | null {
  const isZipSignature = input.length >= 4 &&
    input[0] === 0x50 && input[1] === 0x4b &&
    (input[2] === 0x03 || input[2] === 0x05 || input[2] === 0x07) &&
    (input[3] === 0x04 || input[3] === 0x06 || input[3] === 0x08);

  if (!isZipSignature) {
    return null;
  }

  try {
    const workbook = XLSX.read(input, { type: 'buffer' });
    if (workbook.SheetNames.length > 0) {
      return 'excel';
    }
  } catch (e) {
    // Not a valid Excel file
  }

  return null;
}

/**
 * Attempts to auto-detect the format of text input.
 * Note: Binary formats (BSON) cannot be auto-detected and must be
 * explicitly specified with --input-format flag.
 */
export function detectFormat(input: string): InputFormat {
  const trimmed = input.trim();

  if (!trimmed) {
    throw new Error('Empty input');
  }

  // Check for MySQL table format (starts with +---+ or +---)
  if (/^\+[-+]+\+\s*$/m.test(trimmed)) {
    return 'mysql';
  }

  // Check for JSON array or object
  if ((trimmed.startsWith('[') && trimmed.endsWith(']')) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch (e) {
      // Not valid JSON, continue checking
    }
  }

  // Check for JSON Lines (each line is valid JSON)
  const lines = trimmed.split('\n').filter(line => line.trim());
  if (lines.length > 0) {
    let jsonLineCount = 0;
    for (const line of lines) {
      try {
        JSON.parse(line);
        jsonLineCount++;
      } catch (e) {
        break;
      }
    }
    if (jsonLineCount === lines.length && jsonLineCount > 0) {
      return 'jsonlines';
    }
  }

  // Check for TOML format
  // TOML typically has:
  // - Section headers with square brackets [section] or [[array]]
  // - Key-value pairs with equals sign (key = value)
  // - Comments starting with #
  if (/^\s*\[[\w.-]+\]/m.test(trimmed) ||
      /^\s*\[\[[\w.-]+\]\]/m.test(trimmed) ||
      /^\s*[\w-]+\s*=\s*.+/m.test(trimmed)) {
    // Try to parse as TOML to confirm
    try {
      const TOML = require('@iarna/toml');
      const parsed = TOML.parse(trimmed);
      if (parsed !== null && parsed !== undefined) {
        return 'toml';
      }
    } catch (e) {
      // Not valid TOML, continue checking
    }
  }

  // Check for YAML format
  // YAML typically has:
  // - Document separator (---) at the start
  // - Key-value pairs with colons (key: value)
  // - List items with dashes (- item)
  // - Indentation-based structure
  if (trimmed.startsWith('---') ||
      /^[\w-]+:\s*.+/m.test(trimmed) ||
      /^\s*-\s+\w+/m.test(trimmed)) {
    // Try to parse as YAML to confirm
    try {
      const yaml = require('js-yaml');
      const parsed = yaml.load(trimmed);
      if (parsed !== null && parsed !== undefined) {
        return 'yaml';
      }
    } catch (e) {
      // Not valid YAML, continue checking
    }
  }

  // Check for CSV (look for consistent delimiters)
  const firstLines = lines.slice(0, 5);
  if (firstLines.length > 0) {
    const commaCount = firstLines[0].split(',').length;
    const tabCount = firstLines[0].split('\t').length;

    // Check if delimiter count is consistent across lines
    if (commaCount > 1 && firstLines.every(line => line.split(',').length === commaCount)) {
      return 'csv';
    }
    if (tabCount > 1 && firstLines.every(line => line.split('\t').length === tabCount)) {
      return 'csv';
    }
  }

  throw new Error('Unable to detect input format. Please specify with --input-format');
}
