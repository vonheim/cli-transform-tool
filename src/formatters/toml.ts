import * as TOML from '@iarna/toml';
import { Row } from '../types';

/**
 * Formats Row[] into TOML output (string)
 * - Single object: outputs as flat TOML table
 * - Multiple objects: outputs as TOML array of tables ([[items]])
 */
export function formatTOML(rows: Row[]): string {
  try {
    // For a single row, output as flat TOML table
    if (rows.length === 1) {
      return TOML.stringify(rows[0]);
    }

    // For multiple rows, use array-of-tables syntax
    // Wrap rows in an object with a "data" key as array of tables
    const tomlData = { data: rows };

    return TOML.stringify(tomlData);
  } catch (e) {
    throw new Error(`Failed to format TOML: ${e instanceof Error ? e.message : String(e)}`);
  }
}
