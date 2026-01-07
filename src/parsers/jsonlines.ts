import { Row } from '../types';

export function parseJSONLines(input: Buffer): Row[] {
  const text = input.toString('utf8');
  const lines = text.trim().split('\n').filter(line => line.trim());
  const rows: Row[] = [];

  for (const line of lines) {
    try {
      const parsed = JSON.parse(line);
      rows.push(parsed);
    } catch (e) {
      throw new Error(`Invalid JSON on line: ${line}`);
    }
  }

  return rows;
}
