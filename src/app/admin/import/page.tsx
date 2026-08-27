// @ts-nocheck
"use client";

import { useEffect } from "react";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ImportLayoutModal from "@/components/ImportLayoutModal";
import ThemeToggle from "@/components/ThemeToggle";
import Footer from "@/components/Footer";

export default function ImportPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 animate-fade-in">
          <button
            onClick={() => router.push("/admin")}
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--foreground-tertiary)] transition-colors hover:text-[var(--accent)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
            </svg>
            Admin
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
                <h1 className="heading-1">Import Layouts</h1>
                <p className="body mt-1">
                  Upload CSV or Excel files to import layout data
                </p>

              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* Import Modal (full-width card style) */}
        <div className="card">
          <ImportLayoutModal
            isOpen={true}
            onClose={() => router.push("/admin")}
            standalone={true}
          />
        </div>
      </div>

      <Footer />
    </div>
  );
}
