"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealText } from "./Reveal";
import { scrollToId } from "@/lib/scroll";
import { useClock } from "@/lib/hooks";

const EASE = [0.65, 0, 0.35, 1] as const;

export default function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const ist = useClock("Asia/Kolkata");

  // Pointer position, normalised to -0.5 .. 0.5, drives the viewfinder layers.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 60, damping: 18, mass: 0.6 });

  const ringX = useTransform(sx, (v) => v * -60);
  const ringY = useTransform(sy, (v) => v * -40);
  const plateX = useTransform(sx, (v) => v * 18);
  const plateY = useTransform(sy, (v) => v * 14);
  const m1x = useTransform(sx, (v) => v * 90);
  const m1y = useTransform(sy, (v) => v * 70);
  const m2x = useTransform(sx, (v) => v * -50);
  const m2y = useTransform(sy, (v) => v * -80);
  const coordX = useTransform(sx, (v) => (v + 0.5).toFixed(3));
  const coordY = useTransform(sy, (v) => (v + 0.5).toFixed(3));

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  // Scroll parallax: the portrait lags the page, the wordmark runs ahead of it.
  useEffect(() => {
    if (reduce || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      if (plate.current) gsap.to(plate.current, { yPercent: 14, ease: "none", scrollTrigger: st });
      if (wordmark.current) gsap.to(wordmark.current, { yPercent: -22, ease: "none", scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, [reduce]);

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1, delay, ease: EASE },
  });

  return (
    <section
      id="hero"
      ref={root}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Background: hairline grid + pointer-reactive viewfinder marks */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(244,240,232,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,240,232,0.045) 1px, transparent 1px)",
            backgroundSize: "calc(100% / 12) 100%, 100% 160px",
            maskImage: "radial-gradient(ellipse 80% 70% at 62% 42%, black 20%, transparent 78%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 62% 42%, black 20%, transparent 78%)",
          }}
        />
        <motion.div
          className="absolute right-[6%] top-[14%] h-[min(62vw,760px)] w-[min(62vw,760px)] rounded-full border border-accent/25"
          style={{ x: ringX, y: ringY }}
        />
        <motion.div
          className="absolute right-[14%] top-[24%] h-[min(40vw,480px)] w-[min(40vw,480px)] rounded-full border border-paper/[0.06]"
          style={{ x: ringX, y: ringY }}
        />
        <motion.span className="absolute left-[44%] top-[30%] font-mono text-xs text-accentSoft/70" style={{ x: m1x, y: m1y }}>
          +
        </motion.span>
        <motion.span className="absolute left-[12%] top-[62%] font-mono text-xs text-paper/30" style={{ x: m2x, y: m2y }}>
          +
        </motion.span>
        <motion.span className="absolute right-[38%] top-[68%] font-mono text-xs text-paper/30" style={{ x: m1x, y: m2y }}>
          +
        </motion.span>
      </div>

      {/* Main composition */}
      <div className="wrap relative z-10 grid flex-1 grid-cols-12 gap-x-6 pt-24 md:pt-28">
        <div className="col-span-12 flex flex-col justify-start lg:col-span-7 lg:pt-[4vh]">
          <motion.p {...rise(0.1)} className="label mb-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2 text-paper/80">
              <span
                aria-hidden
                className="inline-block h-1.5 w-1.5 rounded-full bg-bid"
                style={{ animation: "pulse-dot 2.4s ease-in-out infinite" }}
              />
              Available for opportunities
            </span>
            <span className="hidden h-px w-8 bg-line sm:block" />
            <span>
              Vijayawada, IN · <span className="tabular-nums">{ist ?? "--:--:--"}</span> IST
            </span>
          </motion.p>

          <h1 className="sr-only">Kundan Sai — Building ideas. Crafting experiences.</h1>
          <div aria-hidden>
            <RevealText
              as="p"
              text={"Building ideas.\nCrafting *experiences.*"}
              trigger={ready}
              delay={0.15}
              stagger={0.09}
              className="text-[clamp(2.6rem,6.6vw,7rem)] font-medium leading-[0.95] tracking-tightest"
            />
          </div>

          <motion.p {...rise(0.9)} className="label mt-9 !text-paper/80">
            Computer Science Student · Developer · Creative Thinker
          </motion.p>

          <motion.p
            {...rise(1.05)}
            className="mt-6 max-w-[46ch] text-[15px] leading-[1.65] text-mute md:text-base"
          >
            I&rsquo;m a Computer Science student passionate about building intelligent systems, exploring
            emerging technologies, and creating meaningful digital experiences. Beyond engineering, I enjoy
            visual storytelling and creative experimentation.
          </motion.p>
        </div>

        {/* Portrait plate, framed like a viewfinder */}
        <div className="relative col-span-12 mt-12 flex justify-end lg:col-span-5 lg:mt-0">
          <motion.div
            style={{ x: plateX, y: plateY }}
            className="relative w-[64%] max-w-[430px] sm:w-[48%] lg:w-[min(100%,38svh)] lg:min-w-[300px] lg:max-w-[460px] lg:self-start"
          >
            <div ref={plate}>
              <motion.div
                initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
                animate={ready ? { clipPath: "inset(0 0 0% 0)" } : undefined}
                transition={{ duration: 1.5, delay: 0.3, ease: EASE }}
                className="relative aspect-[4/5] overflow-hidden bg-paper"
              >
                <Image
                  src="/images/portrait.jpg"
                  alt="Portrait of Kundan Sai in a charcoal blazer and white shirt"
                  fill
                  priority
                  sizes="(min-width: 1024px) 460px, 64vw"
                  quality={85}
                  className="object-cover object-[50%_18%]"
                />
              </motion.div>
              {/* viewfinder corners */}
              {[
                "left-[-10px] top-[-10px] border-l border-t",
                "right-[-10px] top-[-10px] border-r border-t",
                "bottom-[-10px] left-[-10px] border-b border-l",
                "bottom-[-10px] right-[-10px] border-b border-r",
              ].map((c) => (
                <span key={c} aria-hidden className={`absolute h-4 w-4 border-paper/60 ${c}`} />
              ))}
              <div className="label mt-4 flex items-center justify-between">
                <span>Portrait — Kundan Sai</span>
                <span className="hidden tabular-nums lg:inline">
                  <motion.span>{coordX}</motion.span>, <motion.span>{coordY}</motion.span>
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Wordmark + scroll cue */}
      <div className="relative z-20 mt-10 select-none">
        <div ref={wordmark} className="wrap">
          <motion.div
            initial={reduce ? false : { y: "40%", opacity: 0 }}
            animate={ready ? { y: "0%", opacity: 1 } : undefined}
            transition={{ duration: 1.4, delay: 0.5, ease: EASE }}
            aria-hidden
            className="whitespace-nowrap text-center font-semibold uppercase leading-[0.8] tracking-[-0.06em] mix-blend-difference text-paper"
            style={{ fontSize: "clamp(3.6rem, 16.6vw, 20rem)" }}
          >
            Kundan Sai
          </motion.div>
        </div>

        <div className="wrap flex items-center justify-between py-6">
          <span className="label">Portfolio — {new Date().getFullYear()}</span>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("about");
            }}
            className="group flex items-center gap-3"
            aria-label="Scroll to About"
            data-cursor="Scroll"
          >
            <span className="label transition-colors group-hover:text-paper">Scroll</span>
            <span className="relative block h-10 w-px overflow-hidden bg-line">
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 block h-1/2 bg-paper"
                animate={reduce ? undefined : { y: ["-100%", "200%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
