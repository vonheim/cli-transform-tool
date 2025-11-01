import { stringify } from 'csv-stringify/sync';
import { Row } from '../types';

export function formatCSV(rows: Row[], delimiter:string = ','): string {
  if (rows.length === 0) {
    return '';
  }

  // Get all unique keys from all rows
  const allKeys = new Set<string>();
  rows.forEach(row => {
    Object.keys(row).forEach(key => allKeys.add(key));
  });

  const columns = Array.from(allKeys);

  try {
    return stringify(rows, {
      header: true,
      columns: columns,
      delimiter,
    });
  } catch (e) {
    throw new Error(`Failed to format CSV: ${e instanceof Error ? e.message : String(e)}`);
  }
}
