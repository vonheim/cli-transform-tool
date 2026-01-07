import { parseBSON } from '../../parsers/bson';
import { serialize, ObjectId, Binary, Long, Decimal128 } from 'bson';

describe('parseBSON', () => {
  it('should parse single BSON document', () => {
    const doc = { name: 'Alice', age: 30 };
    const bsonBuffer = Buffer.from(Buffer.from(serialize(doc)));
    const result = parseBSON(bsonBuffer);
    expect(result).toEqual([doc]);
  });

  it('should parse multiple concatenated BSON documents', () => {
    const doc1 = { name: 'Alice', age: 30 };
    const doc2 = { name: 'Bob', age: 25 };
    const buffer1 = Buffer.from(serialize(doc1));
    const buffer2 = Buffer.from(serialize(doc2));
    const combined = Buffer.concat([buffer1, buffer2]);

    const result = parseBSON(combined);
    expect(result).toEqual([doc1, doc2]);
  });

  it('should convert ObjectId to hex string', () => {
    const objectId = new ObjectId();
    const doc = { _id: objectId, name: 'Test' };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(result[0]._id).toBe(objectId.toHexString());
    expect(typeof result[0]._id).toBe('string');
  });

  it('should convert Binary to Buffer', () => {
    const binary = new Binary(Buffer.from('hello'));
    const doc = { data: binary };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(Buffer.isBuffer(result[0].data)).toBe(true);
    expect(result[0].data.toString()).toBe('hello');
  });

  it('should preserve Date objects', () => {
    const date = new Date('2024-01-01T00:00:00Z');
    const doc = { timestamp: date };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(result[0].timestamp).toBeInstanceOf(Date);
    expect(result[0].timestamp.getTime()).toBe(date.getTime());
  });

  it('should convert Long to number', () => {
    const long = Long.fromNumber(123456789);
    const doc = { count: long };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(typeof result[0].count).toBe('number');
    expect(result[0].count).toBe(123456789);
  });

  it('should convert large Long to string', () => {
    const long = Long.fromString('9223372036854775807');
    const doc = { bigNumber: long };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(typeof result[0].bigNumber).toBe('string');
  });

  it('should convert Decimal128 to number', () => {
    const decimal = Decimal128.fromString('123.456');
    const doc = { price: decimal };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(typeof result[0].price).toBe('number');
    expect(result[0].price).toBeCloseTo(123.456);
  });

  it('should handle nested objects with BSON types', () => {
    const doc = {
      user: {
        _id: new ObjectId(),
        profile: {
          avatar: new Binary(Buffer.from('image')),
          createdAt: new Date()
        }
      }
    };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(typeof result[0].user._id).toBe('string');
    expect(Buffer.isBuffer(result[0].user.profile.avatar)).toBe(true);
    expect(result[0].user.profile.createdAt).toBeInstanceOf(Date);
  });

  it('should handle arrays with BSON types', () => {
    const doc = {
      items: [
        { _id: new ObjectId() },
        { _id: new ObjectId() }
      ]
    };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(typeof result[0].items[0]._id).toBe('string');
    expect(typeof result[0].items[1]._id).toBe('string');
  });

  it('should throw error for empty buffer', () => {
    const emptyBuffer = Buffer.alloc(0);
    expect(() => parseBSON(emptyBuffer)).toThrow('Empty BSON input');
  });

  it('should throw error for non-Buffer input', () => {
    expect(() => parseBSON('not a buffer' as any)).toThrow('BSON parser requires Buffer input');
  });

  it('should throw error for incomplete BSON document', () => {
    const doc = { name: 'Alice' };
    const bsonBuffer = Buffer.from(serialize(doc));
    const incomplete = bsonBuffer.slice(0, bsonBuffer.length - 5);

    expect(() => parseBSON(incomplete)).toThrow('Incomplete BSON document');
  });

  it('should throw error for invalid BSON data', () => {
    const invalidBuffer = Buffer.from([0x05, 0x00, 0x00, 0x00, 0xFF]);
    expect(() => parseBSON(invalidBuffer)).toThrow();
  });

  it('should handle empty object', () => {
    const doc = {};
    const bsonBuffer = Buffer.from(serialize(doc));
    const result = parseBSON(bsonBuffer);
    expect(result).toEqual([{}]);
  });

  it('should handle complex nested structure', () => {
    const doc = {
      user: 'Alice',
      scores: [10, 20, 30],
      metadata: {
        created: new Date('2024-01-01'),
        tags: ['admin', 'user']
      }
    };
    const bsonBuffer = Buffer.from(serialize(doc));

    const result = parseBSON(bsonBuffer);
    expect(result[0].user).toBe('Alice');
    expect(result[0].scores).toEqual([10, 20, 30]);
    expect(result[0].metadata.created).toBeInstanceOf(Date);
    expect(result[0].metadata.tags).toEqual(['admin', 'user']);
  });

  it('should parse multiple documents with different schemas', () => {
    const doc1 = { type: 'user', name: 'Alice' };
    const doc2 = { type: 'post', title: 'Hello', content: 'World' };
    const doc3 = { type: 'comment', text: 'Nice!' };
    const buffer1 = serialize(doc1);
    const buffer2 = serialize(doc2);
    const buffer3 = serialize(doc3);
    const combined = Buffer.concat([buffer1, buffer2, buffer3]);

    const result = parseBSON(combined);
    expect(result).toHaveLength(3);
    expect(result[0]).toEqual(doc1);
    expect(result[1]).toEqual(doc2);
    expect(result[2]).toEqual(doc3);
  });
});
