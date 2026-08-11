import { formatExcel } from '../../formatters/excel';
import * as XLSX from 'xlsx';

function readSheet(buffer: Buffer): any[] {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json(sheet, { defval: null });
}

describe('formatExcel', () => {
  it('should format rows into a single sheet named Sheet1', () => {
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ];
    const result = formatExcel(rows);

    expect(Buffer.isBuffer(result)).toBe(true);

    const workbook = XLSX.read(result, { type: 'buffer' });
    expect(workbook.SheetNames).toEqual(['Sheet1']);
    expect(readSheet(result)).toEqual(rows);
  });

  it('should preserve Date objects', () => {
    const date = new Date('2024-01-01T00:00:00Z');
    const rows = [{ name: 'Alice', createdAt: date }];
    const result = formatExcel(rows);

    const parsed = readSheet(result);
    expect(parsed[0].createdAt).toBeInstanceOf(Date);
    expect((parsed[0].createdAt as Date).getTime()).toBe(date.getTime());
  });

  it('should handle multiple rows with different schemas', () => {
    const rows = [
      { type: 'user', name: 'Alice' },
      { type: 'post', title: 'Hello' }
    ];
    const result = formatExcel(rows);

    const parsed = readSheet(result);
    expect(parsed).toEqual([
      { type: 'user', name: 'Alice', title: null },
      { type: 'post', name: null, title: 'Hello' }
    ]);
  });

  it('should handle empty array', () => {
    const result = formatExcel([]);

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(readSheet(result)).toEqual([]);
  });

  it('should handle various data types', () => {
    const rows = [{
      string: 'hello',
      number: 42,
      boolean: true,
      float: 3.14
    }];
    const result = formatExcel(rows);

    const parsed = readSheet(result);
    expect(parsed[0].string).toBe('hello');
    expect(parsed[0].number).toBe(42);
    expect(parsed[0].boolean).toBe(true);
    expect(parsed[0].float).toBeCloseTo(3.14);
  });
});
