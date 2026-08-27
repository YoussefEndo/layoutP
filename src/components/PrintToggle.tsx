// ──────────────────────────────────────────────────────────
// LayoutFlow — PrintToggle Component
// Toggle button for marking layouts as printed / not done
// ──────────────────────────────────────────────────────────

'use client';

import { useState } from 'react';

interface PrintToggleProps {
  layoutId: number;
  productCode: string;
  currentStatus: string;
  onToggle: (productCode: string) => Promise<void>;
  size?: 'sm' | 'md' | 'lg';
}

export default function PrintToggle({
  layoutId,
  productCode,
  currentStatus,
  onToggle,
  size = 'md',
}: PrintToggleProps) {
  const [toggling, setToggling] = useState(false);

  const isDone = currentStatus === 'done';

  const sizeClasses: Record<string, string> = {
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3.5 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const handleClick = async () => {
    if (toggling) return;
    setToggling(true);

    try {
      await onToggle(productCode);
    } catch {
      // Error handled by parent
    } finally {
      setToggling(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={toggling}
      className={`relative inline-flex items-center gap-2 rounded-full font-medium transition-all ${
        sizeClasses[size] || sizeClasses.md
      } ${
        isDone
          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50'
          : 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50'
      } ${
        toggling ? 'cursor-wait opacity-70' : 'cursor-pointer'
      }`}
      title={isDone ? 'Mark as Not Done' : 'Mark as Done'}
    >
      {toggling ? (
        <svg
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 6 2 18 2 18 9" />
          <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
          <rect x="6" y="14" width="12" height="8" />
        </svg>
      )}
      {isDone ? 'Printed' : 'Not Done'}
    </button>
  );
}
