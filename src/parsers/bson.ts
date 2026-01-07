import { deserialize, ObjectId, Binary, Long, Decimal128 } from 'bson';
import { Row } from '../types';

/**
 * Converts BSON extended types to standard JavaScript types
 * - ObjectId -> hex string
 * - Binary -> Buffer
 * - Date -> JavaScript Date object
 * - Long -> number (or string if too large)
 * - Decimal128 -> number
 */
function normalizeValue(value: any): any {
  if (value === null || value === undefined) {
    return value;
  }

  // Handle plain Buffers (when promoteBuffers: true is used)
  if (Buffer.isBuffer(value)) {
    return value;
  }

  // Handle BSON ObjectId
  if (value instanceof ObjectId || value._bsontype === 'ObjectId') {
    return value.toHexString();
  }

  // Handle BSON Binary
  if (value instanceof Binary || value._bsontype === 'Binary') {
    // When promoteBuffers is true, BSON returns a Buffer directly
    if (Buffer.isBuffer(value)) {
      return value;
    }
    // Otherwise, get the buffer from the Binary object
    const buffer = value.buffer || value.value();
    return Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  }

  // Handle BSON Long
  if (value instanceof Long || value._bsontype === 'Long') {
    const num = value.toNumber();
    // If too large for safe integer, return as string
    if (num > Number.MAX_SAFE_INTEGER || num < Number.MIN_SAFE_INTEGER) {
      return value.toString();
    }
    return num;
  }

  // Handle BSON Decimal128
  if (value instanceof Decimal128 || value._bsontype === 'Decimal128') {
    return parseFloat(value.toString());
  }

  // Handle Date (BSON dates are already JS Date objects)
  if (value instanceof Date) {
    return value;
  }

  // Recursively handle arrays
  if (Array.isArray(value)) {
    return value.map(normalizeValue);
  }

  // Recursively handle objects
  if (typeof value === 'object') {
    const normalized: any = {};
    for (const [key, val] of Object.entries(value)) {
      normalized[key] = normalizeValue(val);
    }
    return normalized;
  }

  return value;
}

/**
 * Parses BSON input (Buffer) into Row[]
 * Supports both:
 * - Multiple concatenated BSON documents
 * - Single BSON document (wraps in array)
 */
export function parseBSON(input: Buffer): Row[] {
  if (!Buffer.isBuffer(input)) {
    throw new Error('BSON parser requires Buffer input');
  }

  if (input.length === 0) {
    throw new Error('Empty BSON input');
  }

  const rows: Row[] = [];
  let offset = 0;

  // Try to parse multiple BSON documents
  while (offset < input.length) {
    try {
      // Read BSON document size (first 4 bytes, little-endian)
      if (offset + 4 > input.length) {
        throw new Error('Incomplete BSON document: missing size header');
      }

      const docSize = input.readInt32LE(offset);

      if (docSize < 5) {
        throw new Error(`Invalid BSON document size: ${docSize}`);
      }

      if (offset + docSize > input.length) {
        throw new Error(`Incomplete BSON document: expected ${docSize} bytes, got ${input.length - offset}`);
      }

      // Extract and deserialize this document
      const docBuffer = input.slice(offset, offset + docSize);
      const doc = deserialize(docBuffer, { promoteBuffers: true });

      // Normalize BSON extended types
      const normalized = normalizeValue(doc);
      rows.push(normalized);

      offset += docSize;
    } catch (e) {
      // If we've already parsed some documents, return them
      if (rows.length > 0) {
        break;
      }

      // Otherwise, it might be a single malformed document
      throw new Error(`Failed to parse BSON: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  if (rows.length === 0) {
    throw new Error('No valid BSON documents found');
  }

  return rows;
}
