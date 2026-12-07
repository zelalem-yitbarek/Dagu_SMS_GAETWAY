'use client';

import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import { Users, Building2, ShoppingCart, MessageSquareText } from 'lucide-react';

const stats = [
  { value: 1000, label: 'Users', icon: Users },
  { value: 1000, label: 'Organizations', icon: Building2 },
  { value: 1000, label: 'Purchases', icon: ShoppingCart },
  { value: 1000, label: 'SMS Sent', icon: MessageSquareText },
];

export default function StatsCounter() {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  return (
    <section
      ref={ref}
      aria-label="Dagu in numbers"
      className="relative isolate overflow-hidden bg-gradient-to-br from-green-700 via-green-600 to-emerald-600 py-20 transition-colors duration-300 dark:from-green-950 dark:via-green-900 dark:to-emerald-900"
    >
      {/* Dotted texture, faded toward the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,#000_30%,transparent_100%)]"
      />
      {/* Soft light glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                style={{ transitionDelay: `${index * 90}ms` }}
                className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
              >
              <div className="group h-full rounded-2xl border border-white/15 bg-white/10 p-6 text-center shadow-lg shadow-green-950/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/30 hover:bg-white/15 md:p-8 dark:bg-white/5">
                <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white ring-1 ring-inset ring-white/20 transition-colors duration-300 group-hover:bg-white group-hover:text-green-700">
                  <Icon size={20} />
                </span>

                <p className="text-4xl font-bold tracking-tight text-white tabular-nums md:text-5xl">
                  {inView ? (
                    <CountUp start={0} end={item.value} duration={2.2} separator="," />
                  ) : (
                    0
                  )}
                </p>

                <p className="mt-2 text-sm font-medium uppercase tracking-[0.14em] text-green-50/85">
                  {item.label}
                </p>
              </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
