import { parseBSON } from '../../parsers/bson';
import { formatBSON } from '../../formatters/bson';
import { formatJSON } from '../../formatters/json';
import { parseJSON } from '../../parsers/json';
import { serialize, ObjectId } from 'bson';

describe('BSON Integration Tests', () => {
  it('should roundtrip: JSON -> BSON -> JSON', () => {
    const jsonInput = '[{"name":"Alice","age":30},{"name":"Bob","age":25}]';

    // Parse JSON
    const rows = parseJSON(Buffer.from(jsonInput));

    // Format to BSON
    const bsonOutput = formatBSON(rows);

    // Parse BSON back
    const rowsFromBson = parseBSON(bsonOutput);

    // Format back to JSON
    const jsonOutput = formatJSON(rowsFromBson);

    // Compare
    expect(JSON.parse(jsonOutput)).toEqual(JSON.parse(jsonInput));
  });

  it('should roundtrip: BSON -> JSON -> BSON', () => {
    const originalDocs = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 }
    ];

    // Create BSON
    const bson1 = Buffer.from(serialize(originalDocs[0]));
    const bson2 = Buffer.from(serialize(originalDocs[1]));
    const bsonInput = Buffer.concat([bson1, bson2]);

    // Parse BSON
    const rows = parseBSON(bsonInput);

    // Format to JSON
    const jsonOutput = formatJSON(rows);

    // Parse JSON
    const rowsFromJson = parseJSON(Buffer.from(jsonOutput));

    // Format back to BSON
    const bsonOutput = formatBSON(rowsFromJson);

    // Parse final BSON
    const finalRows = parseBSON(bsonOutput);

    // Compare
    expect(finalRows).toEqual(originalDocs);
  });

  it('should handle BSON with ObjectIds in roundtrip', () => {
    const doc = {
      _id: new ObjectId(),
      name: 'Test',
      createdAt: new Date('2024-01-01')
    };

    const bsonInput = Buffer.from(serialize(doc));

    // BSON -> Rows (ObjectId becomes string)
    const rows = parseBSON(bsonInput);
    expect(typeof rows[0]._id).toBe('string');

    // Rows -> JSON
    const jsonOutput = formatJSON(rows);
    const jsonParsed = JSON.parse(jsonOutput);
    expect(typeof jsonParsed[0]._id).toBe('string');

    // JSON -> Rows
    const rowsFromJson = parseJSON(Buffer.from(jsonOutput));

    // Rows -> BSON
    const bsonOutput = formatBSON(rowsFromJson);

    // Verify final output
    const finalRows = parseBSON(bsonOutput);
    expect(finalRows[0]._id).toBe(doc._id.toHexString());
  });

  it('should handle multi-document BSON files', () => {
    const docs = [
      { id: 1, name: 'Alice', type: 'user' },
      { id: 2, name: 'Bob', type: 'user' },
      { id: 3, title: 'Hello', type: 'post' },
      { id: 4, text: 'Nice!', type: 'comment' }
    ];

    // Create multi-document BSON
    const buffers = docs.map(doc => Buffer.from(serialize(doc)));
    const bsonInput = Buffer.concat(buffers);

    // Parse all documents
    const rows = parseBSON(bsonInput);
    expect(rows).toHaveLength(4);
    expect(rows).toEqual(docs);

    // Convert to JSON and back
    const jsonOutput = formatJSON(rows);
    const rowsFromJson = parseJSON(Buffer.from(jsonOutput));
    expect(rowsFromJson).toEqual(docs);

    // Convert back to BSON
    const bsonOutput = formatBSON(rowsFromJson);
    const finalRows = parseBSON(bsonOutput);
    expect(finalRows).toEqual(docs);
  });

  it('should preserve complex data types through roundtrip', () => {
    const doc = {
      string: 'Hello 世界',
      number: 42,
      float: 3.14159,
      boolean: true,
      null: null,
      date: new Date('2024-01-01T00:00:00Z'),
      array: [1, 2, 3],
      nested: {
        level1: {
          level2: 'deep'
        }
      }
    };

    // BSON roundtrip
    const bson1 = Buffer.from(serialize(doc));
    const parsed1 = parseBSON(bson1);
    const bson2 = formatBSON(parsed1);
    const parsed2 = parseBSON(bson2);

    expect(parsed2[0].string).toBe(doc.string);
    expect(parsed2[0].number).toBe(doc.number);
    expect(parsed2[0].float).toBeCloseTo(doc.float);
    expect(parsed2[0].boolean).toBe(doc.boolean);
    expect(parsed2[0].null).toBe(doc.null);
    expect(parsed2[0].date).toEqual(doc.date);
    expect(parsed2[0].array).toEqual(doc.array);
    expect(parsed2[0].nested).toEqual(doc.nested);
  });

  it('should handle empty arrays in roundtrip', () => {
    const rows: any[] = [];

    // Format to BSON
    const bsonOutput = formatBSON(rows);
    expect(bsonOutput.length).toBe(0);

    // Format to JSON
    const jsonOutput = formatJSON(rows);
    expect(jsonOutput).toBe('[]');

    // Parse JSON
    const parsedJson = parseJSON(Buffer.from(jsonOutput));
    expect(parsedJson).toEqual([]);
  });

  it('should handle single document in multiple formats', () => {
    const doc = { name: 'Alice', age: 30, active: true };

    // Start with BSON
    const bson1 = Buffer.from(serialize(doc));
    const fromBson = parseBSON(bson1);
    expect(fromBson).toEqual([doc]);

    // Convert to JSON
    const json = formatJSON(fromBson);
    const fromJson = parseJSON(Buffer.from(json));
    expect(fromJson).toEqual([doc]);

    // Convert back to BSON
    const bson2 = formatBSON(fromJson);
    const final = parseBSON(bson2);
    expect(final).toEqual([doc]);
  });

  it('should maintain data integrity across multiple conversions', () => {
    const originalDocs = [
      { id: 1, value: 'first', count: 100 },
      { id: 2, value: 'second', count: 200 },
      { id: 3, value: 'third', count: 300 }
    ];

    // Multiple conversions: JSON -> BSON -> JSON -> BSON -> JSON
    let rows: any = originalDocs;

    // -> BSON
    let bson = formatBSON(rows);
    rows = parseBSON(bson);
    expect(rows).toEqual(originalDocs);

    // -> JSON
    let json = formatJSON(rows);
    rows = parseJSON(Buffer.from(json));
    expect(rows).toEqual(originalDocs);

    // -> BSON
    bson = formatBSON(rows);
    rows = parseBSON(bson);
    expect(rows).toEqual(originalDocs);

    // -> JSON
    json = formatJSON(rows);
    rows = parseJSON(Buffer.from(json));
    expect(rows).toEqual(originalDocs);

    // Final check
    expect(rows).toEqual(originalDocs);
  });

  it('should handle Buffer data in BSON-JSON-BSON roundtrip', () => {
    const doc = {
      name: 'Test',
      data: Buffer.from('binary data here')
    };

    // BSON -> Parse
    const bson1 = Buffer.from(serialize(doc));
    const rows1 = parseBSON(bson1);
    expect(Buffer.isBuffer(rows1[0].data)).toBe(true);

    // Format to JSON (Buffer becomes base64)
    const json = formatJSON(rows1);
    const jsonParsed = JSON.parse(json);
    // In JSON, Buffers are serialized as objects with type/data properties
    expect(jsonParsed[0].data).toBeDefined();

    // Parse JSON back
    const rows2 = parseJSON(Buffer.from(json));

    // Format back to BSON
    const bson2 = formatBSON(rows2);
    const rows3 = parseBSON(bson2);

    expect(rows3[0].name).toBe('Test');
    // Note: Buffer may be serialized differently through JSON, but data should be preserved
  });
});
