// ──────────────────────────────────────────────────────────
// LayoutFlow — ActiveBadge Component
// Reusable badge for displaying layout active/inactive status
// ──────────────────────────────────────────────────────────

'use client';

interface ActiveBadgeProps {
  isActive?: boolean;
  size?: 'sm' | 'default';
}

export default function ActiveBadge({ isActive, size = 'default' }: ActiveBadgeProps) {
  const active = isActive !== false; // default to true
  const sm = size === 'sm';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold leading-none ${
        active
          ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
          : 'bg-gray-100 text-gray-500 ring-1 ring-gray-200'
      } ${sm ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-xs'}`}
    >
      <span className={`relative flex ${sm ? 'h-1.5 w-1.5' : 'h-2 w-2'}`}>
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
            active ? 'bg-blue-500' : 'bg-gray-400'
          }`}
        />
        <span
          className={`relative inline-flex h-full w-full rounded-full ${
            active ? 'bg-blue-500' : 'bg-gray-400'
          }`}
        />
      </span>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
