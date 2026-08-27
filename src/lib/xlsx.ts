// ──────────────────────────────────────────────────────────
// LayoutFlow — Pure-JS XLSX Generator
// Generates real .xlsx files using only Node.js built-ins
// Uses inline strings (no shared strings table) for simplicity
// ──────────────────────────────────────────────────────────

import { deflateRawSync } from 'zlib';

interface XLSXFile {
  name: string;
  data: Buffer;
}

interface LocalHeader {
  header: Buffer;
  data: Buffer;
  offset: number;
}

interface GenerateXLSXOptions {
  sheetName?: string;
}

// ── XML Templates ────────────────────────────────────────

function contentTypesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;
}

function relsRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;
}

function workbookXml(sheetName: string): string {
  const safeName = escapeXml(String(sheetName || 'Sheet1'));
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${safeName}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;
}

function workbookRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
}

function stylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1A1A1A"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color auto="1"/></left>
      <right style="thin"><color auto="1"/></right>
      <top style="thin"><color auto="1"/></top>
      <bottom style="thin"><color auto="1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="3">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment vertical="center"/>
    </xf>
  </cellXfs>
</styleSheet>`;
}

// ── Worksheet with inline strings ────────────────────────

function worksheetXml(rows: Record<string, unknown>[]): string {
  const cols = rows.length > 0 ? Object.keys(rows[0]) : [];
  const colWidths = cols.map((h) => Math.max(h.length * 1.5, 12));

  // Detect date columns (contain 'At' or 'Date' in the name)
  const dateColumns = cols.map(
    (h) => h.toLowerCase().includes('at') || h.toLowerCase().includes('date')
  );

  // Column definitions
  const colXml = cols
    .map(
      (h, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${colWidths[i]}" customWidth="1"/>`
    )
    .join('');

  // Build rows
  let rowXml = '';

  // Header row (style 1 = dark header)
  rowXml += `<row r="1">`;
  cols.forEach((h, ci) => {
    const label = formatLabel(h);
    rowXml += `<c r="${colRef(ci, 1)}" t="inlineStr" s="1"><is><t xml:space="preserve">${escapeXml(label)}</t></is></c>`;
  });
  rowXml += `</row>`;

  // Data rows (style 2 = normal)
  rows.forEach((row, ri) => {
    const rn = ri + 2;
    rowXml += `<row r="${rn}">`;
    cols.forEach((h, ci) => {
      let val = String(row[h] ?? '');
      const isDate = dateColumns[ci] && val.length > 0;

      if (isDate) {
        // Format ISO dates to readable
        val = val.replace('T', ' ').replace(/\.[0-9]+Z/, '');
      }
      if (val === 'done' || val === 'not_done') {
        val = val === 'done' ? 'Done' : 'Not Done';
      }

      // Check if the value is numeric (but not empty and not a date)
      const isNumeric = val !== '' && !isNaN(Number(val)) && !dateColumns[ci];

      if (isNumeric) {
        // Numeric cell
        rowXml += `<c r="${colRef(ci, rn)}" s="2"><v>${val}</v></c>`;
      } else {
        // String cell using inline string (no shared strings needed)
        rowXml += `<c r="${colRef(ci, rn)}" t="inlineStr" s="2"><is><t xml:space="preserve">${escapeXml(val)}</t></is></c>`;
      }
    });
    rowXml += `</row>`;
  });

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>${colXml}</cols>
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

// ── Helpers ──────────────────────────────────────────────

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .replace(/Id$/, ' ID')
    .trim();
}

