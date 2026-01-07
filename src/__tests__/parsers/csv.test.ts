import { parseCSV } from '../../parsers/csv';

describe('parseCSV', () => {
  it('should parse comma-separated CSV', () => {
    const input = 'name,age\nAlice,30\nBob,25';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should parse tab-separated CSV', () => {
    const input = 'name\tage\nAlice\t30\nBob\t25';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should parse CSV with multiple columns', () => {
    const input = 'a,b,c,d\n1,2,3,4\n5,6,7,8';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { a: '1', b: '2', c: '3', d: '4' },
      { a: '5', b: '6', c: '7', d: '8' }
    ]);
  });

  it('should handle empty values', () => {
    const input = 'name,age\nAlice,\n,25';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '' },
      { name: '', age: '25' }
    ]);
  });

  it('should trim whitespace', () => {
    const input = 'name,age\n  Alice  ,  30  \n  Bob  ,  25  ';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should skip empty lines', () => {
    const input = 'name,age\nAlice,30\n\nBob,25\n\n';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should handle single row', () => {
    const input = 'name,age\nAlice,30';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' }
    ]);
  });

  it('should handle semicolon delimiter', () => {
    const input = 'name;age\nAlice;30\nBob;25';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should return empty array for header only', () => {
    const input = 'name,age';
    const result = parseCSV(Buffer.from(input));
    expect(result).toEqual([]);
  });
});
