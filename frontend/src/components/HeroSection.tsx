"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageSquareText } from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const highlights = ["OTP & transactional", "Bulk campaigns", "Real-time delivery reports"];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#f3f3f3] px-6 pt-28 pb-24 dark:bg-gray-950">
      {/* Dotted grid, faded toward the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,rgba(0,0,0,0.08)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,#000_40%,transparent_100%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.07)_1px,transparent_1px)]"
      />

      {/* Soft brand glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-120px] -z-10 h-[460px] w-[860px] -translate-x-1/2 rounded-full bg-green-500/20 blur-3xl dark:bg-green-500/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-160px] right-[-120px] -z-10 h-[360px] w-[360px] rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/10"
      />

      <div className="relative mx-auto max-w-5xl text-center">
        {/* Badge */}
        <motion.div {...fadeUp(0)} className="mb-7 flex justify-center">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-green-200/80 bg-white/80 py-1.5 pr-4 pl-2 text-sm font-medium text-green-800 shadow-sm backdrop-blur dark:border-green-900 dark:bg-gray-900/70 dark:text-green-300">
            <span className="relative flex h-5 items-center rounded-full bg-green-600 px-2 text-[11px] font-semibold uppercase tracking-wide text-white">
              Live
            </span>
            Ethiopia&apos;s SMS gateway for businesses
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          {...fadeUp(0.1)}
          className="text-4xl font-bold leading-[1.1] tracking-tight text-gray-950 sm:text-5xl md:text-6xl dark:text-white"
        >
          Deliver{" "}
          <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
            SMS Messages
          </span>
          <br className="hidden sm:block" /> Instantly to Your{" "}
          <span className="relative inline-block whitespace-nowrap">
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
              Customers
            </span>
            {/* Hand-drawn underline */}
            <svg
              aria-hidden
              viewBox="0 0 300 12"
              preserveAspectRatio="none"
              className="absolute -bottom-2 left-0 h-3 w-full text-green-500/60 dark:text-green-400/50"
            >
              <motion.path
                d="M2 9 C 75 2, 150 2, 298 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 0.7, ease: "easeInOut" }}
              />
            </svg>
          </span>
        </motion.h1>

        {/* Supporting Text */}
        <motion.p
          {...fadeUp(0.2)}
          className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-gray-600 md:text-xl dark:text-gray-300"
        >
          Integrate our SMS API to send OTPs, notifications, and bulk messages
          at scale, with real-time delivery reports.
        </motion.p>

        {/* CTAs */}
        <motion.div
          {...fadeUp(0.3)}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
        >
          <Link
            href="/register"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-green-600/30 ring-1 ring-inset ring-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-xl hover:shadow-green-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 sm:w-auto"
          >
            Get Started
            <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <Link
            href="/pricing"
            className="inline-flex w-full items-center justify-center rounded-lg border border-gray-300 bg-white/80 px-8 py-3.5 text-base font-semibold text-gray-800 backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-green-600 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 sm:w-auto dark:border-gray-700 dark:bg-gray-900/70 dark:text-gray-200 dark:hover:border-green-500 dark:hover:text-green-400"
          >
            View Pricing
          </Link>
        </motion.div>

        {/* Highlights */}
        <motion.ul
          {...fadeUp(0.4)}
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-400"
        >
          {highlights.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-green-600 dark:text-green-400" />
              {item}
            </li>
          ))}
        </motion.ul>

        <motion.p {...fadeUp(0.5)} className="mt-4 text-sm text-gray-500 dark:text-gray-500">
          Start free with the Tester plan, upgrade when you grow.
        </motion.p>

        {/* Message preview card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-14 max-w-md"
        >
          <div className="rounded-2xl border border-gray-200 bg-white/90 p-5 text-left shadow-xl shadow-gray-900/5 backdrop-blur dark:border-gray-800 dark:bg-gray-900/80 dark:shadow-black/30">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400">
                <MessageSquareText size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">YourBrand</p>
                  <span className="text-xs text-gray-400">now</span>
                </div>
                <p className="truncate text-sm text-gray-600 dark:text-gray-300">
                  Your verification code is <span className="font-mono font-semibold tracking-wider">482 913</span>
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs dark:border-gray-800">
              <span className="text-gray-500 dark:text-gray-400">+251 9•• ••• •12</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-green-700 dark:text-green-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
                Delivered · 1.2s
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
