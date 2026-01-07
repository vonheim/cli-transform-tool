import { parseJSON } from '../../parsers/json';

describe('parseJSON', () => {
  it('should parse JSON array', () => {
    const input = '[{"a":1},{"a":2}]';
    const result = parseJSON(Buffer.from(input));
    expect(result).toEqual([{"a":1},{"a":2}]);
  });

  it('should parse single JSON object and wrap in array', () => {
    const input = '{"a":1,"b":2}';
    const result = parseJSON(Buffer.from(input));
    expect(result).toEqual([{"a":1,"b":2}]);
  });

  it('should parse empty array', () => {
    const input = '[]';
    const result = parseJSON(Buffer.from(input));
    expect(result).toEqual([]);
  });

  it('should parse nested objects', () => {
    const input = '[{"a":{"b":1}},{"a":{"b":2}}]';
    const result = parseJSON(Buffer.from(input));
    expect(result).toEqual([{"a":{"b":1}},{"a":{"b":2}}]);
  });

  it('should throw error for invalid JSON', () => {
    const input = '{invalid json}';
    expect(() => parseJSON(Buffer.from(input))).toThrow();
  });

  it('should throw error for primitive values', () => {
    const input = '42';
    expect(() => parseJSON(Buffer.from(input))).toThrow('JSON input must be an object or array of objects');
  });

  it('should throw error for string values', () => {
    const input = '"hello"';
    expect(() => parseJSON(Buffer.from(input))).toThrow('JSON input must be an object or array of objects');
  });

  it('should throw error for null', () => {
    const input = 'null';
    expect(() => parseJSON(Buffer.from(input))).toThrow('JSON input must be an object or array of objects');
  });
});
