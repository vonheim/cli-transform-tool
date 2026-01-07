import { Row } from '../types';

/**
 * Formats Row[] into JSON Lines output (string)
 * Each row becomes a single line of JSON
 */
export function formatJSONLines(rows: Row[]): string {
  try {
    return rows.map(row => JSON.stringify(row)).join('\n');
  } catch (e) {
    throw new Error(`Failed to format JSON Lines: ${e instanceof Error ? e.message : String(e)}`);
  }
}
