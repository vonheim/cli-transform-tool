import * as yaml from 'js-yaml';
import { Row } from '../types';

/**
 * Formats Row[] into YAML output (string)
 * Outputs as a YAML array of objects
 */
export function formatYAML(rows: Row[]): string {
  try {
    // Format as YAML array
    return yaml.dump(rows, {
      indent: 2,
      lineWidth: -1, // Don't wrap lines
      noRefs: true,  // Don't use anchors/references
    });
  } catch (e) {
    throw new Error(`Failed to format YAML: ${e instanceof Error ? e.message : String(e)}`);
  }
}
