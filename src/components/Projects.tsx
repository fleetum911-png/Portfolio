"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROFILE, PROJECTS } from "@/lib/data";
import { Reveal, RevealText } from "./Reveal";
import Preview from "./Previews";

export default function Projects() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const head = useRef<HTMLDivElement>(null);

  // The sticky preview follows whichever project crosses the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: "-42% 0px -42% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    // scrolling back up to the heading should return the preview to project 01
    const top = new IntersectionObserver(([e]) => e.isIntersecting && setActive(0), {
      rootMargin: "-30% 0px -30% 0px",
    });
    if (head.current) top.observe(head.current);
    return () => {
      io.disconnect();
      top.disconnect();
    };
  }, []);

  const current = PROJECTS[active];

  return (
    <section id="work" aria-labelledby="work-h" className="relative border-t border-line py-[clamp(6rem,12vw,12rem)]">
      <div className="wrap">
        <div ref={head} className="mb-[clamp(3rem,7vw,7rem)]">
          <Reveal className="mb-8 flex items-center gap-4">
            <span className="label text-accentSoft">03</span>
            <span className="h-px w-10 bg-line" />
            <span className="label">Selected projects</span>
          </Reveal>
          <RevealText text={"Selected\n*work.*"} className="h-xl" />
          <span id="work-h" className="sr-only">
            Selected work.
          </span>
        </div>

        <div className="grid grid-cols-12 gap-x-8">
          {/* Project text column */}
          <div className="col-span-12 lg:col-span-6 xl:col-span-5">
            {PROJECTS.map((p, i) => (
              <article
                key={p.id}
                data-index={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                onPointerEnter={() => setActive(i)}
                className="group border-t border-line py-10 lg:flex lg:min-h-[78svh] lg:flex-col lg:justify-center lg:py-16"
              >
                <div className="flex items-baseline gap-5">
                  <span
                    className={`display text-2xl italic transition-colors duration-500 ${
                      active === i ? "text-accentSoft" : "text-mute"
                    }`}
                  >
                    {p.n}
                  </span>
                  <span className="label">{p.kicker}</span>
                </div>

                <h3
                  className={`mt-5 text-[clamp(2.4rem,4.6vw,4.6rem)] font-medium leading-[0.95] tracking-tightest transition-colors duration-500 ${
                    active === i ? "text-paper" : "lg:text-paper/40"
                  }`}
                >
                  {p.title}
                </h3>

                <p className="mt-6 max-w-[46ch] text-[15px] leading-[1.7] text-mute md:text-base">{p.summary}</p>

                {/* Preview inline on small screens */}
                <div className="my-8 lg:hidden">
                  <Preview id={p.id} />
                </div>

                <div className="mt-2 lg:mt-8">
                  <p className="label mb-3">{p.tagLabel}</p>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
                    {p.tags.map((t) => (
                      <li key={t} className="font-mono text-[13px] text-paper/85">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {p.repo ? (
                    <a
                      href={p.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ulink inline-flex items-center gap-1.5 text-sm"
                    >
                      Source code <ArrowUpRight size={15} />
                    </a>
                  ) : (
                    <a
                      href={PROFILE.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ulink inline-flex items-center gap-1.5 text-sm text-paper/80 hover:text-paper"
                    >
                      GitHub profile <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Sticky preview (desktop) */}
          <div className="relative hidden lg:col-span-6 lg:col-start-7 lg:block xl:col-span-7 xl:col-start-6">
            <div className="sticky top-24 h-[calc(100svh-8rem)] min-h-[520px] pt-4">
              <div className="flex h-full flex-col">
                <div className="mb-4 flex items-center justify-between">
                  <span className="label !text-paper/70">
                    {current.n} / {String(PROJECTS.length).padStart(2, "0")} — {current.title}
                  </span>
                  <span className="flex gap-1.5" aria-hidden>
                    {PROJECTS.map((_, i) => (
                      <span
                        key={i}
                        className={`h-px transition-all duration-500 ${active === i ? "w-8 bg-accentSoft" : "w-3 bg-paper/25"}`}
                      />
                    ))}
                  </span>
                </div>
                <div className="relative flex-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      className="absolute inset-0"
                      initial={{ opacity: 0, y: 24, clipPath: "inset(0 0 12% 0)" }}
                      animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
                      exit={{ opacity: 0, y: -16 }}
                      transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
                    >
                      <Preview id={current.id} />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
