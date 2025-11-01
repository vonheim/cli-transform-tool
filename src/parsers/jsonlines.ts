import { Row } from '../types';

export function parseJSONLines(input: string): Row[] {
  const lines = input.trim().split('\n').filter(line => line.trim());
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
