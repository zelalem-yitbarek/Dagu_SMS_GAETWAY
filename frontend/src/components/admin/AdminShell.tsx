"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Building2,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FolderTree,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Map,
  MapPin,
  MapPinned,
  Menu,
  MessageSquare,
  Milestone,
  Newspaper,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/components/AuthProvider";
import Logo from "../../../public/Dagu_Final.png";
import LogoWhite from "../../../public/Dagu_Final_White.png";

type NavLink = { href: string; label: string; icon: LucideIcon; soon?: boolean };
type NavGroupItem = { label: string; icon: LucideIcon; base: string; children: NavLink[] };
type NavItem = NavLink | NavGroupItem;

const isGroup = (item: NavItem): item is NavGroupItem => "children" in item;

const nav: { title: string; items: NavItem[] }[] = [
  {
    title: "General",
    items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
      { href: "/admin/blog-categories", label: "Blog categories", icon: FolderTree },
    ],
  },
  {
    title: "Reference data",
    items: [
      {
        label: "Address",
        icon: MapPinned,
        base: "/admin/address",
        // Region > City > Sub-city > Woreda; woredas need a backend module first
        children: [
          { href: "/admin/address/regions", label: "Regions", icon: Map },
          { href: "/admin/address/cities", label: "Cities", icon: Building2 },
          { href: "/admin/address/sub-cities", label: "Sub-cities", icon: MapPin },
          { href: "/admin/address/woredas", label: "Woredas", icon: Milestone, soon: true },
        ],
      },
    ],
  },
  {
    // Placeholders for modules the backend doesn't have yet
    title: "Coming soon",
    items: [
      { href: "#users", label: "Users", icon: Users, soon: true },
      { href: "#messages", label: "Messages", icon: MessageSquare, soon: true },
      { href: "#payments", label: "Payments", icon: CreditCard, soon: true },
      { href: "#sender-names", label: "Sender names", icon: Tag, soon: true },
    ],
  },
];

/** Breadcrumb trail for each page, shown in the top bar */
const crumbs: Record<string, string[]> = {
  "/admin": ["Overview"],
  "/admin/blogs": ["Content", "Blogs"],
  "/admin/blog-categories": ["Content", "Blog categories"],
  "/admin/address/regions": ["Reference data", "Address", "Regions"],
  "/admin/address/cities": ["Reference data", "Address", "Cities"],
  "/admin/address/sub-cities": ["Reference data", "Address", "Sub-cities"],
};

const linkBase = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";
const linkIdle =
  "text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white";
const linkActive = "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400";

function SoonItem({ label, icon: Icon }: { label: string; icon: LucideIcon }) {
  return (
    <span
      aria-disabled="true"
      title="Coming soon"
      className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 dark:text-gray-600"
    >
      <Icon size={16} />
      {label}
      <span className="ml-auto rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-500">
        Soon
      </span>
    </span>
  );
}

function NavGroup({ item, onNavigate }: { item: NavGroupItem; onNavigate?: () => void }) {
  const pathname = usePathname();
  const inside = pathname.startsWith(item.base);
  const [open, setOpen] = useState(inside);
  const Icon = item.icon;
  const listId = `nav-${item.base.replace(/\W/g, "-")}`;

  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={listId}
        className={`${linkBase} w-full ${inside && !open ? linkActive : linkIdle}`}
      >
        <Icon size={16} />
        {item.label}
        <ChevronDown size={16} className={`ml-auto transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul id={listId} className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3 dark:border-gray-800">
          {item.children.map((child) => {
            if (child.soon) {
              return (
                <li key={child.label}>
                  <SoonItem label={child.label} icon={child.icon} />
                </li>
              );
            }
            const active = pathname === child.href;
            const ChildIcon = child.icon;
            return (
              <li key={child.label}>
                <Link
                  href={child.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`${linkBase} ${active ? linkActive : linkIdle}`}
                >
                  <ChildIcon size={16} />
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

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
              {group.items.map((item) => {
                if (isGroup(item)) {
                  return <NavGroup key={item.label} item={item} onNavigate={onNavigate} />;
                }
                if (item.soon) {
                  return (
                    <li key={item.label}>
                      <SoonItem label={item.label} icon={item.icon} />
                    </li>
                  );
                }
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`${linkBase} ${active ? linkActive : linkIdle}`}
                    >
                      <Icon size={16} />
                      {item.label}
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

/** Full-page message used while checking the session and for "admins only" */
function GateScreen({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="absolute right-6 top-6">
        <ThemeToggle />
      </div>
      {children}
    </div>
  );
}

/**
 * Only admins see the dashboard. Logged-out visitors are sent to the login page
 * (and come back here after logging in); signed-in non-admins get "Admins only".
 * The real protection is on the backend: every create / update / delete needs an
 * admin token, so this screen only keeps the UI honest.
 */
export default function AdminShell({ children }: { children: ReactNode }) {
  const { status, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // Set when the admin logs out here, so we go home instead of to the login page
  const leaving = useRef(false);

  useEffect(() => {
    if (status !== "guest" || leaving.current) return;
    toast.error("Please log in with an admin account to open the dashboard", { id: "admin-guard" });
    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  const signOut = () => {
    leaving.current = true;
    logout();
    router.replace("/");
  };

  if (status === "authenticated" && user?.role === "admin") {
    return (
      <Dashboard user={user} onLogout={signOut}>
        {children}
      </Dashboard>
    );
  }

  if (status === "authenticated" && user) {
    return (
      <GateScreen>
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-xl dark:border-gray-800 dark:bg-gray-900">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
            <ShieldAlert size={24} />
          </span>
          <h1 className="mt-4 text-xl font-bold">Admins only</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            You&apos;re signed in as <span className="font-semibold">{user.email}</span>, which doesn&apos;t
            have access to the admin dashboard.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <Home size={16} />
              Go home
            </Link>
            <button
              type="button"
              onClick={() => {
                leaving.current = true;
                logout();
                router.replace(`/login?next=${encodeURIComponent(pathname)}`);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <LogOut size={16} />
              Switch account
            </button>
          </div>
        </div>
      </GateScreen>
    );
  }

  // Still reading the saved session, or on the way to the login page
  return (
    <GateScreen>
      <p role="status" className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Loader2 size={18} className="animate-spin" />
        Checking your access...
      </p>
    </GateScreen>
  );
}

function Dashboard({
  user,
  onLogout,
  children,
}: {
  user: { firstName: string; lastName: string; email: string };
  onLogout: () => void;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const trail = crumbs[pathname] ?? ["Admin"];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">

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
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex items-center truncate text-sm text-gray-500 dark:text-gray-400">
              <li className="hidden sm:block">Admin</li>
              {trail.map((part, i) => {
                const last = i === trail.length - 1;
                return (
                  <li key={part} className={`flex items-center ${last ? "" : "hidden sm:flex"}`}>
                    <span className="mx-1.5 hidden text-gray-300 sm:inline dark:text-gray-600">/</span>
                    <span
                      aria-current={last ? "page" : undefined}
                      className={last ? "font-semibold text-gray-900 dark:text-white" : ""}
                    >
                      {part}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden items-center gap-2 sm:flex">
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-xs font-bold uppercase text-white"
              >
                {user.firstName[0]}
                {user.lastName[0]}
              </span>
              <div className="leading-tight">
                <p className="max-w-40 truncate text-sm font-semibold">
                  {user.firstName} {user.lastName}
                </p>
                <p className="flex items-center gap-1 text-xs text-green-700 dark:text-green-400">
                  <ShieldCheck size={12} />
                  Admin
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
