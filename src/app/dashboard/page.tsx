// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import ImportLayoutModal from "@/components/ImportLayoutModal";
import StatusBadge from "@/components/StatusBadge";
import ActiveBadge from "@/components/ActiveBadge";
import ThemeToggle from "@/components/ThemeToggle";


const STATUS_OPTIONS = ["All", "done", "not_done"];
const ACTIVE_OPTIONS = ["All", "active", "inactive"];

// ---------------------------------------------------------------------------
// Inline-editable cell
// ---------------------------------------------------------------------------
function EditableCell({ value, field, layoutId, productCode, onSave, onCancel }) {
  const [editValue, setEditValue] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  // Focus input on mount; select() only works on text inputs, not <select>
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      if (typeof inputRef.current.select === "function") {
        inputRef.current.select();
      }
    }
  }, []);

  const handleSave = async () => {
    const trimmed = editValue.trim();
    if (trimmed === value) {
      onCancel(layoutId, field);
      return;
    }
    setSaving(true);
    try {
      await onSave(productCode, { [field]: trimmed });
    } finally {
      setSaving(false);
      onCancel(layoutId, field);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      onCancel(layoutId, field);
    }
  };

  // Status gets a dropdown — saves immediately when changed
  if (field === "printingStatus") {
    return (
      <select
        ref={inputRef}
        value={editValue}
        onChange={async (e) => {
          const newVal = e.target.value;
          setEditValue(newVal);
          if (newVal !== value) {
            setSaving(true);
            try {
              await onSave(productCode, { [field]: newVal });
            } finally {
              setSaving(false);
              onCancel(layoutId, field);
            }
          } else {
            onCancel(layoutId, field);
          }
        }}
        onKeyDown={handleKeyDown}
        disabled={saving}
        className="input h-8 !px-2 !py-0.5"
      >
        <option value="not_done">Not Done</option>
        <option value="done">Done</option>
      </select>
    );
  }

  // Active status gets a dropdown — saves immediately when changed
  if (field === "isActive") {
    return (
      <select
        ref={inputRef}
        value={editValue ? "active" : "inactive"}
        onChange={async (e) => {
          const newVal = e.target.value === "active";
          setEditValue(newVal);
          if (newVal !== value) {
            setSaving(true);
            try {
              await onSave(productCode, { [field]: newVal });
            } finally {
              setSaving(false);
              onCancel(layoutId, field);
            }
          } else {
            onCancel(layoutId, field);
          }
        }}
        onKeyDown={handleKeyDown}
        disabled={saving}
        className="input h-8 !px-2 !py-0.5"
      >
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
    );
  }

  return (
    <input
      ref={inputRef}
      type="text"
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onBlur={handleSave}
      onKeyDown={handleKeyDown}
      disabled={saving}
      className="input h-8 !px-2 !py-0.5"
    />
  );
}

