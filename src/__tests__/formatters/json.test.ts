import { formatJSON } from '../../formatters/json';

describe('formatJSON', () => {
  it('should format array of objects', () => {
    const input = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ];
    const result = formatJSON(input);
    const parsed = JSON.parse(result);
    expect(parsed).toEqual(input);
  });

  it('should format with proper indentation', () => {
    const input = [{ a: 1 }];
    const result = formatJSON(input);
    expect(result).toContain('  '); // Check for indentation
    expect(result).toContain('[\n');
  });

  it('should handle empty array', () => {
    const input: any[] = [];
    const result = formatJSON(input);
    expect(result).toBe('[]');
  });

  it('should handle nested objects', () => {
    const input = [
      { a: { b: { c: 1 } } }
    ];
    const result = formatJSON(input);
    const parsed = JSON.parse(result);
    expect(parsed).toEqual(input);
  });

  it('should handle arrays within objects', () => {
    const input = [
      { name: 'Alice', tags: ['a', 'b', 'c'] }
    ];
    const result = formatJSON(input);
    const parsed = JSON.parse(result);
    expect(parsed).toEqual(input);
  });

  it('should handle mixed data types', () => {
    const input = [
      {
        string: 'hello',
        number: 42,
        boolean: true,
        null: null,
        array: [1, 2, 3],
        object: { nested: true }
      }
    ];
    const result = formatJSON(input);
    const parsed = JSON.parse(result);
    expect(parsed).toEqual(input);
  });

  it('should handle single object', () => {
    const input = [{ a: 1 }];
    const result = formatJSON(input);
    const parsed = JSON.parse(result);
    expect(parsed).toEqual(input);
  });
});
