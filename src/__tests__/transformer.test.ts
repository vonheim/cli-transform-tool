import { transform } from '../transformer';

describe('transform', () => {
  describe('arrow function syntax', () => {
    it('should transform with arrow function', () => {
      const rows = [{ a: 1 }, { a: 2 }];
      const code = 'row => ({ ...row, b: row.a * 2 })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { a: 1, b: 2 },
        { a: 2, b: 4 }
      ]);
    });

    it('should transform with simple arrow function', () => {
      const rows = [{ x: 1 }, { x: 2 }];
      const code = 'row => ({ y: row.x + 10 })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { y: 11 },
        { y: 12 }
      ]);
    });
  });

  describe('function expression syntax', () => {
    it('should transform with function keyword', () => {
      const rows = [{ a: 1 }, { a: 2 }];
      const code = 'function(row) { return { ...row, b: row.a * 2 }; }';
      const result = transform(rows, code);
      expect(result).toEqual([
        { a: 1, b: 2 },
        { a: 2, b: 4 }
      ]);
    });
  });

  describe('filtering', () => {
    it('should filter out rows when returning null', () => {
      const rows = [{ age: 20 }, { age: 15 }, { age: 30 }];
      const code = 'row => row.age >= 18 ? row : null';
      const result = transform(rows, code);
      expect(result).toEqual([
        { age: 20 },
        { age: 30 }
      ]);
    });

    it('should filter out rows when returning undefined', () => {
      const rows = [{ a: 1 }, { a: 2 }, { a: 3 }];
      const code = 'row => row.a % 2 === 0 ? row : undefined';
      const result = transform(rows, code);
      expect(result).toEqual([
        { a: 2 }
      ]);
    });

    it('should return empty array when all rows filtered', () => {
      const rows = [{ a: 1 }, { a: 2 }];
      const code = 'row => null';
      const result = transform(rows, code);
      expect(result).toEqual([]);
    });
  });

  describe('index access', () => {
    it('should provide index to transform function', () => {
      const rows = [{ a: 1 }, { a: 2 }, { a: 3 }];
      const code = '(row, index) => ({ ...row, index })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { a: 1, index: 0 },
        { a: 2, index: 1 },
        { a: 3, index: 2 }
      ]);
    });

    it('should allow filtering by index', () => {
      const rows = [{ a: 1 }, { a: 2 }, { a: 3 }];
      const code = '(row, index) => index < 2 ? row : null';
      const result = transform(rows, code);
      expect(result).toEqual([
        { a: 1 },
        { a: 2 }
      ]);
    });
  });

  describe('complex transformations', () => {
    it('should handle nested object creation', () => {
      const rows = [{ name: 'Alice', age: 30 }];
      const code = 'row => ({ person: { name: row.name, age: row.age } })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { person: { name: 'Alice', age: 30 } }
      ]);
    });

    it('should handle array transformations', () => {
      const rows = [{ values: [1, 2, 3] }];
      const code = 'row => ({ doubled: row.values.map(v => v * 2) })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { doubled: [2, 4, 6] }
      ]);
    });

    it('should handle multiple operations', () => {
      const rows = [{ a: 1, b: 2 }];
      const code = 'row => ({ sum: row.a + row.b, product: row.a * row.b })';
      const result = transform(rows, code);
      expect(result).toEqual([
        { sum: 3, product: 2 }
      ]);
    });
  });

  describe('error handling', () => {
    it('should throw error for invalid code', () => {
      const rows = [{ a: 1 }];
      const code = 'this is not valid javascript';
      expect(() => transform(rows, code)).toThrow('Invalid transform code');
    });

    it('should throw error when transformation fails', () => {
      const rows = [{ a: 1 }];
      const code = 'row => row.b.c.d'; // Will throw because b is undefined
      expect(() => transform(rows, code)).toThrow('Error transforming row 0');
    });

    it('should indicate which row failed', () => {
      const rows = [{ a: 1 }, { a: 2 }, { b: 3 }];
      const code = 'row => ({ result: row.a.toFixed(2) })';
      expect(() => transform(rows, code)).toThrow('Error transforming row 2');
    });
  });

  describe('edge cases', () => {
    it('should handle empty array', () => {
      const rows: any[] = [];
      const code = 'row => row';
      const result = transform(rows, code);
      expect(result).toEqual([]);
    });

    it('should handle identity transformation', () => {
      const rows = [{ a: 1 }, { a: 2 }];
      const code = 'row => row';
      const result = transform(rows, code);
      expect(result).toEqual(rows);
    });

    it('should handle boolean return values', () => {
      const rows = [{ a: 1 }];
      const code = 'row => true';
      const result = transform(rows, code);
      expect(result).toEqual([true]);
    });

    it('should handle number return values', () => {
      const rows = [{ a: 1 }, { a: 2 }];
      const code = 'row => row.a * 2';
      const result = transform(rows, code);
      expect(result).toEqual([2, 4]);
    });
  });
});
