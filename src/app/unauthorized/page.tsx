// @ts-nocheck
"use client";

import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4">
      <div className="mx-auto max-w-sm text-center animate-fade-in">
        {/* Lock icon */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--danger-light)] shadow-sm">
          <svg className="h-8 w-8 text-[var(--danger)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
            <circle cx="12" cy="16" r="1" />
            <line x1="12" y1="12" x2="12" y2="14" />
          </svg>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-[var(--foreground)]">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-[var(--foreground-secondary)]">
          You don&apos;t have the required permissions to access this page.
          If you believe this is a mistake, please contact your administrator.
        </p>

        <div className="mt-8">
          <Link
            href="/dashboard"
            className="btn-primary"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
