import { formatBSON } from '../../formatters/bson';
import { deserialize } from 'bson';

describe('formatBSON', () => {
  it('should format single row to BSON', () => {
    const rows = [{ name: 'Alice', age: 30 }];
    const result = formatBSON(rows);

    expect(Buffer.isBuffer(result)).toBe(true);

    // Deserialize and verify
    const deserialized = deserialize(result);
    expect(deserialized).toEqual(rows[0]);
  });

  it('should format multiple rows as concatenated BSON documents', () => {
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ];
    const result = formatBSON(rows);

    expect(Buffer.isBuffer(result)).toBe(true);

    // Parse first document
    const size1 = result.readInt32LE(0);
    const doc1 = deserialize(result.slice(0, size1));
    expect(doc1).toEqual(rows[0]);

    // Parse second document
    const doc2 = deserialize(result.slice(size1));
    expect(doc2).toEqual(rows[1]);
  });

  it('should handle empty array', () => {
    const rows: any[] = [];
    const result = formatBSON(rows);

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it('should handle nested objects', () => {
    const rows = [{
      user: {
        name: 'Alice',
        profile: {
          age: 30
        }
      }
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized).toEqual(rows[0]);
  });

  it('should handle arrays within objects', () => {
    const rows = [{
      name: 'Alice',
      tags: ['admin', 'user', 'moderator']
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized).toEqual(rows[0]);
  });

  it('should handle various data types', () => {
    const rows = [{
      string: 'hello',
      number: 42,
      boolean: true,
      null: null,
      date: new Date('2024-01-01'),
      array: [1, 2, 3],
      object: { nested: true }
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized.string).toBe('hello');
    expect(deserialized.number).toBe(42);
    expect(deserialized.boolean).toBe(true);
    expect(deserialized.null).toBe(null);
    expect(deserialized.date).toEqual(rows[0].date);
    expect(deserialized.array).toEqual([1, 2, 3]);
    expect(deserialized.object).toEqual({ nested: true });
  });

  it('should preserve Buffer data', () => {
    const rows = [{
      data: Buffer.from('hello world')
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result, { promoteBuffers: true });
    expect(Buffer.isBuffer(deserialized.data)).toBe(true);
    expect(deserialized.data.toString()).toBe('hello world');
  });

  it('should handle empty object', () => {
    const rows = [{}];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized).toEqual({});
  });

  it('should handle multiple rows with different schemas', () => {
    const rows = [
      { type: 'user', name: 'Alice' },
      { type: 'post', title: 'Hello', content: 'World' },
      { type: 'comment', text: 'Nice!' }
    ];
    const result = formatBSON(rows);

    expect(Buffer.isBuffer(result)).toBe(true);

    // Parse all documents
    let offset = 0;
    const parsed = [];
    while (offset < result.length) {
      const size = result.readInt32LE(offset);
      const doc = deserialize(result.slice(offset, offset + size));
      parsed.push(doc);
      offset += size;
    }

    expect(parsed).toHaveLength(3);
    expect(parsed[0]).toEqual(rows[0]);
    expect(parsed[1]).toEqual(rows[1]);
    expect(parsed[2]).toEqual(rows[2]);
  });

  it('should handle special characters in strings', () => {
    const rows = [{
      text: 'Hello 世界 🌍',
      emoji: '🎉🎊',
      special: 'Line\nBreak\tTab'
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized.text).toBe('Hello 世界 🌍');
    expect(deserialized.emoji).toBe('🎉🎊');
    expect(deserialized.special).toBe('Line\nBreak\tTab');
  });

  it('should handle large numbers', () => {
    const rows = [{
      small: 1,
      large: Number.MAX_SAFE_INTEGER,
      float: 3.14159,
      negative: -999
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized.small).toBe(1);
    expect(deserialized.large).toBe(Number.MAX_SAFE_INTEGER);
    expect(deserialized.float).toBeCloseTo(3.14159);
    expect(deserialized.negative).toBe(-999);
  });

  it('should handle deeply nested structures', () => {
    const rows = [{
      level1: {
        level2: {
          level3: {
            level4: {
              value: 'deep'
            }
          }
        }
      }
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized.level1.level2.level3.level4.value).toBe('deep');
  });

  it('should handle array of objects', () => {
    const rows = [{
      users: [
        { name: 'Alice', age: 30 },
        { name: 'Bob', age: 25 },
        { name: 'Charlie', age: 35 }
      ]
    }];
    const result = formatBSON(rows);

    const deserialized = deserialize(result);
    expect(deserialized.users).toHaveLength(3);
    expect(deserialized.users[0]).toEqual({ name: 'Alice', age: 30 });
    expect(deserialized.users[1]).toEqual({ name: 'Bob', age: 25 });
    expect(deserialized.users[2]).toEqual({ name: 'Charlie', age: 35 });
  });
});
