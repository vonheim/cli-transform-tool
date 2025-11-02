import { Row } from './types';

export function transform(rows: Row[], code: string): Row[] {
  // Create a function from the user's code
  // The code can be either:
  // 1. An arrow function: "row => row.x * 2"
  // 2. A function body: "return row.x * 2"
  // 3. An expression: "row.x * 2"

  let transformFn: (row: Row, index: number) => any;

  try {
    // Try to evaluate as a function expression
    transformFn = new Function('row', 'index', `
      const fn = ${code};
      return fn(row, index);
    `) as (row: Row, index: number) => any;
  } catch (e) {
    // If that fails, try wrapping it as a function body with return
    try {
      transformFn = new Function('row', 'index', `return ${code}`) as (row: Row, index: number) => any;
    } catch (e2) {
      // Last attempt: treat as function body
      try {
        transformFn = new Function('row', 'index', code) as (row: Row, index: number) => any;
      } catch (e3) {
        throw new Error(`Invalid transform code: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  const result: Row[] = [];

  for (let i = 0; i < rows.length; i++) {
    try {
      const transformed = transformFn(rows[i], i);

      // If the result is null or undefined, skip this row (filter it out)
      if (transformed !== null && transformed !== undefined) {
        result.push(transformed);
      }
    } catch (e) {
      throw new Error(`Error transforming row ${i}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  return result;
}
