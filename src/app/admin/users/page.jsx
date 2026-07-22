"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import UserForm from "@/components/UserForm";

export default function AdminUsersPage() {
  const { user, hasPermission } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [message, setMessage] = useState(null);

  const canCreate = hasPermission("users.create");
  const canUpdate = hasPermission("users.update");
  const canDelete = hasPermission("users.delete");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch {
      setMessage({ type: "error", text: "Failed to fetch users" });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/roles");
      if (res.ok) {
        const data = await res.json();
        setRoles(data.roles || []);
      }
    } catch {
      // Roles are optional for the form
    }
  }, []);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    fetchUsers();
    fetchRoles();
  }, [user, router, fetchUsers, fetchRoles]);

  const handleCreate = async (formData) => {
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to create user");
    setMessage({ type: "success", text: `User ${formData.displayName} created successfully` });
    setShowForm(false);
    fetchUsers();
  };

  const handleUpdate = async (formData) => {
    const res = await fetch(`/api/admin/users/${editingUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to update user");
    setMessage({ type: "success", text: `User ${formData.displayName} updated successfully` });
    setEditingUser(null);
    setShowForm(false);
    fetchUsers();
  };

  const handleDeactivate = async (userId, displayName) => {
    if (!window.confirm(`Deactivate user "${displayName}"? They will lose access immediately.`)) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      if (!res.ok) { const data = await res.json(); setMessage({ type: "error", text: data.error || "Failed to deactivate user" }); return; }
      setMessage({ type: "success", text: `User ${displayName} deactivated` });
      fetchUsers();
    } catch { setMessage({ type: "error", text: "Failed to deactivate user" }); }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="animate-fade-in">
            <button
              onClick={() => router.push("/admin")}
              className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
              </svg>
              Admin
            </button>
            <h1 className="heading-1">User Management</h1>
            <p className="body mt-1">{users.length} user{users.length !== 1 ? "s" : ""} registered</p>
          </div>
          {canCreate && (
            <button
              onClick={() => { setEditingUser(null); setShowForm(true); }}
              className="btn-primary"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add User
            </button>
          )}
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

        {/* User Form Modal */}
        {showForm && (
          <div className="modal-backdrop" onClick={() => { setShowForm(false); setEditingUser(null); }}>
            <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                <h3 className="heading-3">{editingUser ? "Edit User" : "Create User"}</h3>
                <button onClick={() => { setShowForm(false); setEditingUser(null); }} className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="p-5">
                <UserForm
                  user={editingUser}
                  roles={roles}
                  onSubmit={editingUser ? handleUpdate : handleCreate}
                  onCancel={() => { setShowForm(false); setEditingUser(null); }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Users Table */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-[var(--background-alt)]" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--border)] py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background-alt)]">
              <svg className="h-6 w-6 text-[var(--foreground-tertiary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
              </svg>
            </div>
            <p className="mt-3 body">No users found</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Roles</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  {(canUpdate || canDelete) && <th className="text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium text-[var(--foreground)]">
                      {u.displayName}
                      <span className="ml-1.5 text-xs text-[var(--foreground-tertiary)]">@{u.username}</span>
                    </td>
                    <td className="text-[var(--foreground-secondary)]">{u.email}</td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {u.roles?.length > 0 ? (
                          u.roles.map((role) => (
                            <span key={role.id} className="badge bg-[var(--accent-light)] text-[var(--accent)]">{role.name}</span>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--foreground-tertiary)]">No roles</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}>
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-[var(--foreground-tertiary)]">
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "Never"}
                    </td>
                    {(canUpdate || canDelete) && (
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {canUpdate && (
                            <button
                              onClick={() => { setEditingUser(u); setShowForm(true); }}
                              className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
                              title="Edit user"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                          )}
                          {canDelete && u.isActive && (
                            <button
                              onClick={() => handleDeactivate(u.id, u.displayName)}
                              className="rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--danger-light)] hover:text-[var(--danger)]"
                              title="Deactivate user"
                            >
                              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
