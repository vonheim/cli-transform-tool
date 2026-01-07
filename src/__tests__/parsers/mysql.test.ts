import { parseMySQLTable } from '../../parsers/mysql';

describe('parseMySQLTable', () => {
  it('should parse MySQL table format', () => {
    const input = `+-------+-----+
| name  | age |
+-------+-----+
| Alice | 30  |
| Bob   | 25  |
+-------+-----+`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should handle table with multiple columns', () => {
    const input = `+---+---+---+---+
| a | b | c | d |
+---+---+---+---+
| 1 | 2 | 3 | 4 |
| 5 | 6 | 7 | 8 |
+---+---+---+---+`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { a: '1', b: '2', c: '3', d: '4' },
      { a: '5', b: '6', c: '7', d: '8' }
    ]);
  });

  it('should handle single row', () => {
    const input = `+------+-----+
| name | age |
+------+-----+
| Alice| 30  |
+------+-----+`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' }
    ]);
  });

  it('should handle empty values', () => {
    const input = `+------+-----+
| name | age |
+------+-----+
| Alice|     |
|      | 25  |
+------+-----+`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '' },
      { name: '', age: '25' }
    ]);
  });

  it('should handle table without bottom border', () => {
    const input = `+------+-----+
| name | age |
+------+-----+
| Alice| 30  |
| Bob  | 25  |`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });

  it('should throw error for no headers', () => {
    const input = `+------+-----+`;
    expect(() => parseMySQLTable(Buffer.from(input))).toThrow('No data found in MySQL table output');
  });

  it('should throw error for empty input', () => {
    const input = '';
    expect(() => parseMySQLTable(Buffer.from(input))).toThrow();
  });

  it('should handle table with various whitespace', () => {
    const input = `+------+-----+
| name | age |
+------+-----+
| Alice  | 30|
|Bob |25  |
+------+-----+`;
    const result = parseMySQLTable(Buffer.from(input));
    expect(result).toEqual([
      { name: 'Alice', age: '30' },
      { name: 'Bob', age: '25' }
    ]);
  });
});
