import { Row } from '../types';

export function parseJSON(input: Buffer): Row[] {
  const text = input.toString('utf8');
  const parsed = JSON.parse(text);

  // If it's already an array, return it
  if (Array.isArray(parsed)) {
    return parsed;
  }

  // If it's a single object, wrap it in an array
  if (typeof parsed === 'object' && parsed !== null) {
    return [parsed];
  }

  throw new Error('JSON input must be an object or array of objects');
}
