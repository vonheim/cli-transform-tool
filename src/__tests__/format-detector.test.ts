import { detectFormat, detectBinaryFormat } from '../format-detector';
import * as XLSX from 'xlsx';

describe('detectFormat', () => {
  describe('JSON detection', () => {
    it('should detect JSON array', () => {
      const input = '[{"a":1},{"a":2}]';
      expect(detectFormat(input)).toBe('json');
    });

    it('should detect JSON object', () => {
      const input = '{"a":1,"b":2}';
      expect(detectFormat(input)).toBe('json');
    });

    it('should detect JSON with whitespace', () => {
      const input = '  [{"a":1}]  ';
      expect(detectFormat(input)).toBe('json');
    });
  });

  describe('JSON Lines detection', () => {
    it('should detect JSON Lines', () => {
      const input = '{"a":1}\n{"a":2}\n{"a":3}';
      expect(detectFormat(input)).toBe('jsonlines');
    });

    it('should detect single line JSON object as JSON (ambiguous case)', () => {
      const input = '{"a":1}';
      // A single JSON object is ambiguous - could be JSON or JSON Lines
      // We detect it as JSON, which is reasonable
      expect(detectFormat(input)).toBe('json');
    });

    it('should handle JSON Lines with empty lines', () => {
      const input = '{"a":1}\n\n{"a":2}';
      expect(detectFormat(input)).toBe('jsonlines');
    });
  });

  describe('CSV detection', () => {
    it('should detect comma-separated CSV', () => {
      const input = 'name,age\nAlice,30\nBob,25';
      expect(detectFormat(input)).toBe('csv');
    });

    it('should detect tab-separated CSV', () => {
      const input = 'name\tage\nAlice\t30\nBob\t25';
      expect(detectFormat(input)).toBe('csv');
    });

    it('should detect CSV with multiple columns', () => {
      const input = 'a,b,c,d\n1,2,3,4\n5,6,7,8';
      expect(detectFormat(input)).toBe('csv');
    });
  });

  describe('MySQL detection', () => {
    it('should detect MySQL table format', () => {
      const input = `+------+-----+
| name | age |
+------+-----+
| Alice| 30  |
| Bob  | 25  |
+------+-----+`;
      expect(detectFormat(input)).toBe('mysql');
    });

    it('should detect MySQL with simple border', () => {
      const input = `+---+---+
| a | b |
+---+---+`;
      expect(detectFormat(input)).toBe('mysql');
    });
  });

  describe('Error handling', () => {
    it('should throw error for empty input', () => {
      expect(() => detectFormat('')).toThrow('Empty input');
    });

    it('should throw error for whitespace-only input', () => {
      expect(() => detectFormat('   \n  \n  ')).toThrow('Empty input');
    });

    it('should throw error for unrecognizable format', () => {
      expect(() => detectFormat('random text that is not any format')).toThrow('Unable to detect input format');
    });
  });
});

describe('detectBinaryFormat', () => {
  it('should detect an Excel workbook', () => {
    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet([{ a: 1 }]);
    XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    expect(detectBinaryFormat(buffer)).toBe('excel');
  });

  it('should return null for plain text', () => {
    expect(detectBinaryFormat(Buffer.from('[{"a":1}]'))).toBeNull();
  });

  it('should return null for a buffer too short to have a signature', () => {
    expect(detectBinaryFormat(Buffer.from([0x50, 0x4b]))).toBeNull();
  });

  it('should return null for a ZIP-like signature that is not a valid workbook', () => {
    const buffer = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0xff, 0xff, 0xff, 0xff]);
    expect(detectBinaryFormat(buffer)).toBeNull();
  });

  it('should return null for an empty buffer', () => {
    expect(detectBinaryFormat(Buffer.alloc(0))).toBeNull();
  });
});
