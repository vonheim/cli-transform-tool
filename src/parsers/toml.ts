import * as TOML from '@iarna/toml';
import { Row } from '../types';

/**
 * Parses TOML input (Buffer) into Row[]
 * Supports:
 * - TOML array of tables ([[items]])
 * - Single TOML table (wraps in array)
 * - Top-level arrays
 */
export function parseTOML(input: Buffer): Row[] {
  const text = input.toString('utf8');

  try {
    const parsed = TOML.parse(text);

    if (parsed === null || parsed === undefined) {
      throw new Error('Empty TOML input');
    }

    const rows: Row[] = [];

    // If parsed result is an object
    if (typeof parsed === 'object' && !Array.isArray(parsed)) {
      // Check if there are any array-of-tables (arrays of objects)
      let foundArrays = false;

      for (const key in parsed) {
        const value = parsed[key];
        if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
          // This is likely an array of tables
          rows.push(...(value as Row[]));
          foundArrays = true;
        }
      }

      // If no arrays found, treat the whole object as a single row
      if (!foundArrays) {
        rows.push(parsed as Row);
      }
    }
    // If parsed result is an array
    else if (Array.isArray(parsed)) {
      rows.push(...(parsed as Row[]));
    }

    if (rows.length === 0) {
      throw new Error('TOML input must contain objects or arrays of objects');
    }

    return rows;
  } catch (e) {
    throw new Error(`Failed to parse TOML: ${e instanceof Error ? e.message : String(e)}`);
  }
}
