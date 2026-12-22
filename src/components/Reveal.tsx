"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const EASE = [0.65, 0, 0.35, 1] as const;

/** Fade + rise on enter. Used for body copy so it never competes with headlines. */
export function Reveal({
  children,
  delay = 0,
  className,
  y = 28,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  as?: "div" | "p" | "li" | "span";
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/**
 * Masked word-by-word headline reveal. Words wrapped in *asterisks* switch to the
 * italic serif so a single idea in each headline carries the emphasis.
 */
export function RevealText({
  text,
  className,
  delay = 0,
  trigger = "view",
  as = "h2",
  stagger = 0.06,
}: {
  text: string;
  className?: string;
  delay?: number;
  trigger?: "view" | boolean;
  as?: "h1" | "h2" | "h3" | "p";
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.h2;
  const lines = text.split("\n");
  let idx = 0;

  const animateProps =
    trigger === "view"
      ? { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } }
      : { animate: trigger ? "show" : "hide" };

  return (
    <Comp
      className={className}
      initial={reduce ? "show" : "hide"}
      {...animateProps}
      aria-label={text.replace(/\*/g, "").replace(/\n/g, " ")}
    >
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(" ").map((raw, wi) => {
            const em = raw.startsWith("*") && raw.endsWith("*");
            const word = em ? raw.slice(1, -1) : raw;
            const i = idx++;
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                <motion.span
                  className={`inline-block ${em ? "display italic font-normal tracking-[-0.02em] text-accentSoft" : ""}`}
                  variants={{
                    hide: { y: "112%" },
                    show: {
                      y: "0%",
                      transition: { duration: 1.0, ease: EASE, delay: delay + i * stagger },
                    },
                  }}
                >
                  {word}
                </motion.span>
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      ))}
    </Comp>
  );
}

/** Image that unmasks on enter and drifts slowly against the scroll (the "parallax photography"). */
export function ParallaxImage({
  src,
  alt,
  width,
  height,
  className = "",
  speed = 10,
  sizes = "(min-width: 1024px) 40vw, 90vw",
  priority = false,
  objectPosition = "50% 50%",
  grade = true,
  cursor,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  speed?: number;
  sizes?: string;
  priority?: boolean;
  objectPosition?: string;
  grade?: boolean;
  cursor?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !box.current || !img.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.fromTo(
      img.current,
      { yPercent: -speed },
      {
        yPercent: speed,
        ease: "none",
        scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reduce, speed]);

  return (
    <motion.div
      ref={box}
      data-cursor={cursor}
      className={`relative overflow-hidden bg-graphite ${className}`}
      initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      <Image
        ref={img}
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        quality={82}
        className="object-cover will-change-transform"
        style={{
          top: "-12%",
          height: "124%",
          objectPosition,
          filter: grade ? "saturate(0.92) contrast(1.03)" : undefined,
        }}
      />
    </motion.div>
  );
}

export function SectionHead({
  n,
  label,
  title,
  className = "",
}: {
  n: string;
  label: string;
  title: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Reveal className="mb-8 flex items-center gap-4">
        <span className="label text-accentSoft">{n}</span>
        <span className="h-px w-10 bg-line" />
        <span className="label">{label}</span>
      </Reveal>
      <RevealText text={title} className="h-lg max-w-[16ch]" />
    </div>
  );
}
