"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { PROFILE } from "@/lib/data";
import { Reveal, RevealText } from "./Reveal";

const STAGES = [
  {
    stage: "Foundation",
    title: "B.Tech, Computer Science and Engineering",
    body: `${PROFILE.university}. Core computer science: programming, data structures and algorithms, systems, and software engineering.`,
  },
  {
    stage: "Specialisation",
    title: "Minor in Order Book Dynamics and High Frequency Trading Systems",
    body: "Studying how electronic markets match orders, how liquidity forms, and how trading systems are architected.",
  },
  {
    stage: "Applied",
    title: "Projects across the stack",
    body: "String algorithms, a Linux shell, a serverless cloud pipeline, search and constraint solving, and machine learning models.",
  },
  {
    stage: "Direction",
    title: "Software Engineer",
    body: "Where this is heading: building reliable, intelligent software with an eye for both performance and craft.",
  },
];

const INTERSECTION = [
  {
    k: "Computing",
    v: "Matching engines are data-structure problems: ordered price levels, FIFO queues per level, and fast insert, cancel and match.",
  },
  {
    k: "Financial markets",
    v: "Order books, bids and asks, liquidity, spread and depth. The mechanics through which price is actually discovered.",
  },
  {
    k: "Trading-system architecture",
    v: "How market data flows in, how decisions are made, and how orders go out, with correctness and speed both in play.",
  },
];

export default function Education() {
  const tl = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: tl, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });

  return (
    <section id="education" aria-labelledby="education-h" className="relative border-t border-line py-[clamp(6rem,12vw,12rem)]">
      <div className="wrap">
        <div className="mb-[clamp(3rem,6vw,6rem)]">
          <Reveal className="mb-8 flex items-center gap-4">
            <span className="label text-accentSoft">06</span>
            <span className="h-px w-10 bg-line" />
            <span className="label">Education</span>
          </Reveal>
          <RevealText text={"My academic\n*journey.*"} className="h-xl" />
          <span id="education-h" className="sr-only">
            My academic journey.
          </span>
        </div>

        <div className="grid grid-cols-12 gap-x-6 gap-y-16">
          {/* Degree */}
          <Reveal className="col-span-12 lg:col-span-5">
            <p className="label mb-4">Institution</p>
            <p className="text-[clamp(2rem,3.8vw,3.6rem)] font-medium leading-[1] tracking-tightest">{PROFILE.university}</p>
            <p className="mt-6 text-lg text-paper/85">{PROFILE.degree}</p>
          </Reveal>

          {/* Minor — deliberately the loudest thing in the section */}
          <Reveal delay={0.1} className="col-span-12 lg:col-span-7">
            <div className="border-l-2 border-accent pl-6 md:pl-10">
              <p className="label mb-4 !text-accentSoft">Minor degree</p>
              <p className="text-[clamp(2.2rem,4.8vw,4.8rem)] font-medium leading-[0.98] tracking-tightest">
                Order Book Dynamics <span className="display italic text-accentSoft">and</span> High Frequency Trading Systems
              </p>
            </div>
          </Reveal>

          {/* Intersection */}
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <Reveal>
              <p className="max-w-[52ch] text-base leading-[1.7] text-paper/80 md:text-lg">
                The minor sits where three things meet. Computer science supplies the structures and algorithms. Financial
                markets supply the rules of the game. Trading-system architecture is where the two have to run, correctly
                and quickly, at the same time.
              </p>
            </Reveal>
            <ul className="mt-10 grid gap-x-8 md:grid-cols-3">
              {INTERSECTION.map((x, i) => (
                <Reveal as="li" key={x.k} delay={i * 0.08} y={16} className="group border-t border-line py-5">
                  <h3 className="text-lg font-medium tracking-tight transition-colors group-hover:text-accentSoft">{x.k}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-mute">{x.v}</p>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* Timeline */}
          <div className="col-span-12 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:row-end-4">
            <p className="label mb-8">Timeline</p>
            <ol ref={tl} className="relative ml-2 pl-10">
              <span aria-hidden className="absolute bottom-2 left-0 top-2 w-px bg-line" />
              <motion.span
                aria-hidden
                className="absolute bottom-2 left-0 top-2 w-px origin-top bg-accentSoft"
                style={{ scaleY }}
              />
              {STAGES.map((s, i) => (
                <Reveal as="li" key={s.stage} delay={0.05} y={20} className="relative pb-14 last:pb-0">
                  <span
                    aria-hidden
                    className="absolute -left-10 top-[0.35rem] block h-[9px] w-[9px] -translate-x-1/2 rounded-full border border-accentSoft bg-ink"
                  />
                  <p className="label mb-2 !text-accentSoft">
                    {String(i + 1).padStart(2, "0")} · {s.stage}
                  </p>
                  <h3 className="text-xl font-medium leading-snug tracking-tight">{s.title}</h3>
                  <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-mute">{s.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
