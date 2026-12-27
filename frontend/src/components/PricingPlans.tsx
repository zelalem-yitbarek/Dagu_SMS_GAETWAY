"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CircleCheck } from "lucide-react";

import { plans } from "@/lib/plans";
import telebirr from "../../public/Telebir.png";
import cbebirr from "../../public/CBE_bIRR.png";
import mpesa from "../../public/mpesa.png";

const ease = [0.22, 1, 0.36, 1] as const;

const paymentLogos = [
  { src: telebirr, alt: "telebirr" },
  { src: cbebirr, alt: "CBE Birr" },
  { src: mpesa, alt: "M-Pesa" },
];

/** The daily sending limit is the line that best tells the plans apart */
const dailyLimit = (features: readonly string[]) =>
  features.find((f) => /daily/i.test(f)) ?? features[0];

export default function PricingPlans() {
  // Start on the first paid plan, like the highlighted option in most pricing pickers
  const [selectedName, setSelectedName] = useState(plans[1]?.name ?? plans[0].name);
  const selected = plans.find((p) => p.name === selectedName) ?? plans[0];
  const isFree = selected.price.startsWith("0");

  return (
    <section
      id="pricing"
      className="relative isolate scroll-mt-20 overflow-hidden bg-gray-50 px-6 py-24 transition-colors duration-300 md:py-28 dark:bg-gray-950"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-20 -z-10 h-[420px] w-[420px] rounded-full bg-green-500/10 blur-3xl dark:bg-green-500/5"
      />

      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center rounded-full border border-green-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-green-700 shadow-sm backdrop-blur dark:border-green-900 dark:bg-gray-900/70 dark:text-green-400">
            Pricing
          </span>
          <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-gray-950 md:text-5xl dark:text-white">
            Simple plans.{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
              Start for free.
            </span>
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            Pick the plan that fits how much you send. Upgrade any time, and every
            price includes VAT.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-8">
          {/* What's included in the selected plan */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
            className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm md:p-10 dark:border-gray-800 dark:bg-gray-900"
          >
            <h3 className="text-lg font-semibold text-gray-950 dark:text-white">
              What&apos;s included in{" "}
              <span className="text-green-600 dark:text-green-400">{selected.name}</span>
            </h3>

            <AnimatePresence mode="wait">
              <motion.ul
                key={selected.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease }}
                className="mt-6 space-y-4"
                aria-live="polite"
              >
                {selected.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-[15px] text-gray-700 dark:text-gray-300">
                    <CircleCheck size={20} className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" />
                    {feature}
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </motion.div>

          {/* Plan picker */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.2, ease }}
            className="flex flex-col"
          >
            <fieldset className="space-y-4">
              <legend className="sr-only">Choose a plan</legend>

              {plans.map((plan) => {
                const checked = plan.name === selected.name;
                const free = plan.price.startsWith("0");

                return (
                  <label
                    key={plan.name}
                    className={`group flex cursor-pointer items-center gap-4 rounded-2xl border bg-white px-6 py-5 transition-all duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-green-600 dark:bg-gray-900 ${
                      checked
                        ? "border-green-600 shadow-lg shadow-green-900/[0.07] ring-1 ring-green-600 dark:border-green-500 dark:ring-green-500"
                        : "border-gray-200 hover:border-green-300 dark:border-gray-800 dark:hover:border-gray-700"
                    }`}
                  >
                    <input
                      type="radio"
                      name="plan"
                      value={plan.name}
                      checked={checked}
                      onChange={() => setSelectedName(plan.name)}
                      className="sr-only"
                    />

                    {/* Custom radio */}
                    <span
                      aria-hidden
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        checked ? "border-green-600 dark:border-green-500" : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full bg-green-600 transition-transform duration-200 dark:bg-green-500 ${
                          checked ? "scale-100" : "scale-0"
                        }`}
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-lg font-semibold text-gray-950 dark:text-white">{plan.name}</span>
                        {free && (
                          <span className="rounded-full bg-green-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            Free
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                        {dailyLimit(plan.features)}
                      </span>
                    </span>

                    <span className="shrink-0 text-right text-xl font-bold text-gray-950 tabular-nums md:text-2xl dark:text-white">
                      {plan.price}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {/* Payment methods + CTA */}
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500 dark:text-gray-400">Pay with</span>
                <ul className="flex items-center gap-3">
                  {paymentLogos.map((logo) => (
                    <li
                      key={logo.alt}
                      className="relative h-9 w-14 overflow-hidden rounded-md bg-white ring-1 ring-gray-200 dark:ring-gray-700"
                    >
                      <Image src={logo.src} alt={logo.alt} fill sizes="56px" className="object-contain p-1" />
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={isFree ? "/register" : "/pricing"}
                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-green-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
              >
                {isFree ? "Start for free" : `Choose ${selected.name}`}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
