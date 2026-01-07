import { parseJSONLines } from '../../parsers/jsonlines';

describe('parseJSONLines', () => {
  it('should parse valid JSON Lines', () => {
    const input = '{"a":1}\n{"a":2}\n{"a":3}';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([{"a":1},{"a":2},{"a":3}]);
  });

  it('should parse single line', () => {
    const input = '{"a":1}';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([{"a":1}]);
  });

  it('should skip empty lines', () => {
    const input = '{"a":1}\n\n{"a":2}\n\n\n{"a":3}';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([{"a":1},{"a":2},{"a":3}]);
  });

  it('should handle lines with whitespace', () => {
    const input = '  {"a":1}  \n  {"a":2}  ';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([{"a":1},{"a":2}]);
  });

  it('should parse different object shapes', () => {
    const input = '{"a":1}\n{"b":2}\n{"c":3}';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([{"a":1},{"b":2},{"c":3}]);
  });

  it('should throw error for invalid JSON line', () => {
    const input = '{"a":1}\n{invalid}\n{"a":3}';
    expect(() => parseJSONLines(Buffer.from(input))).toThrow('Invalid JSON on line');
  });

  it('should throw error for mixed valid/invalid content', () => {
    const input = '{"a":1}\nplain text\n{"a":3}';
    expect(() => parseJSONLines(Buffer.from(input))).toThrow('Invalid JSON on line');
  });

  it('should handle arrays on each line', () => {
    const input = '[1,2]\n[3,4]\n[5,6]';
    const result = parseJSONLines(Buffer.from(input));
    expect(result).toEqual([[1,2],[3,4],[5,6]]);
  });
});
