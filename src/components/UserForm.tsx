// ──────────────────────────────────────────────────────────
// LayoutFlow — UserForm Component
// Form for creating and editing users with role selection
// ──────────────────────────────────────────────────────────

'use client';

import { useState, useEffect, type FormEvent } from 'react';

interface UserRole {
  id: number;
  name: string;
  description?: string;
}

interface UserData {
  email?: string;
  username?: string;
  displayName?: string;
  roles?: UserRole[];
}

interface UserFormData {
  email: string;
  username: string;
  displayName: string;
  password: string;
  selectedRoles: number[];
}

interface UserFormProps {
  user?: UserData | null;
  roles?: UserRole[];
  onSubmit: (data: {
    email: string;
    username: string;
    displayName: string;
    password: string;
    roles: number[];
  }) => Promise<void>;
  onCancel?: () => void;
}

export default function UserForm({ user, roles, onSubmit, onCancel }: UserFormProps) {
  const [formData, setFormData] = useState<UserFormData>({
    email: '',
    username: '',
    displayName: '',
    password: '',
    selectedRoles: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isEditing = !!user;

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email || '',
        username: user.username || '',
        displayName: user.displayName || '',
        password: '',
        selectedRoles: user.roles?.map((r) => r.id) || [],
      });
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic validation
    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }
    if (!isEditing && !formData.password.trim()) {
      setError('Password is required for new users');
      return;
    }
    if (!isEditing && formData.password.trim().length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!formData.displayName.trim()) {
      setError('Display name is required');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        email: formData.email.trim(),
        username: formData.username.trim() || formData.email.split('@')[0],
        displayName: formData.displayName.trim(),
        password: formData.password,
        roles: formData.selectedRoles,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRole = (roleId: number) => {
    setFormData((prev) => ({
      ...prev,
      selectedRoles: prev.selectedRoles.includes(roleId)
        ? prev.selectedRoles.filter((id) => id !== roleId)
        : [...prev.selectedRoles, roleId],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-3.5 py-2.5 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Email */}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
            Email <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="user@example.com"
            className="input"
            required={!isEditing}
          />
        </div>

        {/* Username */}
        <div>
          <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
            Username
          </label>
          <input
            id="username"
            type="text"
            value={formData.username}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, username: e.target.value }))
            }
            placeholder="Auto-generated from email if empty"
            className="input"
          />
        </div>
      </div>

      {/* Display Name */}
      <div>
        <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
          Display Name <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="displayName"
          type="text"
          value={formData.displayName}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, displayName: e.target.value }))
          }
          placeholder="John Doe"
          className="input"
          required
        />
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[var(--foreground)]">
          Password {!isEditing && <span className="text-[var(--danger)]">*</span>}
          {isEditing && (
            <span className="ml-2 text-xs text-[var(--foreground-tertiary)]">(leave blank to keep current)</span>
          )}
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, password: e.target.value }))
            }
            placeholder={isEditing ? 'New password (optional)' : 'Min. 8 characters'}
            className="input pr-10"
            required={!isEditing}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--foreground)]"
            tabIndex={-1}
          >
            {showPassword ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Roles */}
      {roles && roles.length > 0 && (
        <div>
          <label className="mb-2 block text-sm font-medium text-[var(--foreground)]">
            Roles
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {roles.map((role) => {
              const isSelected = formData.selectedRoles.includes(role.id);
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => toggleRole(role.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--foreground-secondary)] hover:border-[var(--accent)]/30 hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--border)] bg-[var(--surface)]'
                  }`}>
                    {isSelected && (
                      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </div>
                  <span>{role.name}</span>
                  {role.description && (
                    <span className="ml-auto text-xs text-[var(--foreground-tertiary)]">
                      {role.description}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {isEditing ? 'Saving...' : 'Creating...'}
            </span>
          ) : isEditing ? (
            'Save Changes'
          ) : (
            'Create User'
          )}
        </button>
      </div>
    </form>
  );
}
