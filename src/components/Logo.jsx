// ──────────────────────────────────────────────────────────
// LayoutFlow — SVG Logo Component
// Clean, modern, resolution-independent logo
// Variants: icon (header icon), full (login page), small
// ──────────────────────────────────────────────────────────

export default function Logo({ variant = "icon", className = "" }) {
  // Icon-only variant (for header / nav)
  if (variant === "icon") {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Background gradient */}
        <rect width="40" height="40" rx="10" fill="url(#logo-icon-gradient)" />
        {/* Layout grid icon */}
        <rect x="9" y="9" width="10" height="10" rx="1.5" fill="white" fillOpacity="0.9" />
        <rect x="21" y="9" width="10" height="10" rx="1.5" fill="white" fillOpacity="0.7" />
        <rect x="9" y="21" width="10" height="10" rx="1.5" fill="white" fillOpacity="0.7" />
        <rect x="21" y="21" width="10" height="10" rx="1.5" fill="white" fillOpacity="0.5" />
        {/* L letter */}
        <text x="11" y="16" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="bold" fill="white">L</text>
        <text x="23" y="28" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="bold" fill="white">F</text>
        {/* Gradient definition */}
        <defs>
          <linearGradient id="logo-icon-gradient" x1="0" y1="0" x2="40" y2="40">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // Full logo with text (for login page)
  if (variant === "full") {
    return (
      <svg
        viewBox="0 0 240 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        {/* Icon */}
        <rect width="50" height="50" rx="12" fill="url(#logo-full-gradient)" />
        <rect x="11" y="11" width="13" height="13" rx="1.5" fill="white" fillOpacity="0.9" />
        <rect x="26" y="11" width="13" height="13" rx="1.5" fill="white" fillOpacity="0.7" />
        <rect x="11" y="26" width="13" height="13" rx="1.5" fill="white" fillOpacity="0.7" />
        <rect x="26" y="26" width="13" height="13" rx="1.5" fill="white" fillOpacity="0.5" />
        {/* Text */}
        <text x="62" y="28" fontFamily="'Segoe UI', Arial, sans-serif" fontSize="22" fontWeight="700" fill="#1C1917" letterSpacing="-0.5">
          Layout
        </text>
        <text x="62" y="48" fontFamily="'Segoe UI', Arial, sans-serif" fontSize="14" fontWeight="500" fill="#6366F1" letterSpacing="2">
          FLOW
        </text>
        {/* Gradient definition */}
        <defs>
          <linearGradient id="logo-full-gradient" x1="0" y1="0" x2="50" y2="50">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>
      </svg>
    );
  }

  // Small icon variant (for admin panel)
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="28" height="28" rx="7" fill="url(#logo-sm-gradient)" />
      <rect x="6" y="6" width="7" height="7" rx="1" fill="white" fillOpacity="0.9" />
      <rect x="15" y="6" width="7" height="7" rx="1" fill="white" fillOpacity="0.7" />
      <rect x="6" y="15" width="7" height="7" rx="1" fill="white" fillOpacity="0.7" />
      <rect x="15" y="15" width="7" height="7" rx="1" fill="white" fillOpacity="0.5" />
      <defs>
        <linearGradient id="logo-sm-gradient" x1="0" y1="0" x2="28" y2="28">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
    </svg>
  );
}
