import { Row } from '../types';

export function parseMySQLTable(input: Buffer): Row[] {
  const text = input.toString('utf8');
  const lines = text.trim().split('\n');

  // Filter out separator lines (lines starting with +)
  const dataLines = lines.filter(line => !line.trim().startsWith('+'));

  if (dataLines.length < 1) {
    throw new Error('No data found in MySQL table output');
  }

  // First line should be headers
  const headerLine = dataLines[0];
  const headers = headerLine
    .split('|')
    .map(h => h.trim())
    .filter(h => h.length > 0);

  if (headers.length === 0) {
    throw new Error('No headers found in MySQL table output');
  }

  // Rest are data rows
  const rows: Row[] = [];
  for (let i = 1; i < dataLines.length; i++) {
    const line = dataLines[i];
    const values = line
      .split('|')
      .map(v => v.trim())
      .filter((v, idx) => idx > 0 && idx <= headers.length);

    if (values.length > 0) {
      const row: Row = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });
      rows.push(row);
    }
  }

  return rows;
}
