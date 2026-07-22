// ──────────────────────────────────────────────────────────
// LayoutFlow — LayoutTable Component
// Reusable table for displaying layout data with sort, status, actions
// ──────────────────────────────────────────────────────────

"use client";

import { useState } from "react";

const STATUS_COLORS = {
  done: "bg-[var(--success-light)] text-[var(--success)]",
  not_done: "bg-[var(--warning-light)] text-[var(--warning)]",
};

export default function LayoutTable({
  layouts = [],
  onPrintToggle,
  onDelete,
  showActions = true,
  emptyMessage = "No layouts found",
}) {
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const sorted = [...layouts].sort((a, b) => {
    if (!sortField) return 0;
    const aVal = (a[sortField] || "").toString().toLowerCase();
    const bVal = (b[sortField] || "").toString().toLowerCase();
    if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ field }) => {
    if (sortField !== field) {
      return (
        <svg className="ml-1 h-3 w-3 inline-block opacity-30" viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 2l4 5H2z" />
        </svg>
      );
    }
    return (
      <svg className={`ml-1 h-3 w-3 inline-block transition-transform ${sortDir === "desc" ? "rotate-180" : ""}`} viewBox="0 0 12 12" fill="currentColor">
        <path d="M6 2l4 5H2z" />
      </svg>
    );
  };

  if (layouts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] py-12">
        <svg
          className="mb-3 h-10 w-10 text-[var(--foreground-tertiary)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </svg>
        <p className="text-sm text-[var(--foreground-secondary)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
      <table className="min-w-full divide-y divide-[var(--border)]">
        <thead className="bg-[var(--background-alt)]">
          <tr>
            {["productCode", "size", "location", "printingStatus", "lastUpdate", "updatedBy"].map(
              (field) => (
                <th
                  key={field}
                  onClick={() => handleSort(field)}
                  className="cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--foreground)]"
                >
                  {field === "productCode"
                    ? "Product Code"
                    : field === "printingStatus"
                      ? "Printing"
                      : field === "lastUpdate"
                        ? "Last Update"
                        : field === "updatedBy"
                          ? "Updated By"
                          : field.charAt(0).toUpperCase() + field.slice(1)}
                  <SortIcon field={field} />
                </th>
              )
            )}
            {showActions && (
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-light)] bg-[var(--surface)]">
          {sorted.map((layout) => (
            <tr
              key={layout.id}
              className="transition-colors hover:bg-[var(--accent-light)]"
            >
              <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-[var(--foreground)]">
                {layout.productCode}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--foreground-secondary)]">
                {layout.size}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--foreground-secondary)]">
                {layout.location}
              </td>
              <td className="whitespace-nowrap px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    STATUS_COLORS[layout.printingStatus] ||
                    STATUS_COLORS.not_done
                  }`}
                >
                  {layout.printingStatus === "done" ? "Done" : "Not Done"}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--foreground-tertiary)]">
                {layout.lastUpdate}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-[var(--foreground-tertiary)]">
                {layout.updatedBy}
              </td>
              {showActions && (
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {onPrintToggle && (
                      <button
                        onClick={() => onPrintToggle(layout)}
                        className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
                        title={
                          layout.printingStatus === "done"
                            ? "Mark as Not Done"
                            : "Mark as Done"
                        }
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 6 2 18 2 18 9" />
                          <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
                          <rect x="6" y="14" width="12" height="8" />
                        </svg>
                      </button>
                    )}
                    {onDelete && (
                      <>
                        {confirmDelete === layout.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                onDelete(layout);
                                setConfirmDelete(null);
                              }}
                              className="rounded-lg bg-[var(--danger-light)] px-2 py-1 text-xs font-medium text-[var(--danger)] transition-colors hover:bg-[var(--danger)] hover:text-white"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="rounded-lg px-2 py-1 text-xs text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--surface-hover)]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(layout.id)}
                            className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--danger-light)] hover:text-[var(--danger)]"
                            title="Delete layout"
                          >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                            </svg>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
