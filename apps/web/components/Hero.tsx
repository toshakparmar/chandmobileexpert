"use client";

import dynamic from "next/dynamic";
import { ArrowDownRight } from "lucide-react";
import { LogoMarquee } from "./LogoMarquee";
import { waLink } from "@/config/business";

const Hero3DCanvas = dynamic(
  () => import("./Hero3DCanvas").then((mod) => mod.Hero3DCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[280px] sm:h-[360px] md:h-[440px] lg:h-[500px] xl:h-[540px] flex items-center justify-center">
        <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest animate-pulse">
          Loading 3D Phone Model…
        </span>
      </div>
    ),
  }
);

export function Hero() {
  return (
    <section className="flex flex-col lg:min-h-[calc(100svh-1.25rem)] lg:justify-between relative isolate">
      {/* Background matching /services, /about, /contact: bg-yellow.jpg + dark overlay + yellow glow */}
      <div
        className="absolute inset-0 lg:inset-2.5 -z-10 rounded-bl-[2rem] rounded-br-[2rem] lg:rounded-bl-[2.5rem] lg:rounded-br-[2.5rem] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(/images/bg-yellow.jpg)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-40 bg-brand-500/20 blur-[80px] rounded-full" />
      </div>

      {/* Hero Content: Mobile stacked, Tablet centered, Desktop (lg+) side-by-side aligned with max-w-5xl navbar */}
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-20 min-[360px]:pt-22 sm:pt-28 md:pt-28 lg:pt-28 xl:pt-32 flex-1 flex items-center">
        <div className="w-full flex flex-col lg:grid lg:grid-cols-12 lg:items-center lg:gap-6 xl:gap-8">
          {/* Left Column: Text, Badge & CTA */}
          <div className="lg:col-span-7 flex flex-col items-start sm:items-center lg:items-start text-left sm:text-center lg:text-left w-full">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/[0.08] backdrop-blur-md text-white text-xs sm:text-sm font-semibold mb-3.5 sm:mb-5 border border-white/[0.15] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span>1-Year Certified Warranty</span>
            </div>

            {/* Headline */}
            <h1 className="text-[2rem] min-[360px]:text-[2.35rem] min-[400px]:text-5xl sm:text-6xl md:text-6xl lg:text-6xl xl:text-[4.75rem] font-bold tracking-tight leading-[1.06] mb-3.5 sm:mb-5 text-white drop-shadow-sm">
              <span className="block">Your Phone.</span>
              <span className="block">
                Our <span className="italic font-serif text-accent">Expertise.</span>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base md:text-lg lg:text-lg xl:text-xl text-white/85 font-normal mb-5 sm:mb-7 max-w-md sm:max-w-lg leading-relaxed">
              Professional smartphone repairs, certified pre-owned devices &amp; genuine mobile accessories with express 30-minute turnarounds.
            </p>

            {/* Mobile-only: clean full-width button */}
            <a
              href={waLink("Hello Chand Mobile Expert, I would like to book a repair / get a free diagnostic check.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group sm:hidden w-full inline-flex items-center justify-between gap-3 rounded-2xl bg-white text-black px-4 py-3 font-semibold text-sm active:scale-[0.98] transition-transform"
            >
              <span>Book a Repair</span>
              <span className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center shrink-0">
                <ArrowDownRight className="w-4 h-4 text-black transition-transform duration-300 group-hover:-rotate-45" />
              </span>
            </a>

            {/* sm+ desktop two-piece layered design */}
            <a
              href={waLink("Hello Chand Mobile Expert, I would like to book a repair / get a free diagnostic check.")}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative cursor-pointer hidden sm:inline-flex items-center shadow-lg rounded-xl"
              tabIndex={0}
            >
              <span className="absolute right-0 inset-y-0 w-[calc(100%-2rem)] rounded-xl bg-accent" />
              <span className="relative z-10 px-7 py-3.5 rounded-xl bg-white text-black font-semibold text-base lg:text-lg">
                Book a Repair
              </span>
              <span className="relative -left-px z-10 w-12 h-12 rounded-xl flex items-center justify-center text-black shrink-0">
                <ArrowDownRight className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-45" />
              </span>
            </a>
          </div>

          {/* Right Column: 3D Phone Showcase */}
          <div className="lg:col-span-5 relative mt-2 sm:mt-4 lg:mt-0 flex justify-center items-center w-full">
            <Hero3DCanvas />
          </div>
        </div>
      </div>

      {/* Logo Marquee */}
      <div className="mt-2 sm:mt-0 lg:-mt-2">
        <LogoMarquee onDark />
      </div>
    </section>
  );
}
