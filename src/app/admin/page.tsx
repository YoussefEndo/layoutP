// @ts-nocheck
"use client";

import { useState, useEffect } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

export default function AdminPage() {
  const { user, hasPermission } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ users: 0, layouts: 0, logs: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    async function fetchStats() {
      try {
        const [usersRes, layoutsRes, logsRes] = await Promise.all([
          fetch("/api/admin/users"),
          fetch("/api/layouts"),
          fetch("/api/admin/audit-logs?limit=1"),
        ]);

        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setStats((prev) => ({ ...prev, users: usersData.users?.length || 0 }));
        }
        if (layoutsRes.ok) {
          const layoutsData = await layoutsRes.json();
          setStats((prev) => ({ ...prev, layouts: layoutsData.pagination?.total || 0 }));
        }
        if (logsRes.ok) {
          const logsData = await logsRes.json();
          setStats((prev) => ({ ...prev, logs: logsData.pagination?.total || 0 }));
        }
      } catch {
        // Stats are non-critical
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [user, router]);

  if (!user) return null;

  const canManageUsers = hasPermission("users.read");
  const canManageRoles = hasPermission("roles.read");
  const canViewAudit = hasPermission("audit.read");
  const canImport = hasPermission("layouts.create");

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <button
            onClick={() => router.push("/dashboard")}
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Dashboard
          </button>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-[122px] shrink-0">
                <img
                  src="/Motherson_transparent.png"
                  alt="Motherson"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="heading-1">Admin Panel</h1>
                <p className="body">
                  Manage users, roles, permissions, and view audit logs
                </p>

              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)]">
                <svg className="h-5 w-5 text-[var(--accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <p className="body-small">Total Users</p>
                <p className="heading-2 mt-0.5">
                  {loading ? <span className="inline-block h-6 w-10 animate-pulse rounded bg-[var(--background-alt)]" /> : stats.users}
                </p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--success-light)]">
                <svg className="h-5 w-5 text-[var(--success)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                </svg>
              </div>
              <div>
                <p className="body-small">Total Layouts</p>
                <p className="heading-2 mt-0.5">
                  {loading ? <span className="inline-block h-6 w-10 animate-pulse rounded bg-[var(--background-alt)]" /> : stats.layouts}
                </p>
              </div>
            </div>
          </div>
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--warning-light)]">
                <svg className="h-5 w-5 text-[var(--warning)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div>
                <p className="body-small">Audit Entries</p>
                <p className="heading-2 mt-0.5">
                  {loading ? <span className="inline-block h-6 w-10 animate-pulse rounded bg-[var(--background-alt)]" /> : stats.logs}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {canManageUsers && (
            <Link
              href="/admin/users"
              className="card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/30"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)]">
                <svg className="h-5 w-5 text-[var(--accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 00-3-3.87" />
                  <path d="M16 3.13a4 4 0 010 7.75" />
                </svg>
              </div>
              <h3 className="heading-3">User Management</h3>
              <p className="body mt-1">Create, edit, and manage user accounts and role assignments</p>
            </Link>
          )}
          {canManageRoles && (
            <Link
              href="/admin/roles"
              className="card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/30"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)]">
                <svg className="h-5 w-5 text-[var(--accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="heading-3">Role Management</h3>
              <p className="body mt-1">Create and edit roles with granular permission assignments</p>
            </Link>
          )}
          {canViewAudit && (
            <Link
              href="/admin/audit-logs"
              className="card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/30"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--warning-light)]">
                <svg className="h-5 w-5 text-[var(--warning)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h3 className="heading-3">Audit Logs</h3>
              <p className="body mt-1">Track who accessed the system and what actions they performed</p>
            </Link>
          )}
          {canImport && (
            <Link
              href="/admin/import"
              className="card group p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/30"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--success-light)]">
                <svg className="h-5 w-5 text-[var(--success)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </div>
              <h3 className="heading-3">Import Layouts</h3>
              <p className="body mt-1">Import layout data from CSV or Excel files</p>
            </Link>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
