"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { PROFILE } from "@/lib/data";
import { Reveal, RevealText } from "./Reveal";
import { scrollToId } from "@/lib/scroll";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = PROFILE.email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("copy failed");
      }
      setFailed(false);
      setCopied(true);
    } catch {
      setCopied(false);
      setFailed(true);
    }
    timer.current = window.setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2200);
  };

  const rowLink =
    "ulink text-[clamp(1.15rem,3.1vw,2.6rem)] font-medium leading-tight tracking-tight break-all sm:break-normal";

  return (
    <section id="contact" aria-labelledby="contact-h" className="relative overflow-hidden border-t border-line pt-[clamp(6rem,12vw,12rem)]">
      {/* Closing frame: a quiet, desaturated photograph behind the type */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          src="/images/bridge-profile.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={70}
          className="object-cover object-[85%_40%] opacity-[0.14] grayscale"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, black 40%, black 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 40%, black 100%)",
          }}
        />
      </div>

      <div className="wrap relative">
        <Reveal className="mb-8 flex items-center gap-4">
          <span className="label text-accentSoft">08</span>
          <span className="h-px w-10 bg-line" />
          <span className="label">Contact</span>
        </Reveal>

        <RevealText text={"Have an interesting idea?\nLet’s make it *happen.*"} className="text-[clamp(2.6rem,7.6vw,8.5rem)] font-medium leading-[0.92] tracking-tightest" />
        <span id="contact-h" className="sr-only">
          Have an interesting idea? Let&rsquo;s make it happen.
        </span>

        <dl className="mt-[clamp(4rem,8vw,8rem)] grid grid-cols-12 gap-x-6">
          {/* Email */}
          <Reveal className="col-span-12 grid grid-cols-12 gap-x-6 border-t border-line py-8 lg:col-span-9 lg:col-start-4">
            <dt className="label col-span-12 mb-3 sm:col-span-3 sm:mb-0 sm:pt-3">Email</dt>
            <dd className="col-span-12 sm:col-span-9">
              <a href={`mailto:${PROFILE.email}`} className={rowLink} data-cursor="Write">
                {PROFILE.email}
              </a>
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={copy}
                  className="ulink inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-paper/80 hover:text-paper"
                >
                  {copied ? <Check size={14} className="text-bid" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy address"}
                </button>
                <span role="status" aria-live="polite" className="sr-only">
                  {copied ? "Email address copied to clipboard" : failed ? "Copy failed. Select the address manually." : ""}
                </span>
                {failed && <span className="font-mono text-[12px] text-ask">Copy failed. Select it manually.</span>}
              </div>
            </dd>
          </Reveal>

          {/* GitHub */}
          <Reveal delay={0.06} className="col-span-12 grid grid-cols-12 gap-x-6 border-t border-line py-8 lg:col-span-9 lg:col-start-4">
            <dt className="label col-span-12 mb-3 sm:col-span-3 sm:mb-0 sm:pt-3">GitHub</dt>
            <dd className="col-span-12 sm:col-span-9">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className={`${rowLink} inline-flex items-start gap-2`}
                data-cursor="Open"
              >
                {PROFILE.githubLabel}
                <ArrowUpRight className="mt-1 shrink-0" size={22} aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </dd>
          </Reveal>

          {/* LinkedIn */}
          <Reveal delay={0.12} className="col-span-12 grid grid-cols-12 gap-x-6 border-y border-line py-8 lg:col-span-9 lg:col-start-4">
            <dt className="label col-span-12 mb-3 sm:col-span-3 sm:mb-0 sm:pt-3">LinkedIn</dt>
            <dd className="col-span-12 sm:col-span-9">
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={`${rowLink} inline-flex items-start gap-2`}
                data-cursor="Open"
              >
                {PROFILE.linkedinLabel}
                <ArrowUpRight className="mt-1 shrink-0" size={22} aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </dd>
          </Reveal>
        </dl>
      </div>

      <footer className="wrap relative mt-[clamp(5rem,10vw,10rem)] pb-8">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
          className="display text-[clamp(1.8rem,4.4vw,4.4rem)] italic leading-none text-paper/90"
        >
          Kundan Sai — Designed with intention.
        </motion.p>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <span className="label">Next.js · TypeScript · Tailwind · Framer Motion · GSAP</span>
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("hero");
            }}
            className="ulink label !text-paper/80 hover:!text-paper"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </section>
  );
}
