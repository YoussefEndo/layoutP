// ──────────────────────────────────────────────────────────
// LayoutFlow — ImportLayoutModal Component
// Reusable modal for bulk-importing layouts from CSV/Excel
// Used by both admin import page and dashboard
// ──────────────────────────────────────────────────────────

'use client';

import { useState, useRef, useCallback, type RefObject } from 'react';
import { downloadTemplateXLSX, downloadTemplateCSV } from '@/lib/template';

interface ImportResult {
  message: string;
  created: number;
  updated: number;
  warnings?: string[];
}

interface ImportLayoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (data: ImportResult) => void;
}

declare global {
  interface Window {
    XLSX?: {
      read: (data: ArrayBuffer, options: { type: string }) => {
        Sheets: Record<string, unknown>;
        SheetNames: string[];
      };
      utils: {
        sheet_to_json: (ws: unknown, options?: { header?: number }) => unknown[][];
      };
    };
  }
}

export default function ImportLayoutModal({ isOpen, onClose, onSuccess }: ImportLayoutModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const reset = useCallback(() => {
    setCsvText('');
    setResult(null);
    setError(null);
    setDragActive(false);
  }, []);

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setResult(null);
    setError(null);

    const isXLSX = file.name.endsWith('.xlsx') || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    if (isXLSX) {
      try {
        const XLSX = window.XLSX || await new Promise<NonNullable<Window['XLSX']>>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
          script.onload = () => resolve(window.XLSX!);
          script.onerror = () => reject(new Error('Failed to load spreadsheet parser'));
          document.head.appendChild(script);
        });

        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

        if (data.length < 2) {
          setError('Spreadsheet must have a header row and at least one data row');
          return;
        }

        const csvLines = data
          .filter((row) => row.some((cell) => cell !== undefined && cell !== null && cell !== ''))
          .map((row) =>
            row
              .map((cell) => {
                const val = String(cell ?? '');
                if (val.includes(',') || val.includes('"') || val.includes('\n')) {
                  return `"${val.replace(/"/g, '""')}"`;
                }
                return val;
              })
              .join(',')
          )
          .join('\n');

        setCsvText(csvLines);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse spreadsheet');
      }
    } else {
      const text = await file.text();
      setCsvText(text);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleImport = async () => {
    if (!csvText.trim()) {
      setError('Please provide CSV data');
      return;
    }

    setImporting(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/import/excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Import failed');
        if (data.details) {
          setError((prev) => `${prev}\n${data.details.join('\n')}`);
        }
        return;
      }

      setResult(data);
      onSuccess?.(data);
    } catch {
      setError('Failed to connect to server');
    } finally {
      setImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-content max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div>
              <h3 className="heading-3">Import Layouts</h3>
              <p className="body-small mt-0.5">Bulk-create layouts from a CSV or Excel file</p>
            </div>
          </div>
          <button onClick={handleClose} className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {/* Template download buttons */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--background-alt)] p-4">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)]">
              Download template
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={downloadTemplateXLSX}
                className="group flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left transition-all hover:border-[var(--accent)]/50 hover:shadow-sm"
                title="Download empty Excel template"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">Excel Template</p>
                  <p className="mt-0.5 text-xs text-[var(--foreground-tertiary)]">.xlsx file with styled headers</p>
                </div>
              </button>
              <button
                onClick={downloadTemplateCSV}
                className="group flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left transition-all hover:border-[var(--accent)]/50 hover:shadow-sm"
                title="Download empty CSV template"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-100">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">CSV Template</p>
                  <p className="mt-0.5 text-xs text-[var(--foreground-tertiary)]">.csv file for any spreadsheet app</p>
                </div>
              </button>
            </div>
          </div>

          {/* Expected format hint */}
          <div className="rounded-lg border border-[var(--border)] overflow-hidden">
            <div className="border-b border-[var(--border)] bg-[var(--background-alt)] px-4 py-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Expected CSV format
              </h4>
            </div>
            <div className="p-4">
              <pre className="overflow-x-auto rounded-lg bg-[var(--background-alt)] p-3 text-xs text-[var(--foreground-secondary)] font-mono">
{`productCode,size,location,printingStatus,isActive
A4-BLUE,210x297mm,Shelf-A,not_done,true
A3-RED,297x420mm,Shelf-B,done,false`}
              </pre>
              <p className="mt-2 body-small">
                Columns: <code className="rounded bg-[var(--accent-light)] px-1 py-0.5 font-mono text-[var(--accent)]">productCode</code>,{' '}
                <code className="rounded bg-[var(--accent-light)] px-1 py-0.5 font-mono text-[var(--accent)]">size</code>,{' '}
                <code className="rounded bg-[var(--accent-light)] px-1 py-0.5 font-mono text-[var(--accent)]">location</code>,{' '}
                <code className="rounded bg-[var(--accent-light)] px-1 py-0.5 font-mono text-[var(--accent)]">printingStatus</code> (optional, default: not_done),{' '}
                <code className="rounded bg-[var(--accent-light)] px-1 py-0.5 font-mono text-[var(--accent)]">isActive</code> (optional, default: true)
              </p>
            </div>
          </div>

          {/* File upload area */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-all ${
              dragActive
                ? 'border-[var(--accent)] bg-[var(--accent-light)]'
                : 'border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-hover)]'
            }`}
          >
            <input ref={fileInputRef} type="file" accept=".csv,.tsv,.txt,.xlsx" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
            <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg transition-colors ${dragActive ? 'bg-[var(--accent-light)]' : 'bg-[var(--background-alt)]'}`}>
              <svg className={`h-6 w-6 transition-colors ${dragActive ? 'text-[var(--accent)]' : 'text-[var(--foreground-tertiary)]'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="text-sm font-medium text-[var(--foreground)]">
              {csvText ? 'Click to change file' : 'Drop a CSV or Excel file here or click to browse'}
            </p>
            <p className="mt-1 body-small">Supports .csv, .tsv, .txt, and <strong>.xlsx</strong> files</p>
          </div>

          {/* CSV text area */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Or paste CSV data directly
            </label>
            <textarea
              value={csvText}
              onChange={(e) => { setCsvText(e.target.value); setResult(null); setError(null); }}
              rows={6}
              placeholder="productCode,size,location,printingStatus,isActive&#10;..."
              className="input !py-2.5 font-mono text-xs"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-4 py-3 text-sm text-[var(--danger)] whitespace-pre-line">
              {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="rounded-lg border border-[var(--success)]/15 bg-[var(--success-light)] px-4 py-3 text-sm text-[var(--success)]">
              <div className="flex items-center gap-2">
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <p className="font-medium">{result.message}</p>
              </div>
              {result.warnings && result.warnings.length > 0 && (
                <div className="mt-2 text-xs">
                  <p className="font-medium">Warnings:</p>
                  <ul className="ml-4 list-disc space-y-0.5">
                    {result.warnings.map((w, i) => (<li key={i}>{w}</li>))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-4 bg-[var(--background-alt)] shrink-0">
          <div className="flex items-center gap-2 text-xs text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <span>Imported layouts will appear in the dashboard immediately</span>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleClose} className="btn-secondary">Cancel</button>
            <button onClick={handleImport} disabled={importing || !csvText.trim()} className="btn-primary">
              {importing ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Importing...
                </span>
              ) : 'Import Layouts'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
