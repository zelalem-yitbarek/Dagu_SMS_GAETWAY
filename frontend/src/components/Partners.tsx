"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

import ethAirlines from "../../public/Ethiopian_Airlines_Logo.svg.png";
import TotalEnergies from "../../public/TotalEnergies.png";
import ethioTelecom from "../../public/teleCom.png";
import Heinken from "../../public/Heinken.png";
import telebirr from "../../public/Telebir.png";
import Safaricom from "../../public/SafariCom.png";
import CBE from "../../public/CBE Logo.png";
import Mpesa from "../../public/mpesa.png"

const logos = [
  { src: ethAirlines, alt: "Ethiopian Airlines" },
  { src: TotalEnergies, alt: "TotalEnergies" },
  { src: Mpesa, alt: "M-Pesa" },
  { src: ethioTelecom, alt: "Ethio Telecom" },
  { src: Heinken, alt: "Heineken" },
  { src: telebirr, alt: "telebirr" },
  { src: Safaricom, alt: "Safaricom" },
  { src: CBE, alt: "Commercial Bank of Ethiopia" },
];

const doubledLogos = [...logos, ...logos];

const Trustedby = () => {
  return (
    <section className="relative w-full border-y border-gray-200/70 bg-white py-16 text-center transition-colors duration-300 dark:border-gray-900 dark:bg-gray-950">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-w-3xl items-center gap-4 px-6"
      >
        <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-200 dark:to-gray-800" />
        <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-gray-500 sm:text-sm dark:text-gray-400">
          Trusted by <span className="text-green-600 dark:text-green-400">leading organizations</span>
        </h2>
        <span aria-hidden className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-200 dark:to-gray-800" />
      </motion.div>

      <div className="marquee-mask group mt-10 w-full overflow-hidden">
        <div className="animate-marquee flex w-max items-center group-hover:[animation-play-state:paused]">
          {doubledLogos.map((logo, index) => {
            const isCopy = index >= logos.length;
            return (
              <div
                key={index}
                aria-hidden={isCopy}
                title={isCopy ? undefined : logo.alt}
                className="relative mr-5 flex h-20 w-40 flex-shrink-0 md:mr-6 items-center justify-center rounded-xl border border-transparent transition-all duration-300 hover:border-gray-200 hover:bg-gray-50 hover:shadow-sm dark:hover:border-gray-800 dark:hover:bg-gray-900"
              >
                <Image
                  src={logo.src}
                  alt={isCopy ? "" : logo.alt}
                  fill
                  sizes="160px"
                  className="object-contain px-6 py-4 opacity-60 grayscale transition duration-300 hover:scale-105 hover:opacity-100 hover:grayscale-0 dark:opacity-70 dark:brightness-110 dark:hover:opacity-100"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Trustedby;
