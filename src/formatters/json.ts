import { Row } from '../types';

export function formatJSON(rows: Row[]): string {
  return JSON.stringify(rows, null, 2);
}
