"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StorageBanner } from "./StorageBanner";

const NAV = [
  { href: "/", label: "Pay insights" },
  { href: "/employees", label: "Employees" },
  { href: "/employees/new", label: "Add employee" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-[#1c2b3a] text-[#f4f1ea]">
        <div className="px-4 py-4 lg:px-6 lg:py-6">
          <p className="text-xs uppercase tracking-[0.24em] text-[#c9b89a]">ACME HR</p>
          <h1 className="mt-1 text-xl font-semibold lg:mt-2">Salary desk</h1>
          <p className="mt-2 hidden text-sm text-[#d5dbe3] lg:block">
            Replace the spreadsheet. Answer how ACME pays people.
          </p>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-3 lg:flex-col lg:pb-4">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm ${
                  active ? "bg-[#f4f1ea] text-[#1c2b3a]" : "text-[#f4f1ea] hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <StorageBanner />
        {children}
      </div>
    </div>
  );
}