// ---------------------------------------------------------------------------
// Layout table component (Modern & Bold)
// ---------------------------------------------------------------------------
function LayoutTable({ layouts, sortColumn, sortDirection, onSort, onSaveCell, onRequestDelete, canDelete, deletingId, canToggleAffectByChange }) {
  const [editingCell, setEditingCell] = useState(null);

  const headers = [
    { key: "productCode", label: "Product Code" },
    { key: "size", label: "Size" },
    { key: "location", label: "Location" },
    { key: "printingStatus", label: "Printing Status" },
    { key: "isActive", label: "Active" },
    { key: "affectByChange", label: "Affected" },
    { key: "lastUpdate", label: "Last Update" },
    { key: "updatedBy", label: "Updated By" },
  ];

  // Server already handles sorting — data arrives pre-sorted
  const isEditing = (id, field) =>
    editingCell?.id === id && editingCell?.field === field;

  const startEditing = (id, field) => setEditingCell({ id, field });
  const cancelEditing = (id, field) =>
    setEditingCell((prev) =>
      prev && prev.id === id && prev.field === field ? null : prev
    );

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[var(--accent-light)] via-[var(--surface)] to-[var(--accent-light)] group">
              <th className="w-1 px-0 py-0" />
              {headers.map(({ key, label }) => {
                if (key === "actions") return null;
                const isActive = sortColumn === key;
                return (
                  <th
                    key={key}
                    onClick={() => onSort(key)}
                    className={`cursor-pointer select-none px-4 py-3.5 text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                      isActive
                        ? "text-[var(--accent)]"
                        : "text-[var(--foreground-tertiary)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {label}
                      {isActive && (
                        <span className="flex h-4 w-4 items-center justify-center rounded bg-[var(--accent)]/10">
                          <svg
                            className="h-2.5 w-2.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={3}
                            stroke="currentColor"
                          >
                            {sortDirection === "asc" ? (
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.5 15.75l7.5-7.5 7.5 7.5"
                              />
                            ) : (
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                              />
                            )}
                          </svg>
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
              {canDelete && (
                <th className="px-3 py-3.5 text-xs font-bold uppercase tracking-wider text-[var(--foreground-tertiary)]">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {layouts.map((layout, i) => {
              const isDone = layout.printingStatus === "done";
              return (
                <tr
                  key={layout.id}
                  className={`group relative transition-all duration-150 ${
                    i % 2 === 0 ? "bg-[var(--surface)]" : "bg-[var(--background-alt)]"
                  } hover:shadow-sm hover:brightness-[0.99]`}
                >
                  {/* Status accent bar on the left */}
                  <td className="w-1 !px-0 !py-0">
                    <div
                      className={`h-full w-1 ${
                        isDone
                          ? "bg-gradient-to-b from-emerald-400 to-emerald-500"
                          : "bg-gradient-to-b from-amber-400 to-amber-500"
                      }`}
                    />
                  </td>

                  {/* Product Code */}
                  <td
                    className={`px-4 py-3.5 font-mono text-sm font-bold ${
                      isEditing(layout.id, "productCode")
                        ? ""
                        : "cursor-pointer text-[var(--foreground)] hover:bg-[var(--accent-light)]/50"
                    }`}
                    onClick={() =>
                      !isEditing(layout.id, "productCode") &&
                      startEditing(layout.id, "productCode")
                    }
                  >
                    {isEditing(layout.id, "productCode") ? (
                      <EditableCell
                        value={layout.productCode}
                        field="productCode"
                        layoutId={layout.id}
                        productCode={layout.productCode}
                        onSave={(pc, updates) => onSaveCell(layout.id, pc, updates)}
                        onCancel={cancelEditing}
                      />
                    ) : (
                      layout.productCode
                    )}
                  </td>

                  {/* Size */}
                  <td
                    className={`px-4 py-3.5 ${
                      isEditing(layout.id, "size")
                        ? ""
                        : "cursor-pointer text-[var(--foreground-secondary)] hover:bg-[var(--accent-light)]/50"
                    }`}
                    onClick={() =>
                      !isEditing(layout.id, "size") &&
                      startEditing(layout.id, "size")
                    }
                  >
                    {isEditing(layout.id, "size") ? (
                      <EditableCell
                        value={layout.size}
                        field="size"
                        layoutId={layout.id}
                        productCode={layout.productCode}
                        onSave={(pc, updates) => onSaveCell(layout.id, pc, updates)}
                        onCancel={cancelEditing}
                      />
                    ) : (
                      layout.size
                    )}
                  </td>

                  {/* Location */}
                  <td
                    className={`px-4 py-3.5 ${
                      isEditing(layout.id, "location")
                        ? ""
                        : "cursor-pointer text-[var(--foreground-secondary)] hover:bg-[var(--accent-light)]/50"
                    }`}
                    onClick={() =>
                      !isEditing(layout.id, "location") &&
                      startEditing(layout.id, "location")
                    }
                  >
                    {isEditing(layout.id, "location") ? (
                      <EditableCell
                        value={layout.location}
                        field="location"
                        layoutId={layout.id}
                        productCode={layout.productCode}
                        onSave={(pc, updates) => onSaveCell(layout.id, pc, updates)}
                        onCancel={cancelEditing}
                      />
                    ) : (
                      (layout.location && layout.location !== 'not_located') ? layout.location : <span className="text-[var(--foreground-tertiary)] italic">—</span>
                    )}
                  </td>

                  {/* Status */}
                  <td
                    className={`px-4 py-3.5 ${
                      isEditing(layout.id, "printingStatus")
                        ? ""
                        : "cursor-pointer hover:bg-[var(--accent-light)]/50"
                    }`}
                    onClick={() =>
                      !isEditing(layout.id, "printingStatus") &&
                      startEditing(layout.id, "printingStatus")
                    }
                  >
                    {isEditing(layout.id, "printingStatus") ? (
                      <EditableCell
                        value={layout.printingStatus}
                        field="printingStatus"
                        layoutId={layout.id}
                        productCode={layout.productCode}
                        onSave={(pc, updates) => onSaveCell(layout.id, pc, updates)}
                        onCancel={cancelEditing}
                      />
                    ) : (
                      <StatusBadge status={layout.printingStatus} />
                    )}
                  </td>

                  {/* Active status */}
                  <td
                    className={`px-4 py-3.5 ${
                      isEditing(layout.id, "isActive")
                        ? ""
                        : "cursor-pointer hover:bg-[var(--accent-light)]/50"
                    }`}
                    onClick={() =>
                      !isEditing(layout.id, "isActive") &&
                      startEditing(layout.id, "isActive")
                    }
                  >
                    {isEditing(layout.id, "isActive") ? (
                      <EditableCell
                        value={layout.isActive !== false}
                        field="isActive"
                        layoutId={layout.id}
                        productCode={layout.productCode}
                        onSave={(pc, updates) => onSaveCell(layout.id, pc, updates)}
                        onCancel={cancelEditing}
                      />
                    ) : (
                      <ActiveBadge isActive={layout.isActive} />
                    )}
                  </td>

                  {/* Affect by change toggle (autocad only) */}
                  <td className="px-4 py-3.5">
                    {canToggleAffectByChange ? (
                      <button
                        onClick={() => onSaveCell(layout.id, layout.productCode, { affectByChange: !layout.affectByChange })}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 ${
                          layout.affectByChange ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                        }`}
                        role="switch"
                        aria-checked={layout.affectByChange || false}
                      >
                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                          layout.affectByChange ? "translate-x-[18px]" : "translate-x-[3px]"
                        }`} />
                      </button>
                    ) : (
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        layout.affectByChange
                          ? "bg-[var(--accent-light)] text-[var(--accent)]"
                          : "bg-[var(--border-light)] text-[var(--foreground-tertiary)]"
                      }`}>
                        {layout.affectByChange ? "Yes" : "No"}
                      </span>
                    )}
                  </td>

                  {/* Last Update */}
                  <td className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--foreground-tertiary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {layout.lastUpdate}
                    </span>
                  </td>

                  {/* Updated By */}
                  <td className="px-4 py-3.5 text-sm text-[var(--foreground-tertiary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                      </svg>
                      {layout.updatedBy}
                    </span>
                  </td>

                  {/* Actions */}
                  {canDelete && (
                    <td className="px-3 py-3.5">
                      <button
                        onClick={() => onRequestDelete(layout.id, layout.productCode)}
                        disabled={deletingId === layout.id}
                        className={`rounded-lg p-1.5 text-sm transition-all ${
                          deletingId === layout.id
                            ? "text-[var(--foreground-tertiary)]"
                            : "text-[var(--danger)] hover:bg-[var(--danger-light)] opacity-0 group-hover:opacity-100"
                        }`}
                        title="Delete layout"
                      >
                        {deletingId === layout.id ? (
                          <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                          </svg>
                        )}
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[var(--border-light)] bg-gradient-to-r from-[var(--background-alt)] via-[var(--surface)] to-[var(--background-alt)] px-4 py-2.5 text-xs text-[var(--foreground-tertiary)]">
        <span className="font-medium">
          {layouts.length} row{layouts.length !== 1 ? "s" : ""}
        </span>
        {editingCell ? (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-light)] px-2 py-1 text-[10px] font-medium text-[var(--accent)]">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            </svg>
            Enter to save &middot; Esc to cancel
          </span>
        ) : (
          <span>Click any cell to edit inline</span>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Edit layout modal
// ---------------------------------------------------------------------------
function EditLayoutModal({ layout, onClose, onSave, saving, error }) {
  const [form, setForm] = useState({
    productCode: layout?.productCode || "",
    size: layout?.size || "",
    location: layout?.location || "",
    printingStatus: layout?.printingStatus || "not_done",
    isActive: layout?.isActive !== undefined ? layout.isActive : true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h3 className="heading-3">
            Edit Layout
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Product Code */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Product Code
            </label>
            <input type="text" value={form.productCode} onChange={(e) => setForm({ ...form, productCode: e.target.value })} className="input" required />
          </div>

          {/* Size */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Size
            </label>
            <input type="text" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className="input" required />
          </div>

          {/* Location */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Location
            </label>
            <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input" required />
          </div>

          {/* Printing Status */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Printing Status
            </label>
            <select
              value={form.printingStatus}
              onChange={(e) => setForm({ ...form, printingStatus: e.target.value })}
              className="input"
            >
              <option value="not_done">Not Done</option>
              <option value="done">Done</option>
            </select>
          </div>

          {/* Active Status */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
              Active Status
            </label>
            <select
              value={form.isActive ? "active" : "inactive"}
              onChange={(e) => setForm({ ...form, isActive: e.target.value === "active" })}
              className="input"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-3.5 py-2.5 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
            <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </span>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Confirm delete modal (Modern & Bold)
// ---------------------------------------------------------------------------
function ConfirmDeleteModal({ layout, onClose, onConfirm, deleting }) {
  if (!layout) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content max-w-sm" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="relative flex items-center justify-center border-b border-[var(--border)] px-5 py-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-light)]">
            <svg className="h-6 w-6 text-[var(--danger)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <button
            onClick={onClose}
            disabled={deleting}
            className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] disabled:opacity-50"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 text-center">
          <h3 className="mb-2 text-lg font-bold text-[var(--foreground)]">
            Delete Layout
          </h3>
          <p className="text-sm text-[var(--foreground-secondary)]">
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-[var(--foreground)]">{layout.productCode}</strong>?
            <br />
            <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[var(--danger-light)] px-2 py-0.5 text-xs font-medium text-[var(--danger)]">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              This action cannot be undone
            </span>
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] px-5 py-4">
          <button type="button" onClick={onClose} disabled={deleting} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--danger)] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[var(--danger)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Deleting...
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
                Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Layout card component (Modern & Bold)
// ---------------------------------------------------------------------------
function LayoutCard({ layout, onEdit, onRequestDelete, canDelete, deletingId, canToggleAffectByChange, onToggleAffectByChange }) {
  const isDone = layout.printingStatus === "done";
  const isDeleting = deletingId === layout.id;

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border bg-[var(--surface)] transition-all duration-300 ${
        isDone
          ? "border-[var(--success)]/40 shadow-sm hover:border-[var(--success)]/70 hover:shadow-lg"
          : "border-[var(--warning)]/40 shadow-sm hover:border-[var(--warning)]/70 hover:shadow-lg"
      } hover:-translate-y-1`}
    >
      {/* Top accent strip */}
      <div
        className={`absolute inset-x-0 top-0 h-1 ${
          isDone
            ? "bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400"
            : "bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400"
        }`}
      />

      {/* Glass shimmer overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--surface-hover)]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Content */}
      <div className="relative p-4">
        {/* Product code (full width, truncates if too long) */}
        <h3
          className="mb-2 truncate font-mono text-sm font-bold tracking-tight text-[var(--foreground)]"
          title={layout.productCode}
        >
          {layout.productCode}
        </h3>

        {/* Status badges (wrap to their own line, never clip) */}
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <ActiveBadge isActive={layout.isActive} size="sm" />
          <StatusBadge status={layout.printingStatus} size="sm" />
          {layout.affectByChange && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-light)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
              <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
              </svg>
              Affected
            </span>
          )}
        </div>

        {/* Affect by change toggle (autocad only) */}
        {canToggleAffectByChange && (
          <div className="mb-3 flex items-center justify-between rounded-lg border border-[var(--border-light)] bg-[var(--background-alt)] px-3 py-2">
            <span className="text-xs font-medium text-[var(--foreground-secondary)]">Affected by Change</span>
            <button
              onClick={() => onToggleAffectByChange(layout.productCode, !layout.affectByChange)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 ${
                layout.affectByChange ? "bg-[var(--accent)]" : "bg-[var(--border)]"
              }`}
              role="switch"
              aria-checked={layout.affectByChange || false}
            >
              <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                layout.affectByChange ? "translate-x-[18px]" : "translate-x-[3px]"
              }`} />
            </button>
          </div>
        )}

        {/* Size & Location with colored icons */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-6 w-6 items-center justify-center rounded-md ${
              isDone ? "bg-[var(--success-light)] text-[var(--success)]" : "bg-[var(--warning-light)] text-[var(--warning)]"
            }`}>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
              </svg>
            </div>
            <span className="font-medium text-[var(--foreground)]">{layout.size}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className={`flex h-6 w-6 items-center justify-center rounded-md ${
              isDone ? "bg-[var(--success-light)] text-[var(--success)]" : "bg-[var(--warning-light)] text-[var(--warning)]"
            }`}>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <span className="text-[var(--foreground-secondary)]">{(layout.location && layout.location !== 'not_located') ? layout.location : <span className="text-[var(--foreground-tertiary)] italic">—</span>}</span>
          </div>
        </div>

        {/* Footer — shrink-safe so date & user never wrap */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-light)] pt-3 text-xs">
          <div className="flex min-w-0 items-center gap-1.5 text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
            </svg>
            <span className="truncate" title={layout.lastUpdate}>{layout.lastUpdate}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="flex min-w-0 items-center gap-1.5 text-[var(--foreground-tertiary)]">
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <span className="max-w-[90px] truncate" title={layout.updatedBy}>{layout.updatedBy}</span>
            </span>
            <button
              onClick={() => onEdit(layout)}
              className={`rounded-lg p-1.5 opacity-0 transition-all group-hover:opacity-100 ${
                isDone
                  ? "text-[var(--success)] hover:bg-[var(--success-light)]"
                  : "text-[var(--warning)] hover:bg-[var(--warning-light)]"
              }`}
              title="Edit layout"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </button>
            {canDelete && (
              <button
                onClick={() => onRequestDelete(layout.id, layout.productCode)}
                disabled={isDeleting}
                className={`rounded-lg p-1.5 opacity-0 transition-all group-hover:opacity-100 ${
                  isDeleting
                    ? "text-[var(--foreground-tertiary)]"
                    : "text-[var(--danger)] hover:bg-[var(--danger-light)]"
                }`}
                title="Delete layout"
              >
                {isDeleting ? (
                  <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Donut chart (pure SVG, animated sweep on load)
// ---------------------------------------------------------------------------
function DonutChart({ value, total, colors, gradientId }) {
  const [progress, setProgress] = useState(0);
  const size = 148;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const C = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0;

  useEffect(() => {
    const t = setTimeout(() => setProgress(pct), 120);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div className="relative h-[148px] w-[148px]">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="100%" stopColor={colors[1]} />
          </linearGradient>
        </defs>

        {/* Track ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--border-light)"
          strokeWidth={stroke}
        />

        {/* Progress ring (animated) */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(progress / 100) * C} ${C}`}
          style={{
            transition: "stroke-dasharray 1.1s cubic-bezier(0.22, 1, 0.36, 1)",
            filter: `drop-shadow(0 0 6px ${colors[0]}66)`,
          }}
        />
      </svg>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold leading-none tracking-tight text-[var(--foreground)] tabular-nums">
          {value.toLocaleString()}
        </span>
        <span className="mt-1 text-[11px] font-semibold text-[var(--foreground-tertiary)]">
          {Math.round(pct)}%
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard stats section (4 donut charts)
// ---------------------------------------------------------------------------
function StatsSection({ stats }) {
  if (!stats) return null;

  const items = [
    {
      id: "donut-total",
      label: "Total Layouts",
      value: stats.total,
      total: stats.total,
      colors: ["#6366f1", "#a78bfa"],
      chip: "bg-[var(--accent-light)] text-[var(--accent)]",
      sub: `${stats.total.toLocaleString()} layouts in the system`,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
        </svg>
      ),
    },
    {
      id: "donut-active",
      label: "Active",
      value: stats.active,
      total: stats.total,
      colors: ["#10b981", "#34d399"],
      chip: "bg-[var(--success-light)] text-[var(--success)]",
      sub: `${stats.inactive.toLocaleString()} inactive`,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: "donut-printed",
      label: "Printed",
      value: stats.printed,
      total: stats.total,
      colors: ["#3b82f6", "#60a5fa"],
      chip: "bg-[var(--info-light)] text-[var(--info)]",
      sub: `${stats.notPrinted.toLocaleString()} not printed yet`,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25H21a.75.75 0 01.75.75v6a.75.75 0 01-.75.75h-1.5m-15 0H3a.75.75 0 01-.75-.75V9a.75.75 0 01.75-.75h3.75M17.25 15v3a1.5 1.5 0 01-1.5 1.5H8.25a1.5 1.5 0 01-1.5-1.5v-3m13.5-3.75h-.008v.008h.008v-.008zM8.25 8.25V6a1.5 1.5 0 011.5-1.5h4.5a1.5 1.5 0 011.5 1.5v2.25" />
        </svg>
      ),
    },
    {
      id: "donut-located",
      label: "Located",
      value: stats.located,
      total: stats.total,
      colors: ["#f59e0b", "#fbbf24"],
      chip: "bg-[var(--warning-light)] text-[var(--warning)]",
      sub: `${stats.notLocated.toLocaleString()} not located`,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-md"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${item.chip}`}>
              {item.icon}
            </span>
            <span className="text-sm font-bold text-[var(--foreground)]">{item.label}</span>
          </div>
          <DonutChart
            value={item.value}
            total={item.total}
            colors={item.colors}
            gradientId={item.id}
          />
          <p className="mt-3 text-xs text-[var(--foreground-tertiary)]">{item.sub}</p>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------
export default function DashboardPage() {
  const { user, loading, logout, hasRole, hasPermission } = useAuth();
  const router = useRouter();
  const [searchCode, setSearchCode] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");
  const [layouts, setLayouts] = useState([]);
  const [stats, setStats] = useState(null);
  const [layoutsLoading, setLayoutsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [viewMode, setViewMode] = useState("card");
  const [sortColumn, setSortColumn] = useState("lastUpdate");
  const [sortDirection, setSortDirection] = useState("desc");
  const [editingLayout, setEditingLayout] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState(null);
  const [cellSaveError, setCellSaveError] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteSuccess, setDeleteSuccess] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const cellErrorTimerRef = useRef(null);
  const debounceTimerRef = useRef(null);

  async function fetchLayouts(opts = {}) {
    if (!user) return;
    try {
      setFetchError(null);
      setLayoutsLoading(true);

      const params = new URLSearchParams();
      const p = opts.page ?? page;
      const pSize = opts.pageSize ?? 50;
      params.set("page", p);
      params.set("pageSize", pSize);
      if (opts.search ?? searchCode) params.set("search", opts.search ?? searchCode);
      if (opts.location ?? searchLocation) params.set("location", opts.location ?? searchLocation);
      if (opts.status ?? statusFilter) params.set("status", opts.status ?? statusFilter);
      if ((opts.active ?? activeFilter) && (opts.active ?? activeFilter) !== "All")
        params.set("isActive", opts.active ?? activeFilter);
      if (opts.sortBy ?? sortColumn) params.set("sortBy", opts.sortBy ?? sortColumn);
      if (opts.sortDirection ?? sortDirection) params.set("sortDirection", opts.sortDirection ?? sortDirection);

      const res = await fetch(`/api/layouts?${params}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to fetch layouts (${res.status})`);
      }
      setLayouts(data.layouts);
      if (data.stats) setStats(data.stats);
      if (data.pagination) {
        setPage(data.pagination.page);
        setTotal(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (err) {
      console.error("Failed to load layouts:", err);
      setFetchError(err.message);
    } finally {
      setLayoutsLoading(false);
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Initial fetch on mount
  const hasFetchedRef = useRef(false);

  // Initial fetch on mount
  useEffect(() => {
    if (!user) return;
    hasFetchedRef.current = false;
    fetchLayouts({
      sortBy: "lastUpdate",
      sortDirection: "desc",
    }).then(() => {
      hasFetchedRef.current = true;
    });
  }, [user]);

  // Debounced fetch when filters change (resets to page 1)
  useEffect(() => {
    if (!user || !hasFetchedRef.current) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      fetchLayouts({ page: 1 });
    }, 350);
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchCode, searchLocation, statusFilter, activeFilter]);

  useEffect(() => {
    if (!showUserMenu) return;
    const handleClick = () => setShowUserMenu(false);
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [showUserMenu]);

  // Show full-page spinner only on initial page load (before first layout data arrives)
  if (loading || (layoutsLoading && layouts.length === 0)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] shadow-sm">
            <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <span className="body">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // ── Error state ──
  if (fetchError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-light)]">
            <svg className="h-6 w-6 text-[var(--danger)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--danger)]">Failed to load layouts</p>
          <button
            onClick={() => { setLayoutsLoading(true); setFetchError(null); fetchLayouts(); }}
            className="text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // ── No client-side filtering — all done by the server ──

  async function refreshLayouts() {
    if (!user) return;
    try {
      const params = new URLSearchParams();
      params.set("page", page);
      params.set("pageSize", 50);
      if (searchCode) params.set("search", searchCode);
      if (searchLocation) params.set("location", searchLocation);
      if (statusFilter && statusFilter !== "All") params.set("status", statusFilter);
      if (activeFilter && activeFilter !== "All") params.set("isActive", activeFilter);
      if (sortColumn) params.set("sortBy", sortColumn);
      if (sortDirection) params.set("sortDirection", sortDirection);

      const res = await fetch(`/api/layouts?${params}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.layouts) {
        setLayouts(data.layouts);
        if (data.stats) setStats(data.stats);
        if (data.pagination) {
          setPage(data.pagination.page);
          setTotal(data.pagination.total);
          setTotalPages(data.pagination.totalPages);
        }
      }
    } catch (err) {
      console.error("Failed to refresh layouts:", err);
    }
  }

  const canDelete = hasRole("admin");

  function requestDelete(layoutId, productCode) {
    const layout = layouts.find((l) => l.id === layoutId);
    setPendingDelete(layout || { id: layoutId, productCode });
  }

  function cancelDelete() {
    setPendingDelete(null);
  }

  async function confirmDelete() {
    if (!pendingDelete || deletingId) return;
    await handleDeleteLayout(pendingDelete.id, pendingDelete.productCode);
    setPendingDelete(null);
  }

  async function handleDeleteLayout(layoutId, productCode) {
    if (deletingId) return;

    setDeletingId(layoutId);
    setDeleteError(null);

    // Optimistic: remove the layout from local state immediately
    setLayouts((prev) => prev.filter((l) => l.id !== layoutId));

    try {
      const res = await fetch(`/api/layouts/${encodeURIComponent(productCode)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete layout");
      }
      // Refresh to get updated pagination counts
      await refreshLayouts();
      setDeleteSuccess(productCode);
      setTimeout(() => setDeleteSuccess(null), 3000);
    } catch (err) {
      // Revert optimistic removal and show error
      await refreshLayouts();
      setDeleteError(err.message);
      setTimeout(() => setDeleteError(null), 5000);
    } finally {
      setDeletingId(null);
    }
  }

  // Format a date into the frontend's display format
  function fmtDate(date) {
    if (!date) return "-";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  // Format a raw Prisma layout into the frontend's mapped shape
  function formatLayout(raw) {
    return {
      id: raw.id,
      productCode: raw.productCode,
      size: raw.size,
      location: raw.location,
      printingStatus: raw.printingStatus,
      isActive: raw.isActive,
      affectByChange: raw.affectByChange,
      lastUpdate: fmtDate(raw.updatedAt || raw.createdAt),
      updatedBy:
        raw.updatedBy?.displayName ||
        raw.createdBy?.displayName ||
        "System",
    };
  }

  // Apply an updated layout to local state immediately (no full refetch)
  function applyLayoutUpdate(updatedLayout) {
    const formatted = formatLayout(updatedLayout);
    setLayouts((prev) =>
      prev.map((l) => (l.id === formatted.id ? { ...l, ...formatted } : l))
    );
  }

  const handleCellSave = async (layoutId, productCode, updates) => {
    setCellSaveError(null);
    if (cellErrorTimerRef.current) clearTimeout(cellErrorTimerRef.current);
    // Optimistic: apply updates instantly by matching on layout ID (not productCode, which may change)
    setLayouts((prev) =>
      prev.map((l) =>
        l.id === layoutId ? { ...l, ...updates } : l
      )
    );
    try {
      const res = await fetch(`/api/layouts/${encodeURIComponent(productCode)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        // Revert optimistic update on error
        await refreshLayouts();
        setCellSaveError(data.error || "Failed to update layout");
        cellErrorTimerRef.current = setTimeout(() => setCellSaveError(null), 5000);
        return;
      }
      // Apply the server-returned layout to local state (no full refetch)
      if (data.layout) {
        applyLayoutUpdate(data.layout);
      }
    } catch {
      // Revert optimistic update on network error
      await refreshLayouts();
      setCellSaveError("Network error — please try again");
      cellErrorTimerRef.current = setTimeout(() => setCellSaveError(null), 5000);
    }
  };

  const handleEditSave = async (formData) => {
    setEditSaving(true);
    setEditError(null);
    try {
      const res = await fetch(`/api/layouts/${encodeURIComponent(editingLayout.productCode)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update layout");
      }
      // Apply the server-returned layout to local state (no full refetch)
      if (data.layout) {
        applyLayoutUpdate(data.layout);
      }
      setEditingLayout(null);
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSaving(false);
    }
  };

  const initials = user.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ── Header ── */}
      <header className="relative z-40 border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="h-[52px] w-[99px] shrink-0">
              <img
                src="/Motherson_transparent.png"
                alt="Motherson"
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="text-base font-bold tracking-tight text-[var(--foreground)]">
              
            </h1>
          </div>

          {/* Theme toggle + user menu */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowUserMenu(!showUserMenu);
              }}
              className="flex items-center gap-3 rounded-lg px-2.5 py-1.5 transition-all hover:bg-[var(--surface-hover)]"
            >
              <div className="text-right">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {user.displayName}
                </p>
                <p className="text-xs text-[var(--foreground-tertiary)]">
                  {user.roles?.length > 0
                    ? user.roles.map((r) => r.name).join(", ")
                    : "No role"}
                </p>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-light)] text-sm font-semibold text-[var(--accent)]">
                {initials}
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-lg animate-scale-in">
                <div className="border-b border-[var(--border-light)] px-3 py-2">
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-[var(--foreground-tertiary)]">
                    {user.email}
                  </p>
                </div>

                {hasRole("admin") && (
                  <button
                    onClick={() => router.push("/admin")}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--foreground-secondary)] transition-colors hover:bg-[var(--surface-hover)]"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.542-.56.94-1.11.94h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Admin Panel
                  </button>
                )}

                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--danger)] transition-colors hover:bg-[var(--danger-light)]"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                  Sign out
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page title & summary */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="heading-1">Layouts</h2>
            <p className="mt-1 body">
              {total.toLocaleString()} layout{total !== 1 ? "s" : ""} found
              <span className="ml-2 text-[10px] tracking-wide text-[var(--foreground-tertiary)]">
                · Created by <span className="font-medium">Youssef Boubouche</span> & <span className="font-medium">Mohamed Ali Trifess</span>
              </span>
              {layoutsLoading && layouts.length > 0 && (
                <span className="ml-2 inline-flex items-center gap-1 text-xs text-[var(--foreground-tertiary)]">
                  <svg className="h-3 w-3 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading...
                </span>
              )}
            </p>
          </div>

          {/* View toggle + Export */}
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 shadow-xs">
              <button
                onClick={() => setViewMode("card")}
                className={`rounded-md p-1.5 text-sm transition-all duration-150 ${
                  viewMode === "card"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--foreground-tertiary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                }`}
                title="Card view"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`rounded-md p-1.5 text-sm transition-all duration-150 ${
                  viewMode === "table"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--foreground-tertiary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                }`}
                title="Table view"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a2.25 2.25 0 01-2.25-2.25M3.375 19.5A2.25 2.25 0 011.125 17.25m0 0A2.25 2.25 0 013.375 15h17.25m0 0A2.25 2.25 0 0122.875 17.25m0 0A2.25 2.25 0 0120.625 19.5m-17.25-9.75h17.25m-17.25 0A2.25 2.25 0 011.125 7.5m0 0A2.25 2.25 0 013.375 4.5h17.25m0 0A2.25 2.25 0 0122.875 7.5m0 0A2.25 2.25 0 0120.625 4.5" />
                </svg>
              </button>
            </div>

            {/* Export full layouts button */}
            <button
              onClick={async () => {
                if (exporting) return;
                setExporting(true);
                setExportError(null);
                try {
                  const res = await fetch("/api/export/layouts");
                  if (!res.ok) throw new Error(`Export failed (${res.status})`);
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `layouts-export-${new Date().toISOString().slice(0, 10)}.xlsx`;
                  document.body.appendChild(a); a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                } catch (err) {
                  setExportError(err.message || "Export failed");
                  setTimeout(() => setExportError(null), 5000);
                } finally {
                  setExporting(false);
                }
              }}
              disabled={exporting}
              className="btn-secondary"
            >
              {exporting ? (
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
              )}
              {exporting ? "Exporting..." : "Export"}
            </button>

            {/* Import button */}
            <button
              onClick={() => setShowImportModal(true)}
              className="btn-secondary"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import
            </button>



            {/* Locations page button */}
            <button
              onClick={() => router.push("/dashboard/locations")}
              className="btn-secondary"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              Locations
            </button>
          </div>
        </div>

        {/* ── Stats donut charts ── */}
        <StatsSection stats={stats} />

        {/* ── Filter bar ── */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="text"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Search by product code..."
              className="input !pl-9"
            />
          </div>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="Filter by location..."
              className="input !pl-9"
            />
          </div>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-tertiary)] pointer-events-none" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input !pl-9"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "All" ? "All statuses" : opt === "done" ? "Done" : "Not Done"}
                </option>
              ))}
            </select>
          </div>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-tertiary)] pointer-events-none" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="input !pl-9"
            >
              {ACTIVE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "All" ? "All activity" : opt === "active" ? "Active" : "Inactive"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Layouts: card or table view ── */}
        {layouts.length > 0 ? (
          <>
            {viewMode === "card" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {layouts.map((layout) => (
                  <LayoutCard
                    key={layout.id}
                    layout={layout}
                    onEdit={setEditingLayout}
                    onRequestDelete={requestDelete}
                    canDelete={canDelete}
                    deletingId={deletingId}
                    canToggleAffectByChange={hasPermission("layouts.update.affectByChange")}
                    onToggleAffectByChange={(pc, val) => handleCellSave(layout.id, pc, { affectByChange: val })}
                  />
                ))}
              </div>
            ) : (
              <LayoutTable
                layouts={layouts}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                onSaveCell={handleCellSave}
                onSort={(key) => {
                  let newDir = "asc";
                  if (sortColumn === key) {
                    newDir = sortDirection === "asc" ? "desc" : "asc";
                  }
                  setSortColumn(key);
                  setSortDirection(newDir);
                  fetchLayouts({ sortBy: key, sortDirection: newDir });
                }}
                onRequestDelete={requestDelete}
                canDelete={canDelete}
                deletingId={deletingId}
                canToggleAffectByChange={hasPermission("layouts.update.affectByChange")}
              />
            )}

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <span className="text-sm text-[var(--foreground-tertiary)]">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchLayouts({ page: page - 1 })}
                    disabled={page <= 1 || layoutsLoading}
                    className="btn-secondary !px-3 !py-1.5 text-sm"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                    Previous
                  </button>

                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    // Show pages around current page
                    let pageNum;
                    if (totalPages <= 7) {
                      pageNum = i + 1;
                    } else if (page <= 4) {
                      pageNum = i + 1;
                    } else if (page >= totalPages - 3) {
                      pageNum = totalPages - 6 + i;
                    } else {
                      pageNum = page - 3 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => fetchLayouts({ page: pageNum })}
                        disabled={layoutsLoading}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium transition-all ${
                          pageNum === page
                            ? "bg-[var(--accent)] text-white shadow-xs"
                            : "text-[var(--foreground-secondary)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => fetchLayouts({ page: page + 1 })}
                    disabled={page >= totalPages || layoutsLoading}
                    className="btn-secondary !px-3 !py-1.5 text-sm"
                  >
                    Next
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] py-20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background-alt)]">
              <svg className="h-6 w-6 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <p className="mt-4 body">
              {layoutsLoading ? "Loading..." : "No layouts match your filters."}
            </p>
            {!layoutsLoading && (
              <button
                onClick={() => { setSearchCode(""); setSearchLocation(""); setStatusFilter("All"); setActiveFilter("All"); }}
                className="mt-3 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* Confirm delete modal */}
      {pendingDelete && (
        <ConfirmDeleteModal
          layout={pendingDelete}
          onClose={cancelDelete}
          onConfirm={confirmDelete}
          deleting={!!deletingId}
        />
      )}

      {/* Delete success toast */}
      {deleteSuccess && (
        <div className="fixed bottom-4 left-4 z-50 animate-slide-up rounded-lg border border-[var(--success)]/20 bg-[var(--surface)] px-4 py-3 text-sm text-[var(--success)] shadow-lg">
          <span className="flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              Deleted <strong className="font-semibold">{deleteSuccess}</strong>
            </span>
          </span>
        </div>
      )}

      {/* Delete error toast */}
      {deleteError && (
        <div className="fixed bottom-20 left-4 z-50 animate-slide-up rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-4 py-3 text-sm text-[var(--danger)] shadow-lg">
          <span className="flex items-center gap-2">
            <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <span>{deleteError}</span>
          </span>
        </div>
      )}

      {/* Import Layout Modal */}
      <ImportLayoutModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onSuccess={() => {
          // Refresh layouts after successful import
          refreshLayouts();
        }}
      />

      {/* Inline cell save error toast */}
      {cellSaveError && (
        <div className="fixed bottom-4 right-4 z-50 animate-slide-up rounded-lg border border-[var(--danger)]/15 bg-[var(--surface)] px-4 py-3 text-sm text-[var(--danger)] shadow-lg">
          {cellSaveError}
        </div>
      )}

      {/* Edit modal */}
      {editingLayout && (
        <EditLayoutModal
          layout={editingLayout}
          onClose={() => { setEditingLayout(null); setEditError(null); }}
          onSave={handleEditSave}
          saving={editSaving}
          error={editError}
        />
      )}

    </div>
  );
}
