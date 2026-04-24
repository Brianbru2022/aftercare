"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/defects", label: "Home" },
  { href: "/cases", label: "Developments" },
  { href: "/contractors", label: "Tasks" },
  { href: "/settings", label: "Reports" },
  { href: "/admin", label: "Admin" },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-[var(--border)] bg-[linear-gradient(180deg,#0e7d80_0%,#0a6d71_100%)] text-white shadow-[0_6px_18px_rgba(10,57,69,0.14)]">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-6 py-3 md:px-8">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/14 text-xs font-bold tracking-[0.12em]">AC</span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70">Aftercare</p>
              <p className="text-sm font-semibold">Operational Hub</p>
            </div>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                    active ? "bg-white !text-[#0b7d80]" : "text-white/84 hover:bg-white/12 hover:text-white"
                  }`}
                  style={active ? { color: "#0b7d80" } : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden rounded-md border border-white/18 bg-white/10 px-3 py-2 text-[11px] font-medium text-white/84 md:block">
            Local review mode
          </div>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/18 bg-white/10 text-lg leading-none text-white/88"
            aria-label="Search"
          >
            ⌕
          </button>
        </div>
      </div>
    </header>
  );
}
