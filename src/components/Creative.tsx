"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { FRAMES, type Frame } from "@/lib/data";
import { lenisRef } from "@/lib/scroll";
import { Reveal, RevealText } from "./Reveal";

const DISCIPLINES = [
  "Video editing",
  "Cinematic storytelling",
  "Motion graphics",
  "Visual composition",
  "Creative experimentation",
];

const EASE = [0.65, 0, 0.35, 1] as const;

function Lightbox({
  index,
  onClose,
  onStep,
}: {
  index: number;
  onClose: () => void;
  onStep: (d: number) => void;
}) {
  const f = FRAMES[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const ratio = f.w / f.h;

  useEffect(() => {
    lenisRef.current?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenisRef.current?.start();
    };
  }, [onClose, onStep]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${f.title}, full screen view`}
      className="fixed inset-0 z-[110] flex flex-col bg-ink/[0.97]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-[var(--gutter)] py-5" onClick={(e) => e.stopPropagation()}>
        <span className="label !text-paper/80 tabular-nums">
          {String(index + 1).padStart(2, "0")} / {String(FRAMES.length).padStart(2, "0")}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="ulink flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em]"
          aria-label="Close full screen view"
        >
          Close <X size={16} />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-[var(--gutter)]">
        <button
          type="button"
          aria-label="Previous frame"
          onClick={(e) => {
            e.stopPropagation();
            onStep(-1);
          }}
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 p-3 text-paper/70 transition-colors hover:text-paper md:left-8"
        >
          <ArrowLeft size={22} />
        </button>

        <motion.div
          layoutId={`frame-${f.id}`}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden bg-graphite"
          style={{
            aspectRatio: ratio,
            width: `min(86vw, calc(76svh * ${ratio}))`,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {f.video ? (
            <video
              src={f.video}
              controls
              autoPlay
              playsInline
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <Image src={f.src} alt={f.title} fill sizes="90vw" unoptimized priority className="object-cover" />
          )}
        </motion.div>

        <button
          type="button"
          aria-label="Next frame"
          onClick={(e) => {
            e.stopPropagation();
            onStep(1);
          }}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 p-3 text-paper/70 transition-colors hover:text-paper md:right-8"
        >
          <ArrowRight size={22} />
        </button>
      </div>

      <div
        className="mx-auto w-full max-w-[1100px] px-[var(--gutter)] py-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="display text-3xl italic">{f.title}</p>
        <p className="mx-auto mt-2 max-w-[60ch] text-sm leading-relaxed text-mute">{f.note}</p>
      </div>
    </motion.div>
  );
}

function Tile({ f, i, onOpen }: { f: Frame; i: number; onOpen: () => void }) {
  const landscape = f.w > f.h;
  return (
    <li
      className={`snap-start shrink-0 ${landscape ? "w-[82vw] sm:w-[62vw] lg:w-[46vw] lg:max-w-[880px]" : "w-[64vw] sm:w-[40vw] lg:w-[24vw] lg:max-w-[440px]"} ${
        i % 2 ? "self-end" : "self-start"
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        data-cursor="View"
        aria-label={`Open ${f.title} full screen`}
        className="group block w-full text-left"
      >
        <motion.div
          layoutId={`frame-${f.id}`}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden bg-graphite"
          style={{ aspectRatio: f.w / f.h }}
        >
          <Image
            src={f.src}
            alt={f.title}
            fill
            sizes={landscape ? "(min-width:1024px) 46vw, 82vw" : "(min-width:1024px) 24vw, 64vw"}
            quality={80}
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-[1.06]"
            style={{ filter: "saturate(0.9) contrast(1.04)" }}
          />
          {/* hover preview: caption slides up over the frame */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-ink/85 p-4 transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0">
            <p className="text-[13px] leading-snug text-paper/90">{f.note}</p>
          </div>
        </motion.div>
        <div className="mt-4 flex items-baseline justify-between gap-6">
          <span className="display text-2xl italic">{f.title}</span>
          <span className="label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
        </div>
      </button>
    </li>
  );
}

export default function Creative() {
  const scroller = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener("resize", onScroll);
    return () => window.removeEventListener("resize", onScroll);
  }, [onScroll]);

  const nudge = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.5), behavior: "smooth" });
  };

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + FRAMES.length) % FRAMES.length)), []);

  return (
    <section id="creative" aria-labelledby="creative-h" className="relative border-t border-line py-[clamp(6rem,12vw,12rem)]">
      <div className="wrap">
        <div className="mb-[clamp(3rem,6vw,6rem)] grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-7">
            <Reveal className="mb-8 flex items-center gap-4">
              <span className="label text-accentSoft">05</span>
              <span className="h-px w-10 bg-line" />
              <span className="label">Creative world</span>
            </Reveal>
            <RevealText text={"Beyond\n*engineering.*"} className="h-xl" />
            <span id="creative-h" className="sr-only">
              Beyond engineering.
            </span>
          </div>
          <div className="col-span-12 self-end lg:col-span-4 lg:col-start-9">
            <Reveal delay={0.1} className="text-base leading-[1.7] text-paper/80 md:text-lg">
              <p>
                Editing is engineering for attention: pacing, structure, and a hundred small decisions that the
                viewer should never notice. It&rsquo;s the other half of how I think.
              </p>
            </Reveal>
            <ul className="mt-8 border-t border-line">
              {DISCIPLINES.map((d, i) => (
                <Reveal as="li" key={d} delay={i * 0.05} y={12} className="flex items-baseline gap-4 border-b border-line py-2.5">
                  <span className="label w-6">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[15px] tracking-tight">{d}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Horizontal gallery: bleeds past the right edge on purpose */}
      <ul
        ref={scroller}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Gallery. Scroll horizontally or use the arrow buttons."
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            nudge(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            nudge(-1);
          }
        }}
        className="hide-scrollbar flex snap-x snap-proximity items-start gap-6 overflow-x-auto scroll-smooth px-[var(--gutter)] pb-4 md:gap-10 lg:min-h-[640px]"
        style={{ scrollPaddingLeft: "var(--gutter)" }}
      >
        {FRAMES.map((f, i) => (
          <Tile key={f.id} f={f} i={i} onOpen={() => setOpen(i)} />
        ))}
        <li aria-hidden className="w-[10vw] shrink-0" />
      </ul>

      <div className="wrap mt-10 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-line" aria-hidden>
          <span
            className="absolute inset-y-[-1px] left-0 block h-[3px] bg-accentSoft"
            style={{ width: `${Math.max(12, progress * 100)}%`, transition: "width 0.2s linear" }}
          />
        </div>
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => nudge(-1)} aria-label="Scroll gallery left" className="text-paper/70 transition-colors hover:text-paper">
            <ArrowLeft size={20} />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="Scroll gallery right" className="text-paper/70 transition-colors hover:text-paper">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>{open !== null && <Lightbox index={open} onClose={close} onStep={step} />}</AnimatePresence>
    </section>
  );
}
