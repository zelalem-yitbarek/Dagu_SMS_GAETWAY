"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Code, Wallet } from "lucide-react";

const cards = [
  {
    icon: Wallet,
    title: "Always know what you spend",
    description:
      "No hidden charges or surprises. Flexible plans for businesses of every size, including enterprise messaging.",
    href: "/pricing",
    cta: "See our pricing",
  },
  {
    icon: Code,
    title: "Start your integration",
    description:
      "Connect to the Dagu SMS API with a few lines of Node.js. Get your messaging running in minutes.",
    href: "/developers",
    cta: "Read the docs",
  },
];

export default function CTASection() {
  return (
    <section className="bg-white px-6 py-24 transition-colors duration-300 dark:bg-gray-950">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 via-green-700 to-green-900 px-6 py-14 shadow-2xl shadow-green-900/20 md:px-12 md:py-16 dark:from-green-800 dark:via-green-900 dark:to-gray-900"
      >
        {/* Decorative background */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-green-400/30 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
          {/* Left: message + actions */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-200">
              Get started
            </p>

            <h2 className="mt-3 text-3xl font-bold leading-tight text-white md:text-5xl">
              Ready to get started?
            </h2>

            <p className="mt-5 max-w-lg text-lg leading-8 text-green-50/90">
              Empower your business with Dagu&apos;s SMS Gateway. Reach customers
              instantly, send bulk SMS campaigns, and manage all your
              communication in one place.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/register"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3 text-base font-semibold text-green-700 shadow-lg transition hover:bg-green-50"
              >
                Create an account
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-white/40 px-7 py-3 text-base font-semibold text-white transition hover:border-white hover:bg-white/10"
              >
                Contact sales
              </Link>
            </div>
          </div>

          {/* Right: glass cards */}
          <div className="grid gap-5 sm:grid-cols-2">
            {cards.map(({ icon: Icon, title, description, href, cta }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.15 }}
              >
                <Link
                  href={href}
                  className="group flex h-full flex-col rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/15"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white text-green-700 shadow-md">
                    <Icon size={22} />
                  </div>

                  <h3 className="text-lg font-semibold text-white">{title}</h3>

                  <p className="mt-2 flex-1 text-[15px] leading-6 text-green-50/80">
                    {description}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                    {cta}
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
