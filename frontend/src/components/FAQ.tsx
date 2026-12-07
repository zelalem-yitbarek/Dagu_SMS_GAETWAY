"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, ArrowRight, MessageCircleQuestion } from "lucide-react";

const faqs = [
  {
    question: "What is DAGU?",
    answer:
      "DAGU SMS Gateway is a secure and reliable platform that enables businesses and applications to send and receive SMS messages through a simple and powerful API.",
  },
  {
    question: "How fast are SMS messages delivered?",
    answer:
      "DAGU delivers messages within seconds using high-performance messaging routes, ensuring timely delivery for OTPs, alerts, and notifications.",
  },
  {
    question: "Does DAGU support OTP and verification messages?",
    answer:
      "Yes. DAGU is optimized for OTPs, two-factor authentication (2FA), account verification, password resets, and transaction notifications.",
  },
  {
    question: "Can I track message delivery status?",
    answer:
      "Yes. DAGU offers real-time delivery reports, allowing you to monitor message status, delivery success rates, and message history.",
  },
  {
    question: "Can I send bulk SMS messages?",
    answer:
      "Yes. DAGU supports bulk SMS campaigns, enabling you to send thousands of messages simultaneously to customers and users.",
  },
  {
    question: "Is API integration easy?",
    answer:
      "Absolutely. DAGU provides a developer-friendly REST API with comprehensive documentation, code examples, and support for multiple programming languages.",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="relative isolate scroll-mt-20 overflow-hidden bg-white px-6 py-24 transition-colors duration-300 md:py-28 dark:bg-gray-950"
    >
      {/* Soft brand glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-40 -z-10 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-green-500/10 blur-3xl dark:bg-green-500/5"
      />

      {/* Heading */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease }}
        className="mx-auto mb-14 max-w-3xl text-center"
      >
        <span className="inline-flex items-center rounded-full border border-green-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-green-700 shadow-sm backdrop-blur dark:border-green-900 dark:bg-gray-900/70 dark:text-green-400">
          FAQ
        </span>
        <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-gray-950 md:text-5xl dark:text-white">
          Frequently{" "}
          <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
            Asked
          </span>{" "}
          Questions
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
          Quick answers about sending SMS with DAGU.
        </p>
      </motion.div>

      {/* Accordion */}
      <div className="mx-auto max-w-3xl space-y-3">
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          const buttonId = `faq-button-${index}`;
          const panelId = `faq-panel-${index}`;

          return (
            <motion.div
              key={faq.question}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.05, ease }}
              className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                isOpen
                  ? "border-green-300 bg-white shadow-lg shadow-green-900/[0.06] dark:border-green-800 dark:bg-gray-900 dark:shadow-black/30"
                  : "border-gray-200 bg-white hover:border-green-200 hover:shadow-md hover:shadow-gray-900/[0.04] dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-gray-700"
              }`}
            >
              {/* Left accent bar when open */}
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-green-500 to-emerald-400 transition-opacity duration-300 ${
                  isOpen ? "opacity-100" : "opacity-0"
                }`}
              />

              <h3>
                <button
                  id={buttonId}
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center gap-4 px-6 py-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green-600 md:px-8"
                >
                  <span
                    className={`hidden w-6 shrink-0 font-mono text-sm font-medium transition-colors sm:block ${
                      isOpen ? "text-green-600 dark:text-green-400" : "text-gray-300 dark:text-gray-600"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="flex-1 text-base font-semibold text-gray-900 md:text-lg dark:text-white">
                    {faq.question}
                  </span>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen
                        ? "rotate-45 bg-green-600 text-white shadow-md shadow-green-600/30"
                        : "bg-green-50 text-green-600 ring-1 ring-inset ring-green-600/15 dark:bg-green-900/30 dark:text-green-400 dark:ring-green-400/20"
                    }`}
                  >
                    <Plus size={18} />
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-6 text-base leading-7 text-gray-600 sm:pl-16 md:pr-8 md:pl-[4.5rem] dark:text-gray-300">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Still have questions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease }}
        className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50/80 px-6 py-5 text-center sm:flex-row sm:text-left md:px-8 dark:border-gray-800 dark:bg-gray-900/40"
      >
        <div className="flex items-center gap-3">
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 sm:flex dark:bg-green-900/40 dark:text-green-400">
            <MessageCircleQuestion size={20} />
          </span>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">Still have questions?</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Our team is happy to help.</p>
          </div>
        </div>
        <Link
          href="/contact"
          className="group inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
        >
          Contact us
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </section>
  );
}
