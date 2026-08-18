// ──────────────────────────────────────────────────────────
// LayoutFlow — Excel import/export utilities
// ──────────────────────────────────────────────────────────

// Note: For a production app, consider using a library like
// `xlsx` (SheetJS) for full Excel parsing. This module provides
// a lightweight parser for CSV and basic TSV formats as a start,
// plus helpers for generating simple CSV exports.

/**
 * Parse a CSV string into an array of row objects.
 * Expects the first row to be headers.
 */
export function parseCSV(csvText, { delimiter = ",", trim = true } = {}) {
  const lines = csvText.split(/\r?\n/).filter((line) => line.trim().length > 0);

  if (lines.length < 2) {
    return { rows: [], errors: ["CSV must have a header row and at least one data row"] };
  }

  const headers = parseLine(lines[0], delimiter, trim);
  const rows = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseLine(lines[i], delimiter, trim);

    if (values.length !== headers.length) {
      errors.push(`Row ${i + 1}: Expected ${headers.length} columns, got ${values.length}`);
      continue;
    }

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] ?? "";
    });

    rows.push(row);
  }

  return { rows, errors };
}

function parseLine(line, delimiter, trim) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      values.push(trim ? current.trim() : current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(trim ? current.trim() : current);
  return values;
}

/**
 * Convert an array of objects to CSV string.
 */
export function toCSV(rows, { delimiter = "," } = {}) {
  if (!rows || rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const lines = [];

  lines.push(headers.map(escapeCSVField).join(delimiter));

  for (const row of rows) {
    lines.push(
      headers.map((h) => escapeCSVField(String(row[h] ?? ""))).join(delimiter)
    );
  }

  return lines.join("\n");
}

function escapeCSVField(value) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Parse imported layout rows into format suitable for database insertion.
 * Expected CSV columns: productCode, size, location, printingStatus (optional)
 */
export function parseLayoutImport(rows) {
  const layouts = [];
  const errors = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2; // +2 because 1-based + header row

    if (!row.productCode || !row.productCode.trim()) {
      errors.push(`Row ${rowNum}: Missing productCode`);
      continue;
    }

    if (!row.size || !row.size.trim()) {
      errors.push(`Row ${rowNum}: Missing size`);
      continue;
    }

    if (!row.location || !row.location.trim()) {
      errors.push(`Row ${rowNum}: Missing location`);
      continue;
    }

    const status = row.printingStatus?.trim().toLowerCase() || "not_done";
    if (!["done", "not_done"].includes(status)) {
      errors.push(`Row ${rowNum}: Invalid printingStatus "${row.printingStatus}" — using "not_done"`);
    }

    // isActive: accepts true/false, yes/no, active/inactive, 1/0
    const activeRaw = (row.isActive ?? row.active ?? "true").toString().trim().toLowerCase();
    const isActive = !["false", "no", "inactive", "0"].includes(activeRaw);

    layouts.push({
      productCode: row.productCode.trim(),
      size: row.size.trim(),
      location: row.location.trim(),
      printingStatus: ["done", "not_done"].includes(status) ? status : "not_done",
      isActive,
    });
  }

  return { layouts, errors };
}
