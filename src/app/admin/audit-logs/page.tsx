// @ts-nocheck
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

function DetailsCell({ details }) {
  const [expanded, setExpanded] = useState(false);
  if (!details) return <span className="text-[var(--foreground-tertiary)]">—</span>;
  try {
    const parsed = typeof details === "string" ? JSON.parse(details) : details;
    const entries = Object.entries(parsed);
    if (entries.length === 0) return <span className="text-[var(--foreground-tertiary)]">—</span>;
    return (
      <div className="relative">
        <button onClick={() => setExpanded(!expanded)} className="text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] font-medium underline underline-offset-2">
          {expanded ? "Hide details" : `View ${entries.length} field(s)`}
        </button>
        {expanded && (
          <div className="mt-1 rounded-lg bg-[var(--background-alt)] p-2 text-xs font-mono text-[var(--foreground)] whitespace-pre-wrap border border-[var(--border)]">
            {JSON.stringify(parsed, null, 2)}
          </div>
        )}
      </div>
    );
  } catch {
    return <span className="text-xs text-[var(--foreground-secondary)]">{String(details).slice(0, 80)}</span>;
  }
}

function ActionBadge({ action }) {
  const colors = {
    login: "bg-[var(--success-light)] text-[var(--success)]",
    logout: "bg-[var(--background-alt)] text-[var(--foreground-secondary)]",
    "user.created": "bg-[var(--accent-light)] text-[var(--accent)]",
    "user.updated": "bg-[var(--accent-light)] text-[var(--accent)]",
    "user.deactivated": "bg-[var(--danger-light)] text-[var(--danger)]",
    "role.created": "bg-[var(--accent-light)] text-[var(--accent)]",
    "role.updated": "bg-[var(--accent-light)] text-[var(--accent)]",
    "role.deleted": "bg-[var(--danger-light)] text-[var(--danger)]",
    "layout.updated": "badge-warning",
    "layout.deleted": "bg-[var(--danger-light)] text-[var(--danger)]",
  };
  const colorClass = colors[action] || "bg-[var(--background-alt)] text-[var(--foreground-secondary)]";
  return (
    <span className={`badge ${colorClass}`}>{action}</span>
  );
}

export default function AuditLogsPage() {
  const { user, hasPermission } = useAuth();
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ actions: [], resources: [] });

  // Filter state
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchLogs = useCallback(async () => {
    if (!hasPermission("audit.read")) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      if (actionFilter) params.set("action", actionFilter);
      if (resourceFilter) params.set("resource", resourceFilter);
      if (searchQuery) params.set("search", searchQuery);
      if (dateFrom) params.set("from", dateFrom);
      if (dateTo) params.set("to", dateTo);

      const res = await fetch(`/api/admin/audit-logs?${params}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
        setPagination(data.pagination);
        if (data.filters) {
          setFilters(data.filters);
        }
      }
    } catch {
      // Silent fail
    } finally {
      setLoading(false);
    }
  }, [page, actionFilter, resourceFilter, searchQuery, dateFrom, dateTo, hasPermission]);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    if (!hasPermission("audit.read")) { router.push("/unauthorized"); return; }
  }, [user, hasPermission, router]);

  useEffect(() => {
    if (hasPermission("audit.read")) {
      fetchLogs();
    }
  }, [fetchLogs, hasPermission]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 animate-fade-in">
          <div className="flex items-start justify-between gap-4">
            <div>
              <button onClick={() => router.push("/admin")} className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                </svg>
                Admin
              </button>
              <h1 className="heading-1">Audit Logs</h1>
              <p className="body mt-1">Track who accessed the system and what actions they performed</p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--foreground-secondary)]">Action</label>
              <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setPage(1); }} className="input">
                <option value="">All actions</option>
                {filters.actions.map((a) => (<option key={a} value={a}>{a}</option>))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--foreground-secondary)]">Resource</label>
              <select value={resourceFilter} onChange={(e) => { setResourceFilter(e.target.value); setPage(1); }} className="input">
                <option value="">All resources</option>
                {filters.resources.map((r) => (<option key={r} value={r}>{r}</option>))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--foreground-secondary)]">Search</label>
              <input type="text" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }} placeholder="User, action, details..." className="input" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--foreground-secondary)]">From</label>
              <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="input" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--foreground-secondary)]">To</label>
              <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="input" />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (<div key={i} className="h-14 animate-pulse rounded-lg bg-[var(--background-alt)]" />))}
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--border)] py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background-alt)]">
              <svg className="h-6 w-6 text-[var(--foreground-tertiary)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <p className="mt-3 body">No audit logs found</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>Resource ID</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="whitespace-nowrap text-xs font-mono text-[var(--foreground-tertiary)]">{formatDate(log.createdAt)}</td>
                      <td className="whitespace-nowrap">
                        <span className="font-medium text-[var(--foreground)]">{log.userName || "System"}</span>
                        {log.user && <span className="text-xs text-[var(--foreground-tertiary)] ml-1">({log.user.email})</span>}
                      </td>
                      <td><ActionBadge action={log.action} /></td>
                      <td className="capitalize text-[var(--foreground-secondary)]">{log.resource}</td>
                      <td className="text-xs font-mono text-[var(--foreground-tertiary)]">{log.resourceId || "—"}</td>
                      <td className="max-w-xs"><DetailsCell details={log.details} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between">
              <span className="body-small">Page {pagination.page} of {pagination.totalPages} ({pagination.total} total entries)</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-secondary !py-1.5 !px-3">Previous</button>
                <button onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))} disabled={page >= pagination.totalPages} className="btn-secondary !py-1.5 !px-3">Next</button>
              </div>
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
