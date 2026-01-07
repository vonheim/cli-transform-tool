import { serialize } from 'bson';
import { Row } from '../types';

/**
 * Formats Row[] into BSON output (Buffer)
 * Creates a concatenated stream of BSON documents
 */
export function formatBSON(rows: Row[]): Buffer {
  if (rows.length === 0) {
    // Return empty buffer for empty array
    return Buffer.alloc(0);
  }

  const buffers: Buffer[] = [];

  for (const row of rows) {
    try {
      // Serialize each row as a separate BSON document
      const bsonDoc = serialize(row);
      buffers.push(Buffer.from(bsonDoc));
    } catch (e) {
      throw new Error(`Failed to serialize row to BSON: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  // Concatenate all BSON documents
  return Buffer.concat(buffers);
}
