"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Toaster } from "react-hot-toast";
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  MapPinned,
  Menu,
  MessageSquare,
  Newspaper,
  ShieldAlert,
  Tag,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";
import Logo from "../../../public/Dagu_Final.png";
import LogoWhite from "../../../public/Dagu_Final_White.png";

type NavItem = { href: string; label: string; icon: LucideIcon; soon?: boolean };

const nav: { title: string; items: NavItem[] }[] = [
  {
    title: "General",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }],
  },
  {
    title: "Manage",
    items: [
      { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
      { href: "/admin/regions", label: "Regions", icon: MapPinned },
    ],
  },
  {
    // Placeholders for modules the backend doesn't have yet
    title: "Coming soon",
    items: [
      { href: "#", label: "Users", icon: Users, soon: true },
      { href: "#", label: "Messages", icon: MessageSquare, soon: true },
      { href: "#", label: "Payments", icon: CreditCard, soon: true },
      { href: "#", label: "Sender names", icon: Tag, soon: true },
    ],
  },
];

const titles: Record<string, string> = {
  "/admin": "Overview",
  "/admin/blogs": "Blogs",
  "/admin/regions": "Regions",
};

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-gray-200 px-6 dark:border-gray-800">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3">
          <Image src={Logo} alt="Dagu" className="h-4 w-auto dark:hidden" priority />
          <Image src={LogoWhite} alt="Dagu" className="hidden h-4 w-auto dark:block" priority />
          <span className="rounded-md bg-green-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Admin
          </span>
        </Link>
      </div>

      <nav aria-label="Admin" className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {nav.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-500">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map(({ href, label, icon: Icon, soon }) => {
                if (soon) {
                  return (
                    <li key={label}>
                      <span
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-[15px] text-gray-400 dark:text-gray-600"
                      >
                        <Icon size={18} />
                        {label}
                        <span className="ml-auto rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-500">
                          Soon
                        </span>
                      </span>
                    </li>
                  );
                }
                const active = pathname === href;
                return (
                  <li key={label}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors ${
                        active
                          ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-gray-200 p-4 dark:border-gray-800">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
        >
          <ExternalLink size={16} />
          View website
        </Link>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const title = titles[pathname] ?? "Admin";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Toaster
        position="top-right"
        toastOptions={{
          className: "!bg-white !text-gray-900 dark:!bg-gray-800 dark:!text-white !text-sm !shadow-lg",
        }}
      />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-gray-200 bg-white lg:block dark:border-gray-800 dark:bg-gray-900">
        <Sidebar />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-gray-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl dark:bg-gray-900">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X size={20} />
            </button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white/80 px-4 backdrop-blur-md sm:px-6 dark:border-gray-800 dark:bg-gray-900/80">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 lg:hidden dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <Menu size={22} />
          </button>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Admin <span className="mx-1.5 text-gray-300 dark:text-gray-600">/</span>
            <span className="font-semibold text-gray-900 dark:text-white">{title}</span>
          </p>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
          </div>
        </header>

        {/* No auth yet: make that visible */}
        <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 sm:px-6 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" />
          <p>
            <strong>No login yet:</strong> anyone with this link can make changes. Add admin
            authentication before sharing it.
          </p>
        </div>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
