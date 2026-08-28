// @ts-nocheck
"use client";

import { useState, useEffect } from "react";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import StatusBadge from "@/components/StatusBadge";
import ActiveBadge from "@/components/ActiveBadge";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

// ── Layout Card ───────────────────────────────────────────
function LocationCard({ layout, onEdit }) {
  const isDone = layout.printingStatus === "done";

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

      {/* Glass shimmer overlay */}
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
        </div>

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
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--info-light)] text-[var(--info)]">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <span className="font-semibold text-[var(--foreground)]">{(layout.location && layout.location !== 'not_located') ? layout.location : <span className="text-[var(--foreground-tertiary)] italic">—</span>}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-light)] pt-3 text-xs">
          <div className="flex min-w-0 items-center gap-1.5 text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
            </svg>
            <span className="truncate" title={layout.lastUpdate}>{layout.lastUpdate}</span>
          </div>
          <span className="flex min-w-0 shrink-0 items-center gap-1.5 text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span className="max-w-[90px] truncate" title={layout.updatedBy}>{layout.updatedBy}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Layout Table ──────────────────────────────────────────
function LocationTable({ layouts }) {
  const headers = [
    { key: "productCode", label: "Product Code" },
    { key: "size", label: "Size" },
    { key: "location", label: "Location" },
    { key: "printingStatus", label: "Printing Status" },
    { key: "isActive", label: "Active" },
    { key: "lastUpdate", label: "Last Update" },
    { key: "updatedBy", label: "Updated By" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[var(--accent-light)] via-[var(--surface)] to-[var(--accent-light)]">
              <th className="w-1 px-0 py-0" />
              {headers.map(({ key, label }) => (
                <th
                  key={key}
                  className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-[var(--foreground-tertiary)]"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {layouts.map((layout, i) => {
              const isDone = layout.printingStatus === "done";
              return (
                <tr
                  key={layout.id}
                  className={`transition-all duration-150 ${
                    i % 2 === 0 ? "bg-[var(--surface)]" : "bg-[var(--background-alt)]"
                  } hover:bg-[var(--surface-hover)]`}
                >
                  {/* Status accent bar */}
                  <td className="w-1 !px-0 !py-0">
                    <div
                      className={`h-full w-1 ${
                        isDone
                          ? "bg-gradient-to-b from-emerald-400 to-emerald-500"
                          : "bg-gradient-to-b from-amber-400 to-amber-500"
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3.5 font-mono text-sm font-bold text-[var(--foreground)]">
                    {layout.productCode}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[var(--foreground-secondary)]">
                    {layout.size}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-[var(--foreground)]">
                    {(layout.location && layout.location !== 'not_located') ? layout.location : <span className="text-[var(--foreground-tertiary)] italic">—</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={layout.printingStatus} />
                  </td>
                  <td className="px-4 py-3.5">
                    <ActiveBadge isActive={layout.isActive} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-sm text-[var(--foreground-tertiary)]">
                    {layout.lastUpdate}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[var(--foreground-tertiary)]">
                    {layout.updatedBy}
                  </td>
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
      </div>
    </div>
  );
}

// ── Locations Page ────────────────────────────────────────
export default function LocationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [layouts, setLayouts] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("card");

  async function fetchLayouts() {
    if (!user) return;
    try {
      setFetchError(null);
      setPageLoading(true);
      const res = await fetch("/api/layouts?pageSize=1000");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to fetch layouts (${res.status})`);
      }
      setLayouts(data.layouts);
    } catch (err) {
      console.error("Failed to load layouts:", err);
      setFetchError(err.message);
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    fetchLayouts();
  }, [user]);

  // Filter to only layouts with a location assigned, then apply search
  const searchTerms = search
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  const locationLayouts = layouts.filter((l) => {
    // Must have a real location assigned (not empty)
    if (!l.location || l.location.trim().length === 0) return false;
    // Apply search if present
    if (searchTerms.length > 0) {
      const haystack = [
        l.productCode,
        l.location,
        l.size,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchTerms.some((term) => haystack.includes(term));
    }
    return true;
  });

  if (loading || pageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] shadow-sm">
            <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <span className="body">Loading locations...</span>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (fetchError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--danger-light)]">
            <svg className="h-6 w-6 text-[var(--danger)]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-[var(--danger)]">Failed to load locations</p>
          <button
            onClick={() => { setPageLoading(true); setFetchError(null); fetchLayouts(); }}
            className="text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ── Header ── */}
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-lg">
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
              LayoutFlow
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => router.push("/dashboard")}
              className="btn-secondary"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
              </svg>
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page title */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--info-light)] text-[var(--info)] shadow-xs">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <div>
              <h2 className="heading-1">Locations</h2>
              <p className="mt-1 body">
                {locationLayouts.length} layout{locationLayouts.length !== 1 ? "s" : ""} with assigned locations
              </p>
            </div>
          </div>

          {/* View toggle: cards / table */}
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
        </div>

        {/* ── Simple search bar for technicians ── */}
        <div className="relative mb-6">
          <svg
            className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--foreground-tertiary)]"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product code or location..."
            className="input h-12 !pl-12 !pr-4 text-base"
            autoFocus
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--foreground-tertiary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* ── Layouts: table or card view ── */}
        {locationLayouts.length > 0 ? (
          viewMode === "table" ? (
            <LocationTable layouts={locationLayouts} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {locationLayouts.map((layout) => (
                <LocationCard key={layout.id} layout={layout} />
              ))}
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] py-20">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background-alt)]">
              <svg className="h-6 w-6 text-[var(--foreground-tertiary)]" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <p className="mt-4 body">No layouts have locations assigned yet.</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-3 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
