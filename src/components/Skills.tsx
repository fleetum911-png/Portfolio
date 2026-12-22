"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { SKILL_GROUPS } from "@/lib/data";
import { Reveal, RevealText } from "./Reveal";

export default function Skills() {
  const [open, setOpen] = useState(0);

  return (
    <section id="skills" aria-labelledby="skills-h" className="relative border-t border-line py-[clamp(6rem,12vw,12rem)]">
      <div className="wrap">
        <div className="mb-[clamp(3rem,7vw,7rem)] grid grid-cols-12 gap-x-6 gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <Reveal className="mb-8 flex items-center gap-4">
              <span className="label text-accentSoft">02</span>
              <span className="h-px w-10 bg-line" />
              <span className="label">Technical expertise</span>
            </Reveal>
            <RevealText text={"Things I\n*work* with."} className="h-xl" />
            <span id="skills-h" className="sr-only">
              Things I work with.
            </span>
          </div>
          <Reveal delay={0.2} className="col-span-12 self-end text-[15px] leading-relaxed text-mute lg:col-span-3 lg:col-start-10">
            <p>
              Six areas, no percentages. Skill is better judged by what was built with it. See{" "}
              <a href="#work" className="ulink text-paper">
                the work
              </a>
              .
            </p>
          </Reveal>
        </div>

        <ul className="border-t border-line">
          {SKILL_GROUPS.map((g, i) => {
            const isOpen = open === i;
            return (
              <li key={g.name} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                    aria-controls={`skill-panel-${i}`}
                    id={`skill-trigger-${i}`}
                    className="group flex w-full items-baseline gap-4 py-6 text-left md:gap-8 md:py-8"
                    data-cursor={isOpen ? undefined : "Open"}
                  >
                    <span className="label w-8 shrink-0 md:w-12">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={`flex-1 text-[clamp(1.9rem,5.2vw,5rem)] font-medium leading-none tracking-tightest transition-all duration-500 ${
                        isOpen ? "translate-x-0 text-paper" : "text-paper/45 group-hover:translate-x-2 group-hover:text-paper"
                      }`}
                    >
                      {g.name}
                    </span>
                    <span className="label hidden tabular-nums sm:block">{g.items.length} areas</span>
                    <Plus
                      aria-hidden
                      size={22}
                      className={`shrink-0 self-center transition-transform duration-500 ${
                        isOpen ? "rotate-45 text-accentSoft" : "text-mute"
                      }`}
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`skill-panel-${i}`}
                      role="region"
                      aria-labelledby={`skill-trigger-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="flex flex-wrap gap-x-7 gap-y-3 pb-9 pl-12 pr-10 md:pl-20">
                        {g.items.map((s, k) => (
                          <motion.li
                            key={s}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.12 + k * 0.05, duration: 0.5 }}
                            className="flex items-center gap-7"
                          >
                            <span className="display text-[clamp(1.5rem,2.6vw,2.4rem)] italic text-paper/90 transition-colors hover:text-accentSoft">
                              {s}
                            </span>
                            {k < g.items.length - 1 && <span aria-hidden className="h-px w-5 bg-line" />}
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
