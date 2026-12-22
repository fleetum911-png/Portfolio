"use client";

import { EXPLORING } from "@/lib/data";
import { Reveal, RevealText } from "./Reveal";

export default function Exploring() {
  const loop = [...EXPLORING, ...EXPLORING];

  return (
    <section
      id="exploring"
      aria-labelledby="exploring-h"
      className="relative overflow-hidden border-t border-line bg-coal pt-[clamp(6rem,12vw,12rem)]"
    >
      <div className="wrap">
        <Reveal className="mb-8 flex items-center gap-4">
          <span className="label text-accentSoft">07</span>
          <span className="h-px w-10 bg-line" />
          <span className="label">Currently exploring</span>
        </Reveal>
        <RevealText text={"Always learning.\nAlways *building.*"} className="h-lg" />
        <span id="exploring-h" className="sr-only">
          Always learning. Always building.
        </span>

        {/* Hover one: the rest recede and the weight of the type opens up */}
        <ul className="group/list mt-[clamp(3rem,6vw,6rem)] border-t border-line">
          {EXPLORING.map((w, i) => (
            <li
              key={w}
              className="group border-b border-line transition-opacity duration-500 group-hover/list:opacity-25 hover:!opacity-100"
            >
              <div className="flex items-baseline gap-5 py-4 md:gap-8 md:py-5">
                <span className="label w-8 shrink-0 tabular-nums md:w-12">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className="text-[clamp(1.8rem,5.4vw,5.4rem)] leading-[1.02] tracking-tightest transition-all duration-700 ease-out [font-variation-settings:'wght'_260] group-hover:translate-x-3 group-hover:text-paper group-hover:[font-variation-settings:'wght'_700]"
                  style={{ fontWeight: 300 }}
                >
                  {w}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Outline marquee: motion with a job, it signals "ongoing" */}
      <div aria-hidden className="mt-[clamp(4rem,8vw,8rem)] overflow-hidden border-t border-line py-6">
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
          {loop.map((w, i) => (
            <span
              key={i}
              className="text-[clamp(2.5rem,7vw,7rem)] font-semibold uppercase leading-none tracking-tightest text-transparent"
              style={{ WebkitTextStroke: "1px rgba(244,240,232,0.22)" }}
            >
              {w} <span className="mx-6 text-accentSoft/60">/</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
