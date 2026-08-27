import { describe, it, expect } from 'vitest';
import { parseCSV, toCSV, parseLayoutImport } from '@/lib/excel';

describe('parseCSV', () => {
  it('parses a simple CSV', () => {
    const csv = 'name,age\nAlice,30\nBob,25';
    const result = parseCSV(csv);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]).toEqual({ name: 'Alice', age: '30' });
    expect(result.rows[1]).toEqual({ name: 'Bob', age: '25' });
    expect(result.errors).toHaveLength(0);
  });

  it('returns error for CSV with no data rows', () => {
    const csv = 'name,age';
    const result = parseCSV(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('returns error for empty string', () => {
    const result = parseCSV('');
    expect(result.rows).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('handles quoted fields', () => {
    const csv = 'name,description\nTest,"Hello, World"';
    const result = parseCSV(csv);
    expect(result.rows[0]).toEqual({ name: 'Test', description: 'Hello, World' });
  });

  it('handles rows with wrong column count', () => {
    const csv = 'name,age\nAlice';
    const result = parseCSV(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('trims values by default', () => {
    const csv = 'name,age\n  Alice  ,  30  ';
    const result = parseCSV(csv);
    expect(result.rows[0]).toEqual({ name: 'Alice', age: '30' });
  });

  it('uses custom delimiter', () => {
    const csv = 'name;age\nAlice;30';
    const result = parseCSV(csv, { delimiter: ';' });
    expect(result.rows[0]).toEqual({ name: 'Alice', age: '30' });
  });
});

describe('toCSV', () => {
  it('converts objects to CSV', () => {
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ];
    const csv = toCSV(rows);
    expect(csv).toContain('name,age');
    expect(csv).toContain('Alice,30');
    expect(csv).toContain('Bob,25');
  });

  it('returns empty string for empty array', () => {
    expect(toCSV([])).toBe('');
  });

  it('escapes fields with commas', () => {
    const rows = [{ name: 'Alice, Bob', age: 30 }];
    const csv = toCSV(rows);
    expect(csv).toContain('"Alice, Bob"');
  });

  it('escapes fields with quotes', () => {
    const rows = [{ name: 'Alice "The Great"', age: 30 }];
    const csv = toCSV(rows);
    expect(csv).toContain('"Alice ""The Great"""');
  });
});

describe('parseLayoutImport', () => {
  it('parses valid layout rows', () => {
    const rows = [
      { productCode: 'A4-BLUE', size: '210x297mm', location: 'Shelf-A' },
    ];
    const result = parseLayoutImport(rows);
    expect(result.layouts).toHaveLength(1);
    expect(result.layouts[0].productCode).toBe('A4-BLUE');
    expect(result.layouts[0].size).toBe('210x297mm');
    expect(result.layouts[0].location).toBe('Shelf-A');
    expect(result.layouts[0].printingStatus).toBe('not_done');
    expect(result.layouts[0].isActive).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects rows missing productCode', () => {
    const rows = [{ size: '210x297mm', location: 'Shelf-A' }];
    const result = parseLayoutImport(rows);
    expect(result.layouts).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects rows missing size', () => {
    const rows = [{ productCode: 'A4-BLUE', location: 'Shelf-A' }];
    const result = parseLayoutImport(rows);
    expect(result.layouts).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('handles printingStatus correctly', () => {
    const rows = [
      { productCode: 'A', size: '1', printingStatus: 'done' },
      { productCode: 'B', size: '2', printingStatus: 'not_done' },
    ];
    const result = parseLayoutImport(rows);
    expect(result.layouts[0].printingStatus).toBe('done');
    expect(result.layouts[1].printingStatus).toBe('not_done');
  });

  it('defaults invalid printingStatus to not_done', () => {
    const rows = [{ productCode: 'A', size: '1', printingStatus: 'invalid' }];
    const result = parseLayoutImport(rows);
    expect(result.layouts[0].printingStatus).toBe('not_done');
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('handles isActive correctly', () => {
    const rows = [
      { productCode: 'A', size: '1', isActive: 'true' },
      { productCode: 'B', size: '2', isActive: 'false' },
      { productCode: 'C', size: '3', isActive: 'yes' },
      { productCode: 'D', size: '4', isActive: 'no' },
    ];
    const result = parseLayoutImport(rows);
    expect(result.layouts[0].isActive).toBe(true);
    expect(result.layouts[1].isActive).toBe(false);
    expect(result.layouts[2].isActive).toBe(true);
    expect(result.layouts[3].isActive).toBe(false);
  });

  it('defaults isActive to true', () => {
    const rows = [{ productCode: 'A', size: '1' }];
    const result = parseLayoutImport(rows);
    expect(result.layouts[0].isActive).toBe(true);
  });
});
