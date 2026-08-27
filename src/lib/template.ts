// ──────────────────────────────────────────────────────────
// LayoutFlow — Import Template Generator
// Generates an empty .xlsx template with styled headers
// so users can fill in their own layout data
// ──────────────────────────────────────────────────────────

declare global {
  interface Window {
    XLSX?: {
      utils: {
        aoa_to_sheet: (data: unknown[]) => Record<string, unknown>;
        book_new: () => Record<string, unknown>;
        book_append_sheet: (wb: Record<string, unknown>, ws: Record<string, unknown>, name: string) => void;
        encode_cell: (ref: { r: number; c: number }) => string;
      };
      writeFile: (wb: Record<string, unknown>, filename: string) => void;
    };
  }
}

const HEADERS = ['productCode', 'size', 'location', 'printingStatus', 'isActive'];

/**
 * Download an empty XLSX import template (headers only).
 * Loads SheetJS from CDN if not already available.
 */
export async function downloadTemplateXLSX(): Promise<void> {
  let XLSX = window.XLSX;

  if (!XLSX) {
    try {
      XLSX = await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src =
          'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
        script.onload = () => resolve(window.XLSX!);
        script.onerror = () =>
          reject(new Error('Failed to load spreadsheet library'));
        document.head.appendChild(script);
      });
    } catch {
      // If CDN fails, silently give up — user can retry
      return;
    }
  }

  if (!XLSX) return;

  // Create sheet with headers only (no sample data — empty template)
  const ws = XLSX.utils.aoa_to_sheet([HEADERS]);

  // Set column widths
  (ws as Record<string, unknown>)['!cols'] = [
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 12 },
  ];

  // Style the header row (bold white text on accent-colored background)
  const headerStyle = {
    font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
    fill: { fgColor: { rgb: '5B5BD7' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: {
      bottom: { style: 'thin', color: { rgb: 'CCCCCC' } },
    },
  };

  for (let i = 0; i < HEADERS.length; i++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: i });
    if ((ws as Record<string, unknown>)[cellRef]) {
      ((ws as Record<string, Record<string, unknown>>)[cellRef]).s = headerStyle;
    }
  }

  // Set header row height
  (ws as Record<string, unknown>)['!rows'] = [{ hpx: 28 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Layouts');
  XLSX.writeFile(wb, 'layout-import-template.xlsx');
}

/**
 * Download an empty CSV import template (headers only).
 */
export function downloadTemplateCSV(): void {
  const csvContent = HEADERS.join(',') + '\n';
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'layout-import-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
