// @ts-nocheck
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

// ── Confirm Delete Role Modal ─────────────────────────────
function ConfirmDeleteRoleModal({ role, onClose, onConfirm, deleting }) {
  if (!role) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content max-w-sm" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="relative flex items-center justify-center border-b border-[var(--border)] px-5 py-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-light)]">
            <svg className="h-6 w-6 text-[var(--danger)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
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
            Delete Role
          </h3>
          <p className="text-sm text-[var(--foreground-secondary)]">
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-[var(--foreground)]">{role.name}</strong>?
            <br />
            {role.userCount > 0 && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[var(--warning-light)] px-2 py-0.5 text-xs font-medium text-[var(--warning)]">
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                Assigned to {role.userCount} user{role.userCount !== 1 ? "s" : ""}
              </span>
            )}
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
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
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

// ── Permission icon by action ──
function getActionIcon(action) {
  switch (action) {
    case "create": return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    );
    case "read": return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
      </svg>
    );
    case "update": return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    );
    case "delete": return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
      </svg>
    );
    default: return (
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    );
  }
}

export default function AdminRolesPage() {
  const { user, hasPermission } = useAuth();
  const router = useRouter();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [pendingDeleteRole, setPendingDeleteRole] = useState(null);
  const [deletingRoleId, setDeletingRoleId] = useState(null);

  const canCreate = hasPermission("roles.create");
  const canUpdate = hasPermission("roles.update");
  const canDelete = hasPermission("roles.delete");

  const fetchData = useCallback(async () => {
    try {
      const [rolesRes, permsRes] = await Promise.all([
        fetch("/api/admin/roles"),
        fetch("/api/admin/permissions"),
      ]);
      if (rolesRes.ok) { const data = await rolesRes.json(); setRoles(data.roles || []); }
      if (permsRes.ok) { const data = await permsRes.json(); setPermissions(data.permissions || []); }
    } catch {
      setMessage({ type: "error", text: "Failed to fetch data" });
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { if (!user) { router.push("/login"); return; } fetchData(); }, [user, router, fetchData]);

  const openCreate = () => { setEditingRole(null); setFormName(""); setFormDesc(""); setSelectedPerms([]); setFormError(null); setShowModal(true); };
  const openEdit = (role) => { setEditingRole(role); setFormName(role.name); setFormDesc(role.description || ""); setSelectedPerms(role.permissions.map((p) => p.id)); setFormError(null); setShowModal(true); };

  const togglePermission = (permId) => setSelectedPerms((prev) => prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]);

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError(null);
    if (!formName.trim()) { setFormError("Role name is required"); return; }
    setSaving(true);
    try {
      const url = editingRole ? `/api/admin/roles/${editingRole.id}` : "/api/admin/roles";
      const method = editingRole ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: formName.trim(), description: formDesc.trim(), permissionIds: selectedPerms }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to ${editingRole ? "update" : "create"} role`);
      setMessage({ type: "success", text: `Role "${formName}" ${editingRole ? "updated" : "created"}` });
      setShowModal(false); fetchData();
    } catch (err) { setFormError(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!pendingDeleteRole || deletingRoleId) return;
    const role = pendingDeleteRole;
    if (role.isSystem) { setMessage({ type: "error", text: "Cannot delete system roles" }); setPendingDeleteRole(null); return; }
    setDeletingRoleId(role.id);
    try {
      const res = await fetch(`/api/admin/roles/${role.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete role");
      setMessage({ type: "success", text: `Role "${role.name}" deleted` });
      setPendingDeleteRole(null);
      fetchData();
    } catch (err) { setMessage({ type: "error", text: err.message }); }
    finally { setDeletingRoleId(null); }
  };

  if (!user) return null;

  const groupedPermissions = permissions.reduce((acc, p) => {
    if (!acc[p.resource]) acc[p.resource] = [];
    acc[p.resource].push(p);
    return acc;
  }, {});

  const selectedCount = selectedPerms.length;
  const totalCount = permissions.length;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between animate-fade-in">
          <div>
            <button onClick={() => router.push("/admin")} className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
              </svg>
              Admin
            </button>
            <h1 className="heading-1">Role Management</h1>
            <p className="body mt-1">{roles.length} role{roles.length !== 1 ? "s" : ""} configured</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {canCreate && (
              <button onClick={openCreate} className="btn-primary">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create Role
              </button>
            )}
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 animate-slide-up rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-[var(--success)]/15 bg-[var(--success-light)] text-[var(--success)]"
              : "border-[var(--danger)]/15 bg-[var(--danger-light)] text-[var(--danger)]"
          }`}>
            <div className="flex items-center justify-between">
              <span>{message.text}</span>
              <button onClick={() => setMessage(null)} className="ml-4 opacity-60 hover:opacity-100">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Roles List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (<div key={i} className="h-24 animate-pulse rounded-lg bg-[var(--background-alt)]" />))}
          </div>
        ) : roles.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--border)] py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background-alt)]">
              <svg className="h-6 w-6 text-[var(--foreground-tertiary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <p className="mt-3 body">No roles found</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {roles.map((role) => (
              <div key={role.id} className="card p-5 transition-all hover:border-[var(--accent)]/30">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="heading-3">{role.name}</h3>
                      {role.isSystem && (
                        <span className="badge bg-[var(--accent-light)] text-[var(--accent)]">
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                          </svg>
                          System
                        </span>
                      )}
                      <span className="badge bg-[var(--background-alt)] text-[var(--foreground-tertiary)]">
                        {role.userCount} user{role.userCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                    {role.description && <p className="body mt-1">{role.description}</p>}
                    {role.permissions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {role.permissions.map((perm) => (
                          <span key={perm.id} className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-light)] px-2 py-1 text-[11px] font-medium text-[var(--accent)]">
                            {getActionIcon(perm.action)}
                            {perm.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {canUpdate && (
                      <button onClick={() => openEdit(role)} className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)]" title="Edit role">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                    )}
                    {canDelete && !role.isSystem && (
                      <button onClick={() => setPendingDeleteRole(role)} className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--danger-light)] hover:text-[var(--danger)]" title="Delete role">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Delete Role Modal */}
      <ConfirmDeleteRoleModal
        role={pendingDeleteRole}
        onClose={() => { setPendingDeleteRole(null); setDeletingRoleId(null); }}
        onConfirm={handleDelete}
        deleting={!!deletingRoleId}
      />

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-content max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div>
                  <h3 className="heading-3">{editingRole ? "Edit Role" : "Create Role"}</h3>
                  <p className="body-small mt-0.5">
                    {editingRole ? `Update permissions for "${editingRole.name}"` : "Define a new role with custom permissions"}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
              <div className="space-y-5 p-6 overflow-y-auto">
                {/* Role Name & Description */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                      Role Name <span className="text-[var(--danger)]">*</span>
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. editor"
                      disabled={editingRole?.isSystem}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
                      Description
                    </label>
                    <input
                      type="text"
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder="What this role can do"
                      disabled={editingRole?.isSystem}
                      className="input"
                    />
                  </div>
                </div>

                {/* Form error */}
                {formError && (
                  <div className="rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-3.5 py-2.5 text-sm text-[var(--danger)]">
                    {formError}
                  </div>
                )}

                {/* Permissions section */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="text-sm font-medium text-[var(--foreground)]">
                      Permissions
                    </label>
                    <span className="text-xs text-[var(--foreground-tertiary)]">
                      {selectedCount} of {totalCount} selected
                    </span>
                  </div>

                  {/* Select all / Clear all */}
                  {Object.keys(groupedPermissions).length > 0 && (
                    <div className="mb-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedPerms(permissions.map(p => p.id))}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                          selectedCount === totalCount
                            ? "bg-[var(--accent-light)] text-[var(--accent)]"
                            : "text-[var(--foreground-tertiary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPerms([])}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                          selectedCount === 0
                            ? "bg-[var(--accent-light)] text-[var(--accent)]"
                            : "text-[var(--foreground-tertiary)] hover:text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        Clear All
                      </button>

                      {/* Progress bar */}
                      <div className="ml-auto flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--background-alt)]">
                          <div
                            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                            style={{ width: `${totalCount > 0 ? (selectedCount / totalCount) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(groupedPermissions).map(([resource, perms]) => {
                      const resourceSelected = perms.every((p) => selectedPerms.includes(p.id));
                      const resourceSome = perms.some((p) => selectedPerms.includes(p.id));
                      return (
                        <div
                          key={resource}
                          className={`rounded-lg border transition-all ${
                            resourceSelected
                              ? "border-[var(--accent)]/40 bg-[var(--accent-light)]"
                              : resourceSome
                                ? "border-[var(--accent)]/20 bg-[var(--accent-light)]/50"
                                : "border-[var(--border)] bg-[var(--background-alt)]"
                          } p-3`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground-tertiary)]">
                              {resource}
                            </h4>
                            <button
                              type="button"
                              onClick={() => {
                                if (resourceSelected) {
                                  setSelectedPerms((prev) => prev.filter((id) => !perms.map(p => p.id).includes(id)));
                                } else {
                                  setSelectedPerms((prev) => [...new Set([...prev, ...perms.map(p => p.id)])]);
                                }
                              }}
                              className="text-[10px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors"
                            >
                              {resourceSelected ? "Deselect all" : "Select all"}
                            </button>
                          </div>
                          <div className="space-y-1">
                            {perms.map((perm) => (
                              <label
                                key={perm.id}
                                className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm cursor-pointer transition-colors ${
                                  selectedPerms.includes(perm.id)
                                    ? "bg-[var(--surface-hover)] text-[var(--accent)] shadow-xs"
                                    : "text-[var(--foreground-secondary)] hover:bg-[var(--surface-hover)]"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedPerms.includes(perm.id)}
                                  onChange={() => togglePermission(perm.id)}
                                  className="h-4 w-4 rounded border-[var(--border)] text-[var(--accent)] focus:ring-[var(--accent)]"
                                />
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className={`shrink-0 ${selectedPerms.includes(perm.id) ? "text-[var(--accent)]" : "text-[var(--foreground-tertiary)]"}`}>
                                    {getActionIcon(perm.action)}
                                  </span>
                                  <span className="font-medium truncate">{perm.action}</span>
                                  {perm.description && (
                                    <span className="hidden lg:inline ml-1 text-xs text-[var(--foreground-tertiary)] truncate">
                                      — {perm.description}
                                    </span>
                                  )}
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-4 bg-[var(--background-alt)] shrink-0">
                <div className="flex items-center gap-2 text-xs text-[var(--foreground-tertiary)]">
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>Permissions define what this role can access</span>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? (
                      <span className="inline-flex items-center gap-2">
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Saving...
                      </span>
                    ) : editingRole ? "Save Changes" : "Create Role"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
