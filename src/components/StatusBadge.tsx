// ──────────────────────────────────────────────────────────
// LayoutFlow — StatusBadge Component
// Reusable badge for displaying layout printing status
// ──────────────────────────────────────────────────────────

'use client';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'default';
}

export default function StatusBadge({ status, size = 'default' }: StatusBadgeProps) {
  const isDone = status === 'done';
  const sm = size === 'sm';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold leading-none ${
        isDone
          ? 'bg-[var(--success-light)] text-[var(--success)] ring-1 ring-[var(--success)]/25'
          : 'bg-[var(--warning-light)] text-[var(--warning)] ring-1 ring-[var(--warning)]/25'
      } ${sm ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-xs'}`}
    >
      <span className={`relative flex ${sm ? 'h-1.5 w-1.5' : 'h-2 w-2'}`}>
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
            isDone ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
          }`}
        />
        <span
          className={`relative inline-flex h-full w-full rounded-full ${
            isDone ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'
          }`}
        />
      </span>
      {isDone ? 'Done' : 'Not Done'}
    </span>
  );
}
