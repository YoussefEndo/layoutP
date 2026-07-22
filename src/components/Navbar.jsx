// ──────────────────────────────────────────────────────────
// LayoutFlow — Navbar Component
// Responsive navigation bar with user info, admin link, and logout
// ──────────────────────────────────────────────────────────

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, hasRole } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!user) return null;

  const isAdmin = hasRole("admin");

  const initials = user.displayName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <nav className="sticky top-0 z-50 border-b border-[#e6e3df] bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5"
        >
          <div className="relative h-7 w-7 overflow-hidden rounded-md bg-white shadow-xs">
            <Image
              src="/Motherson_transparent.png"
              alt="Motherson"
              fill
              className="object-contain p-0.5"
              sizes="28px"
            />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#1a1816]">
            LayoutFlow
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 sm:flex">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#6b6560] transition-colors hover:text-[#1a1816]"
          >
            Dashboard
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              className="text-sm font-medium text-[#6b6560] transition-colors hover:text-[#1a1816]"
            >
              Admin
            </Link>
          )}

          <div className="flex items-center gap-3 border-l border-[#e6e3df] pl-5">
            <div className="text-right text-xs leading-tight">
              <p className="font-medium text-[#1a1816]">{user.displayName}</p>
              <p className="text-[#9e9790]">{user.email}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eeedfc] text-xs font-semibold text-[#5b5bd7]">
              {initials}
            </div>
            <button
              onClick={logout}
              className="rounded-lg border border-[#e6e3df] bg-white px-2.5 py-1 text-xs font-medium text-[#6b6560] transition-all hover:bg-[#faf9f7] hover:text-[#1a1816]"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center justify-center rounded-lg p-2 text-[#6b6560] transition-colors hover:bg-[#faf9f7] sm:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-[#e6e3df] bg-white px-4 pb-4 animate-fade-in">
          <div className="flex flex-col gap-1 pt-3">
            <Link
              href="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#6b6560] transition-colors hover:bg-[#faf9f7] hover:text-[#1a1816]"
            >
              Dashboard
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#6b6560] transition-colors hover:bg-[#faf9f7] hover:text-[#1a1816]"
              >
                Admin
              </Link>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-[#f0eeeb] pt-3">
              <div className="text-xs">
                <p className="font-medium text-[#1a1816]">{user.displayName}</p>
                <p className="text-[#9e9790]">{user.email}</p>
              </div>
              <button
                onClick={() => { setMenuOpen(false); logout(); }}
                className="rounded-lg border border-[#e6e3df] bg-white px-2.5 py-1 text-xs font-medium text-[#6b6560] transition-all hover:bg-[#faf9f7]"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
