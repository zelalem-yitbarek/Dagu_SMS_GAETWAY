"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/components/AuthProvider";
import Logo from "../../public/Dagu_Final.png";
import LogoWhite from "../../public/Dagu_Final_White.png";

const links = [
  { href: "/", label: "Home" },
  { href: "/pricing", label: "Pricing" },
  { href: "/developers", label: "Developers" },
  { href: "/blogs", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-950";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { status, user, logout } = useAuth();
  const loggedIn = status === "authenticated" && user;

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  // Glass background + compact height once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the mobile menu is open: Escape closes it and the page behind doesn't scroll
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        isOpen
          ? // Solid while the mobile menu is open, so the dimmed page doesn't show through
            "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950"
          : scrolled
            ? "border-gray-200/70 bg-white/80 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl dark:border-gray-800/70 dark:bg-gray-950/80 dark:shadow-black/40"
            : "border-transparent bg-white dark:bg-gray-950"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div
          className={`flex items-center justify-between gap-4 transition-[height] duration-300 ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          {/* Logo */}
          <Link href="/" onClick={close} aria-label="Dagu home" className={`shrink-0 rounded-md ${focusRing}`}>
            {/* Green logo on light backgrounds, white logo in dark mode */}
            <Image src={Logo} alt="Dagu" priority className="h-[18px] w-auto dark:hidden" />
            <Image src={LogoWhite} alt="Dagu" priority className="hidden h-[18px] w-auto dark:block" />
          </Link>

          {/* Desktop links */}
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full border border-gray-200/80 bg-gray-50/80 p-1 dark:border-gray-800 dark:bg-gray-900/60">
              {links.map((l) => {
                const active = isActive(l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative block rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${focusRing} ${
                        active
                          ? "bg-white text-green-700 shadow-sm ring-1 ring-gray-200/80 dark:bg-gray-800 dark:text-green-400 dark:ring-gray-700"
                          : "text-gray-600 hover:bg-white/70 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800/60 dark:hover:text-white"
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {loggedIn ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-white ${focusRing}`}
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </Link>
                )}
                <span className="flex items-center gap-2 pl-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                  <span
                    aria-hidden
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-xs font-bold uppercase text-white"
                  >
                    {user.firstName[0]}
                    {user.lastName[0]}
                  </span>
                  <span className="max-w-32 truncate">{user.firstName}</span>
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 ${focusRing}`}
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rounded-full px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-white ${focusRing}`}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={`group inline-flex items-center gap-1.5 rounded-full bg-green-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-green-600/30 transition-all hover:bg-green-700 hover:shadow-md hover:shadow-green-600/30 ${focusRing}`}
                >
                  Get started
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile: theme toggle + menu button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsOpen((o) => !o)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800 ${focusRing}`}
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
            <motion.div
              key="panel"
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full border-b border-gray-200 bg-white px-4 pb-6 pt-3 shadow-xl md:hidden dark:border-gray-800 dark:bg-gray-950"
            >
              <nav aria-label="Main">
                <ul className="space-y-1">
                  {links.map((l) => {
                    const active = isActive(l.href);
                    return (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors ${focusRing} ${
                            active
                              ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                              : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                          }`}
                        >
                          {l.label}
                          {active && <span className="h-1.5 w-1.5 rounded-full bg-green-600 dark:bg-green-400" />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {loggedIn ? (
              <div className="mt-4 space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <p className="truncate px-1 text-sm text-gray-600 dark:text-gray-300">
                  Signed in as <span className="font-semibold text-gray-900 dark:text-white">{user.firstName} {user.lastName}</span>
                </p>
                <div className={`grid gap-3 ${user.role === "admin" ? "grid-cols-2" : "grid-cols-1"}`}>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={close}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800 ${focusRing}`}
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      logout();
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-green-600/30 transition-colors hover:bg-green-700 ${focusRing}`}
                  >
                    <LogOut size={16} />
                    Log out
                  </button>
                </div>
              </div>
              ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                <Link
                  href="/login"
                  onClick={close}
                  className={`rounded-full border border-gray-300 px-4 py-2.5 text-center text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-100 dark:hover:bg-gray-800 ${focusRing}`}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={close}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-green-600/30 transition-colors hover:bg-green-700 ${focusRing}`}
                >
                  Get started
                  <ArrowRight size={16} />
                </Link>
              </div>
              )}
            </motion.div>
        )}
      </AnimatePresence>
    </header>

    {/* Dims the page behind the mobile menu. Outside <header>, because the header's
        backdrop-blur would otherwise confine this fixed element to the header's box. */}
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={close}
          className="fixed inset-0 z-40 bg-gray-950/40 backdrop-blur-sm md:hidden"
        />
      )}
    </AnimatePresence>
    </>
  );
}
