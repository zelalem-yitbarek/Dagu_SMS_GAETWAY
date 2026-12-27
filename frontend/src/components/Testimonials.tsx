"use client";

import { motion } from "framer-motion";
import { Building2, Quote, type LucideIcon, Landmark, ShoppingBag, HeartPulse, GraduationCap, Truck } from "lucide-react";

type Testimonial = {
  quote: string;
  /** Person's name, once you have permission to show it */
  name?: string;
  role: string;
  organization: string;
  useCase: string;
  icon: LucideIcon;
  /**
   * true = example text. These cards show a "Sample" badge so placeholder quotes are never
   * mistaken for real customer feedback. Replace the text with a real, approved quote and
   * set this to false (or remove it).
   */
  sample?: boolean;
};

// TODO: replace these samples with real customer quotes (with the customer's permission)
const testimonials: Testimonial[] = [
  {
    quote:
      "We moved our login and transaction OTPs to Dagu and integration took an afternoon. Codes arrive within seconds, and the delivery reports show us exactly when one doesn't.",
    role: "Head of Digital Channels",
    organization: "Microfinance institution",
    useCase: "OTP & 2FA",
    icon: Landmark,
    sample: true,
  },
  {
    quote:
      "Order confirmations and delivery updates now go out automatically. Our support calls about \"where is my order\" dropped noticeably after the first month.",
    role: "Operations Manager",
    organization: "Online retailer",
    useCase: "Transactional alerts",
    icon: ShoppingBag,
    sample: true,
  },
  {
    quote:
      "Being able to send reminders in Amharic and Afaan Oromo made the biggest difference. Patients actually read them, and fewer appointments are missed.",
    role: "Patient Services Lead",
    organization: "Private clinic network",
    useCase: "Appointment reminders",
    icon: HeartPulse,
    sample: true,
  },
  {
    quote:
      "We send exam results and fee reminders to thousands of parents at once. Templates and contact groups save our admin team hours every term.",
    role: "Registrar",
    organization: "Private college",
    useCase: "Bulk messaging",
    icon: GraduationCap,
    sample: true,
  },
  {
    quote:
      "Drivers and customers get pickup codes and status updates by SMS, even on basic phones. It just works in places where app notifications don't.",
    role: "Product Manager",
    organization: "Logistics startup",
    useCase: "Status updates",
    icon: Truck,
    sample: true,
  },
  {
    quote:
      "Clear pricing, a dashboard our finance team understands, and a local team that answers when we call. That combination is why we stayed.",
    role: "IT Director",
    organization: "Insurance company",
    useCase: "Notifications",
    icon: Building2,
    sample: true,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function TestimonialCard({ t, hidden }: { t: Testimonial; hidden?: boolean }) {
  const Icon = t.icon;
  return (
    <figure
      aria-hidden={hidden}
      // Fixed width + right margin (not flex gap) keeps both copies exactly equal, so -50% loops seamlessly
      className="group/card relative mr-5 flex w-[300px] shrink-0 flex-col whitespace-normal rounded-2xl border border-gray-200 bg-white p-6 shadow-sm shadow-gray-900/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/[0.06] sm:w-[360px] md:p-7 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-800 dark:hover:shadow-black/30"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700 transition-colors group-hover/card:bg-green-600 group-hover/card:text-white dark:bg-green-900/30 dark:text-green-400">
          <Quote size={18} />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {t.useCase}
          </span>
          {t.sample && (
            <span
              title="Example text: replace with a real customer quote"
              className="rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
            >
              Sample
            </span>
          )}
        </div>
      </div>

      <blockquote className="mt-5 flex-1 text-[15px] leading-7 text-gray-700 dark:text-gray-300">
        &ldquo;{t.quote}&rdquo;
      </blockquote>

      <figcaption className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-600 to-emerald-500 text-white shadow-sm">
          <Icon size={20} />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900 dark:text-white">{t.name ?? t.role}</p>
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">
            {t.name ? `${t.role}, ${t.organization}` : t.organization}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-gray-50 py-24 transition-colors duration-300 md:py-28 dark:bg-gray-950"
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
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-green-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-green-700 shadow-sm backdrop-blur dark:border-green-900 dark:bg-gray-900/70 dark:text-green-400">
            Testimonials
          </span>
          <h2
            id="testimonials-heading"
            className="mt-5 text-3xl font-bold leading-tight tracking-tight text-gray-950 md:text-5xl dark:text-white"
          >
            What our{" "}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent dark:from-green-400 dark:to-emerald-300">
              customers
            </span>{" "}
            say
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            Teams across Ethiopia use Dagu to reach their customers by SMS.
          </p>
        </motion.div>

      </div>

      {/* One row, scrolling sideways: the cards appear twice so shifting by -50% loops seamlessly.
          Hovering or tabbing into a card pauses it; reduced-motion users get a scrollable row instead. */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease }}
        className="marquee-mask group w-full overflow-hidden py-3 motion-reduce:overflow-x-auto"
      >
        <div
          className="animate-marquee flex w-max items-stretch group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
          style={{ animationDuration: "60s" }}
        >
          {testimonials.map((t) => (
            <TestimonialCard key={`a-${t.role}-${t.organization}`} t={t} />
          ))}
          {testimonials.map((t) => (
            <TestimonialCard key={`b-${t.role}-${t.organization}`} t={t} hidden />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
