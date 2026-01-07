import * as yaml from 'js-yaml';
import { Row } from '../types';

/**
 * Parses YAML input (Buffer) into Row[]
 * Supports both:
 * - YAML array of objects
 * - Single YAML object (wraps in array)
 * - YAML documents (multiple documents separated by ---)
 */
export function parseYAML(input: Buffer): Row[] {
  const text = input.toString('utf8');

  try {
    // Try to load all documents (handles --- separated documents)
    const docs = yaml.loadAll(text);

    if (docs.length === 0) {
      throw new Error('Empty YAML input');
    }

    // Flatten the results
    const rows: Row[] = [];

    for (const doc of docs) {
      if (doc === null || doc === undefined) {
        continue;
      }

      // If document is an array, add all items
      if (Array.isArray(doc)) {
        rows.push(...doc);
      }
      // If document is an object, add it as a single row
      else if (typeof doc === 'object') {
        rows.push(doc);
      }
      // Skip primitive values
    }

    if (rows.length === 0) {
      throw new Error('YAML input must contain objects or arrays of objects');
    }

    return rows;
  } catch (e) {
    throw new Error(`Failed to parse YAML: ${e instanceof Error ? e.message : String(e)}`);
  }
}
