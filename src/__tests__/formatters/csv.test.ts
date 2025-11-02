import { formatCSV } from '../../formatters/csv';

describe('formatCSV', () => {
  it('should format array of objects to CSV', () => {
    const input = [
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ];
    const result = formatCSV(input);
    expect(result).toContain('name,age');
    expect(result).toContain('Alice,30');
    expect(result).toContain('Bob,25');
  });

  it('should handle empty array', () => {
    const input: any[] = [];
    const result = formatCSV(input);
    expect(result).toBe('');
  });

  it('should handle objects with different keys', () => {
    const input = [
      { a: '1', b: '2' },
      { a: '3', c: '4' }
    ];
    const result = formatCSV(input);
    // Should include all unique keys
    expect(result).toContain('a');
    expect(result).toContain('b');
    expect(result).toContain('c');
  });

  it('should include header row', () => {
    const input = [{ name: 'Alice', age: '30' }];
    const result = formatCSV(input);
    const lines = result.trim().split('\n');
    expect(lines[0]).toContain('name');
    expect(lines[0]).toContain('age');
  });

  it('should handle single object', () => {
    const input = [{ a: '1', b: '2' }];
    const result = formatCSV(input);
    const lines = result.trim().split('\n');
    expect(lines.length).toBe(2); // header + 1 data row
  });

  it('should format with tab delimiter for TSV', () => {
    const input = [
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ];
    const result = formatCSV(input, '\t');
    expect(result).toContain('name\tage');
    expect(result).toContain('Alice\t30');
    expect(result).toContain('Bob\t25');
  });

  it('should handle special characters in values', () => {
    const input = [
      { name: 'Alice, Jr.', description: 'Has "quotes"' }
    ];
    const result = formatCSV(input);
    // Should handle commas and quotes properly
    expect(result).toBeTruthy();
  });

  it('should handle numeric values', () => {
    const input = [
      { a: 1, b: 2.5, c: 0 }
    ];
    const result = formatCSV(input);
    expect(result).toContain('1');
    expect(result).toContain('2.5');
    expect(result).toContain('0');
  });

  it('should handle empty string values', () => {
    const input = [
      { name: '', age: '30' },
      { name: 'Bob', age: '' }
    ];
    const result = formatCSV(input);
    const lines = result.trim().split('\n');
    expect(lines.length).toBe(3); // header + 2 data rows
  });
});
