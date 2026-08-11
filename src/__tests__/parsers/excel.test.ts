import { parseExcel } from '../../parsers/excel';
import * as XLSX from 'xlsx';

function buildExcelBuffer(sheets: Record<string, any[]>): Buffer {
  const workbook = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(sheets)) {
    const sheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, sheet, name);
  }
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
}

describe('parseExcel', () => {
  it('should parse a single sheet into rows', () => {
    const buffer = buildExcelBuffer({
      Sheet1: [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 }
      ]
    });

    const result = parseExcel(buffer);
    expect(result).toEqual([
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ]);
  });

  it('should only read the first sheet', () => {
    const buffer = buildExcelBuffer({
      First: [{ name: 'Alice' }],
      Second: [{ name: 'Bob' }]
    });

    const result = parseExcel(buffer);
    expect(result).toEqual([{ name: 'Alice' }]);
  });

  it('should preserve dates as Date objects', () => {
    const date = new Date('2024-01-01T00:00:00Z');
    const buffer = buildExcelBuffer({
      Sheet1: [{ name: 'Alice', createdAt: date }]
    });

    const result = parseExcel(buffer);
    expect(result[0].createdAt).toBeInstanceOf(Date);
    expect((result[0].createdAt as Date).getTime()).toBe(date.getTime());
  });

  it('should fill missing cells with null', () => {
    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([
      ['name', 'age'],
      ['Alice', 30],
      ['Bob', undefined]
    ]);
    XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    const result = parseExcel(buffer);
    expect(result).toEqual([
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: null }
    ]);
  });

  it('should return empty array for header-only sheet', () => {
    const buffer = buildExcelBuffer({ Sheet1: [] });
    const result = parseExcel(buffer);
    expect(result).toEqual([]);
  });

  it('should throw error for non-Buffer input', () => {
    expect(() => parseExcel('not a buffer' as any)).toThrow('Excel parser requires Buffer input');
  });

  it('should throw error for empty buffer', () => {
    expect(() => parseExcel(Buffer.alloc(0))).toThrow('Empty Excel input');
  });

  it('should throw error for invalid Excel data', () => {
    const invalidBuffer = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0xff, 0xff, 0xff, 0xff, 0x00, 0x01, 0x02, 0x03]);
    expect(() => parseExcel(invalidBuffer)).toThrow('Failed to parse Excel file');
  });
});
