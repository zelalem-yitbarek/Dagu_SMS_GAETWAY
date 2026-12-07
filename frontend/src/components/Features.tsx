"use client";

import { motion } from "framer-motion";
import {
  Rocket,
  PlugZap,
  BarChart3,
  Wallet,
  FileText,
  Languages,
  RotateCcw,
  LayoutDashboard,
} from "lucide-react";

const features = [
  {
    title: "Instant SMS Delivery",
    description: "Deliver SMS instantly for OTPs, notifications, and alerts.",
    icon: Rocket,
  },
  {
    title: "Easy API Integration",
    description: "Integrate quickly using REST APIs and clear documentation.",
    icon: PlugZap,
  },
  {
    title: "Real-Time Reports",
    description: "Track delivery reports, message history, and analytics.",
    icon: BarChart3,
  },
  {
    title: "Flexible Billing",
    description: "Choose prepaid, postpaid, or pay-as-you-go pricing.",
    icon: Wallet,
  },
  {
    title: "Message Templates",
    description: "Create reusable templates for OTPs and notifications.",
    icon: FileText,
  },
  {
    title: "Unicode Support",
    description: "Send messages in Amharic, Afaan Oromo, Arabic, and more.",
    icon: Languages,
  },
  {
    title: "Automatic Retry",
    description: "Retry failed deliveries automatically for better success.",
    icon: RotateCcw,
  },
  {
    title: "Analytics Dashboard",
    description: "Monitor usage trends and delivery performance in real time.",
    icon: LayoutDashboard,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function FeatureSection() {
  return (
    <section
      id="features"
      className="relative isolate w-full scroll-mt-20 overflow-hidden bg-gray-50 py-24 transition-colors duration-300 md:py-28 dark:bg-gray-950"
    >
      {/* Soft brand glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-green-500/10 blur-3xl dark:bg-green-500/5"
      />

      <div className="mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease }}
          className="mb-16 text-center"
        >
          <span className="inline-flex items-center rounded-full border border-green-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-green-700 shadow-sm backdrop-blur dark:border-green-900 dark:bg-gray-900/70 dark:text-green-400">
            Features
          </span>
          <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-gray-950 md:text-5xl dark:text-white">
            Everything you need for{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
              SMS
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            Send, manage, and monitor every message from one reliable platform.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: (index % 4) * 0.08, ease }}
                className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm shadow-gray-900/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/[0.06] dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-800 dark:hover:shadow-black/30"
              >
                {/* Top accent line on hover */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-green-600 to-emerald-400 transition-transform duration-500 group-hover:scale-x-100"
                />
                {/* Corner glow on hover */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-green-400/0 blur-2xl transition-colors duration-500 group-hover:bg-green-400/15"
                />

                <div className="relative flex items-start justify-between">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 ring-1 ring-inset ring-green-600/15 transition-all duration-300 group-hover:bg-green-600 group-hover:shadow-lg group-hover:shadow-green-600/30 group-hover:ring-green-600 dark:bg-green-900/30 dark:ring-green-400/20">
                    <Icon
                      size={22}
                      strokeWidth={2}
                      className="text-green-600 transition-colors duration-300 group-hover:text-white dark:text-green-400 dark:group-hover:text-white"
                    />
                  </div>
                  <span className="font-mono text-xs font-medium text-gray-300 transition-colors group-hover:text-green-500 dark:text-gray-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="relative mt-5 text-lg font-semibold text-gray-950 dark:text-white">
                  {feature.title}
                </h3>

                <p className="relative mt-2 text-[15px] leading-6 text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
