// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import PrintToggle from "@/components/PrintToggle";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

function LayoutDetailsInner() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code");

  const [layout, setLayout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [printError, setPrintError] = useState(null);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (!code) {
      setError("No product code specified");
      setLoading(false);
      return;
    }

    async function fetchLayout() {
      try {
        const res = await fetch(`/api/layouts/${encodeURIComponent(code)}`);
        if (!res.ok) {
          const data = await res.json();
          setError(data.error || "Layout not found");
          return;
        }
        const data = await res.json();
        setLayout(data.layout);
      } catch {
        setError("Failed to fetch layout details");
      } finally {
        setLoading(false);
      }
    }

    fetchLayout();
  }, [user, router, code]);

  const handlePrintToggle = async (productCode) => {
    setPrintError(null);
    try {
      const res = await fetch(`/api/layouts/${encodeURIComponent(productCode)}/print`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        setLayout((prev) => ({
          ...prev,
          printingStatus: data.layout.printingStatus,
        }));
      } else {
        const data = await res.json();
        setPrintError(data.error || "Failed to toggle printing status");
        setTimeout(() => setPrintError(null), 5000);
      }
    } catch {
      setPrintError("Network error — could not toggle printing status");
      setTimeout(() => setPrintError(null), 5000);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] shadow-sm">
          <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      </div>
    );
  }

  if (error || !layout) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--danger-light)]">
          <svg className="h-8 w-8 text-[var(--danger)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">{error || "Layout not found"}</h2>
        <button
          onClick={() => router.push("/dashboard")}
          className="btn-primary mt-4"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Print error toast */}
        {printError && (
          <div className="mb-4 animate-slide-up rounded-lg border border-[var(--danger)]/15 bg-[var(--danger-light)] px-4 py-3 text-sm text-[var(--danger)]">
            {printError}
          </div>
        )}

        {/* Top bar: theme toggle + back button */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to Dashboard
          </button>
          <ThemeToggle />
        </div>

        {/* Layout details card */}
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
          <div className="border-b border-[var(--border)] bg-[var(--accent-light)] px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
                  {layout.productCode}
                </h1>
                <p className="mt-1 text-sm text-[var(--foreground-secondary)]">Layout Details</p>
              </div>
              <PrintToggle
                productCode={layout.productCode}
                currentStatus={layout.printingStatus}
                onToggle={handlePrintToggle}
                size="md"
              />
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--background-alt)] p-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Size
              </label>
              <p className="text-base font-medium text-[var(--foreground)]">{layout.size}</p>
            </div>

            <div className="rounded-xl bg-[var(--background-alt)] p-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Location
              </label>
              <p className="text-base font-medium text-[var(--foreground)]">{(layout.location && layout.location !== 'not_located') ? layout.location : <span className="text-[var(--foreground-tertiary)] italic">—</span>}</p>
            </div>

            <div className="rounded-xl bg-[var(--background-alt)] p-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Printing Status
              </label>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                  layout.printingStatus === "done"
                    ? "bg-[var(--success-light)] text-[var(--success)]"
                    : "bg-[var(--warning-light)] text-[var(--warning)]"
                }`}
              >
                {layout.printingStatus === "done" ? "Done" : "Not Done"}
              </span>
            </div>

            <div className="rounded-xl bg-[var(--background-alt)] p-4">
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                Active Status
              </label>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                  layout.isActive !== false
                    ? "bg-blue-50 text-blue-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {layout.isActive !== false ? "Active" : "Inactive"}
              </span>
            </div>

            {layout.createdAt && (
              <div className="rounded-xl bg-[var(--background-alt)] p-4">
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                  Created
                </label>
                <p className="text-base font-medium text-[var(--foreground)]">
                  {new Date(layout.createdAt).toLocaleString()}
                </p>
              </div>
            )}

            {layout.updatedAt && (
              <div className="rounded-xl bg-[var(--background-alt)] p-4">
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                  Last Updated
                </label>
                <p className="text-base font-medium text-[var(--foreground)]">
                  {new Date(layout.updatedAt).toLocaleString()}
                </p>
              </div>
            )}

            {layout.createdBy?.displayName && (
              <div className="rounded-xl bg-[var(--background-alt)] p-4">
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                  Created By
                </label>
                <p className="text-base font-medium text-[var(--foreground)]">
                  {layout.createdBy.displayName}
                </p>
              </div>
            )}

            {layout.updatedBy?.displayName && (
              <div className="rounded-xl bg-[var(--background-alt)] p-4">
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[var(--foreground-tertiary)]">
                  Updated By
                </label>
                <p className="text-base font-medium text-[var(--foreground)]">
                  {layout.updatedBy.displayName}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function LayoutDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
          <div className="flex items-center gap-3 text-[var(--foreground-tertiary)]">
            <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="text-sm">Loading...</span>
          </div>
        </div>
      }
    >
      <LayoutDetailsInner />
    </Suspense>
  );
}
