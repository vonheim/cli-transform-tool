import * as XLSX from 'xlsx';
import { Row } from '../types';

/**
 * Formats Row[] into Excel output (Buffer)
 * Writes all rows to a single sheet named "Sheet1".
 */
export function formatExcel(rows: Row[]): Buffer {
  const sheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');

  try {
    return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  } catch (e) {
    throw new Error(`Failed to format Excel file: ${e instanceof Error ? e.message : String(e)}`);
  }
}