function colRef(col: number, row: number): string {
  let colStr = '';
  let c = col;
  while (c >= 0) {
    colStr = String.fromCharCode(65 + (c % 26)) + colStr;
    c = Math.floor(c / 26) - 1;
  }
  return `${colStr}${row}`;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ── ZIP utilities ────────────────────────────────────────

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipFile(files: XLSXFile[]): Buffer {
  const localHeaders: LocalHeader[] = [];
  const centralEntries: Buffer[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = Buffer.from(file.name, 'utf-8');
    const compressed = deflateRawSync(file.data, { level: 6 });
    const crc = crc32(file.data);
    const compSize = compressed.length;
    const uncompSize = file.data.length;

    // Local file header
    const local = Buffer.alloc(30 + nameBytes.length);
    local.writeUInt32LE(0x04034b50, 0); // signature
    local.writeUInt16LE(20, 4);         // version needed
    local.writeUInt16LE(0, 6);          // flags
    local.writeUInt16LE(8, 8);          // compression: deflate
    local.writeUInt16LE(0, 10);         // mod time
    local.writeUInt16LE(0, 12);         // mod date
    local.writeUInt32LE(crc, 14);       // crc-32
    local.writeUInt32LE(compSize, 18);  // compressed size
    local.writeUInt32LE(uncompSize, 22); // uncompressed size
    local.writeUInt16LE(nameBytes.length, 26); // filename length
    local.writeUInt16LE(0, 28);         // extra field length
    nameBytes.copy(local, 30);

    localHeaders.push({ header: local, data: compressed, offset });

    // Central directory entry
    const central = Buffer.alloc(46 + nameBytes.length);
    central.writeUInt32LE(0x02014b50, 0);  // signature
    central.writeUInt16LE(20, 4);          // version made by
    central.writeUInt16LE(20, 6);          // version needed
    central.writeUInt16LE(0, 8);           // flags
    central.writeUInt16LE(8, 10);          // compression: deflate
    central.writeUInt16LE(0, 12);          // mod time
    central.writeUInt16LE(0, 14);          // mod date
    central.writeUInt32LE(crc, 16);        // crc-32
    central.writeUInt32LE(compSize, 20);   // compressed size
    central.writeUInt32LE(uncompSize, 24); // uncompressed size
    central.writeUInt16LE(nameBytes.length, 28); // filename length
    central.writeUInt16LE(0, 30);          // extra field length
    central.writeUInt16LE(0, 32);          // file comment length
    central.writeUInt16LE(0, 34);          // disk number start
    central.writeUInt16LE(0, 36);          // internal attributes
    central.writeUInt32LE(0, 38);          // external attributes
    central.writeUInt32LE(offset, 42);     // relative offset
    nameBytes.copy(central, 46);

    centralEntries.push(central);
    offset += local.length + compressed.length;
  }

  // End of central directory record
  const centralStart = offset;
  const centralSize = centralEntries.reduce((s, e) => s + e.length, 0);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);  // signature
  eocd.writeUInt16LE(0, 4);           // disk number
  eocd.writeUInt16LE(0, 6);           // disk with CD
  eocd.writeUInt16LE(files.length, 8);  // entries on disk
  eocd.writeUInt16LE(files.length, 10); // total entries
  eocd.writeUInt32LE(centralSize, 12);  // CD size
  eocd.writeUInt32LE(centralStart, 16); // CD offset
  eocd.writeUInt16LE(0, 20);           // comment length

  // Build final ZIP buffer
  const totalSize =
    localHeaders.reduce((s, l) => s + l.header.length + l.data.length, 0) +
    centralSize +
    eocd.length;

  const zip = Buffer.alloc(totalSize);
  let pos = 0;

  for (const lh of localHeaders) {
    lh.header.copy(zip, pos);
    pos += lh.header.length;
    lh.data.copy(zip, pos);
    pos += lh.data.length;
  }

  for (const ce of centralEntries) {
    ce.copy(zip, pos);
    pos += ce.length;
  }

  eocd.copy(zip, pos);
  return zip;
}

// ── Main export ──────────────────────────────────────────

/**
 * Generate a real .xlsx file as a Buffer.
 * Uses inline strings (no shared strings table) for maximum compatibility.
 *
 * @param rows - Array of flat objects (all same keys)
 * @param options
 * @param options.sheetName - Worksheet tab name
 * @returns The complete .xlsx file as a Buffer
 */
export function generateXLSX(
  rows: Record<string, unknown>[],
  { sheetName = 'Layouts' }: GenerateXLSXOptions = {}
): Buffer {
  // Build all XML parts — using inline strings so no sharedStrings.xml needed
  const files: XLSXFile[] = [
    { name: '[Content_Types].xml', data: Buffer.from(contentTypesXml(), 'utf-8') },
    { name: '_rels/.rels', data: Buffer.from(relsRelsXml(), 'utf-8') },
    { name: 'xl/workbook.xml', data: Buffer.from(workbookXml(sheetName), 'utf-8') },
    { name: 'xl/_rels/workbook.xml.rels', data: Buffer.from(workbookRelsXml(), 'utf-8') },
    { name: 'xl/styles.xml', data: Buffer.from(stylesXml(), 'utf-8') },
    { name: 'xl/worksheets/sheet1.xml', data: Buffer.from(worksheetXml(rows), 'utf-8') },
  ];

  return createZipFile(files);
}
