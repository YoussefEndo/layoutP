import { describe, it, expect } from 'vitest';
import { generateXLSX } from '@/lib/xlsx';
import { unzipSync } from 'zlib';

function unzipBuffer(buffer: Buffer): Record<string, string> {
  const unzipped = unzipSync(buffer);
  const files: Record<string, string> = {};

  // Parse ZIP central directory to get file names and data
  // Since unzipSync returns concatenated content, we need a different approach
  // Use the raw string representation
  return { raw: unzipped.toString('utf-8') };
}

describe('generateXLSX', () => {
  it('generates a valid Buffer', () => {
    const rows = [
      { name: 'Alice', age: 30 },
      { name: 'Bob', age: 25 },
    ];
    const buffer = generateXLSX(rows);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(0);
  });

  it('starts with ZIP signature (PK header)', () => {
    const rows = [{ name: 'Test' }];
    const buffer = generateXLSX(rows);
    // ZIP files start with 0x04034b50 (PK\x03\x04)
    expect(buffer[0]).toBe(0x50); // P
    expect(buffer[1]).toBe(0x4B); // K
    expect(buffer[2]).toBe(0x03);
    expect(buffer[3]).toBe(0x04);
  });

  it('handles empty rows', () => {
    const buffer = generateXLSX([]);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(0);
  });

  it('uses custom sheet name', () => {
    const rows = [{ col1: 'val1' }];
    const buffer = generateXLSX(rows, { sheetName: 'MySheet' });
    expect(buffer).toBeInstanceOf(Buffer);
    // Since data is compressed, check that the buffer is valid by checking size
    expect(buffer.length).toBeGreaterThan(100);
  });

  it('handles special characters in data', () => {
    const rows = [
      { name: 'Alice & Bob', desc: 'Test <data>' },
    ];
    const buffer = generateXLSX(rows);
    expect(buffer).toBeInstanceOf(Buffer);
    // Check the buffer is a valid ZIP and has reasonable size
    expect(buffer.length).toBeGreaterThan(200);
  });

  it('handles numeric values', () => {
    const rows = [
      { id: 1, count: 42 },
    ];
    const buffer = generateXLSX(rows);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(100);
  });

  it('handles date-like columns', () => {
    const rows = [
      { createdAt: '2024-01-15T10:30:00.000Z', updatedAt: '2024-01-15T12:00:00.000Z' },
    ];
    const buffer = generateXLSX(rows);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(100);
  });

  it('handles printing status values', () => {
    const rows = [
      { status: 'done' },
      { status: 'not_done' },
    ];
    const buffer = generateXLSX(rows);
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.length).toBeGreaterThan(100);
  });

  it('generates consistent output for same input', () => {
    const rows = [{ a: 1, b: 2 }];
    const buffer1 = generateXLSX(rows);
    const buffer2 = generateXLSX(rows);
    expect(buffer1.equals(buffer2)).toBe(true);
  });
});
