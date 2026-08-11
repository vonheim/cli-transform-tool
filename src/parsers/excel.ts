import * as XLSX from 'xlsx';
import { Row } from '../types';

/**
 * Parses Excel input (Buffer) into Row[]
 * Reads the first sheet and converts to array of objects using the header row.
 */
export function parseExcel(input: Buffer): Row[] {
  if (!Buffer.isBuffer(input)) {
    throw new Error('Excel parser requires Buffer input');
  }

  if (input.length === 0) {
    throw new Error('Empty Excel input');
  }

  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(input, { type: 'buffer', cellDates: true });
  } catch (e) {
    throw new Error(`Failed to parse Excel file: ${e instanceof Error ? e.message : String(e)}`);
  }

  if (workbook.SheetNames.length === 0) {
    throw new Error('Excel file contains no sheets');
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows: Row[] = XLSX.utils.sheet_to_json(sheet, { defval: null });

  return rows;
}
