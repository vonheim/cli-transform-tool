import { parse } from 'csv-parse/sync';
import { Row } from '../types';

export function parseCSV(input: string): Row[] {
  try {
    const records = parse(input, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relaxColumnCount: true,
      // Try to auto-detect delimiter
      delimiter: [',', '\t', ';', '|']
    });

    return records as Row[];
  } catch (e) {
    throw new Error(`Failed to parse CSV: ${e instanceof Error ? e.message : String(e)}`);
  }
}
