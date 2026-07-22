"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

// ── Reused StatusBadge ────────────────────────────────────
function StatusBadge({ status, size = "default" }) {
  const isDone = status === "done";
  const sm = size === "sm";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold leading-none ${
        isDone
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
          : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
      } ${sm ? "px-2 py-1 text-[10px]" : "px-2.5 py-1.5 text-xs"}`}
    >
      <span className={`relative flex ${sm ? "h-1.5 w-1.5" : "h-2 w-2"}`}>
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
            isDone ? "bg-emerald-400" : "bg-amber-400"
          }`}
        />
        <span
          className={`relative inline-flex h-full w-full rounded-full ${
            isDone ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
      </span>
      {isDone ? "Done" : "Not Done"}
    </span>
  );
}

// ── Layout Card ───────────────────────────────────────────
function LocationCard({ layout, onEdit }) {
  const isDone = layout.printingStatus === "done";

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border bg-white transition-all duration-300 ${
        isDone
          ? "border-emerald-200/60 shadow-sm shadow-emerald-200/20 hover:border-emerald-300/60 hover:shadow-lg hover:shadow-emerald-200/30"
          : "border-amber-200/60 shadow-sm shadow-amber-200/20 hover:border-amber-300/60 hover:shadow-lg hover:shadow-amber-200/30"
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
      <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Content */}
      <div className="relative p-4">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h3 className="font-mono text-sm font-bold tracking-tight text-[var(--foreground)]">
            {layout.productCode}
          </h3>
          <StatusBadge status={layout.printingStatus} size="sm" />
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-6 w-6 items-center justify-center rounded-md ${
              isDone ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
            }`}>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
              </svg>
            </div>
            <span className="font-medium text-[var(--foreground)]">{layout.size}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 text-blue-600">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
            <span className="font-semibold text-[var(--foreground)]">{layout.location}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-light)] pt-3 text-xs">
          <div className="flex items-center gap-1.5 text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
            </svg>
            <span>{layout.lastUpdate}</span>
          </div>
          <span className="flex items-center gap-1.5 text-[var(--foreground-tertiary)]">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span>{layout.updatedBy}</span>
          </span>
        </div>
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

  async function fetchLayouts() {
    if (!user) return;
    try {
      setFetchError(null);
      setPageLoading(true);
      const res = await fetch("/api/layouts");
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
    // Must have a location assigned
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
      <header className="border-b border-[var(--border)] bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 overflow-hidden rounded-lg bg-white shadow-xs">
              <Image
                src="/Motherson_transparent.png"
                alt="Motherson"
                fill
                className="object-contain p-0.5"
                sizes="36px"
              />
            </div>
            <h1 className="text-base font-bold tracking-tight text-[var(--foreground)]">
              LayoutFlow
            </h1>
          </div>

          {/* Back to Dashboard */}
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
      </header>

      {/* ── Main content ── */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page title */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shadow-xs">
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

        {/* ── Layouts grid ── */}
        {locationLayouts.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {locationLayouts.map((layout) => (
              <LocationCard key={layout.id} layout={layout} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-white py-20">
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
    </div>
  );
}
