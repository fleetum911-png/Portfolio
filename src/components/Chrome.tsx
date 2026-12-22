"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_LINKS, PROFILE, SECTIONS } from "@/lib/data";
import { useActiveSection, useClock, useLocalZoneLabel } from "@/lib/hooks";
import { scrollToId, lenisRef } from "@/lib/scroll";

const IDS = SECTIONS.map((s) => s.id);

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-accent"
      style={{ scaleX }}
    />
  );
}

/** Vertical timeline: the page read as an editor's timeline, with a marker per section. */
function SectionRail({ active }: { active: string }) {
  return (
    <nav
      aria-label="Section indicator"
      className="fixed right-5 top-1/2 z-[70] hidden -translate-y-1/2 xl:block"
    >
      <ul className="flex flex-col items-end gap-3">
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(s.id);
                }}
                aria-label={`Go to ${s.label}`}
                aria-current={on ? "true" : undefined}
                className="group flex items-center gap-3"
              >
                <span
                  className={`label origin-right transition-all duration-500 ${
                    "translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  }`}
                >
                  {s.n} {s.label}
                </span>
                <span
                  className={`block h-px transition-all duration-500 ${
                    on ? "w-8 bg-accentSoft" : "w-3 bg-paper/30 group-hover:w-6 group-hover:bg-paper/70"
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Nav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const time = useClock();
  const zone = useLocalZoneLabel();

  useEffect(() => {
    if (open) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // let the overlay release scroll lock before we travel
    window.setTimeout(() => scrollToId(id), open ? 60 : 0);
  };

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[72] h-24 bg-gradient-to-b from-ink via-ink/70 to-transparent"
      />
      <header className="fixed inset-x-0 top-0 z-[75] mix-blend-difference">
        <div className="wrap flex items-center justify-between py-5 text-paper">
          <a
            href="#hero"
            onClick={go("hero")}
            className="flex items-baseline gap-2 text-[15px] font-medium tracking-tight"
            aria-label="Kundan Sai, back to top"
          >
            <span>Kundan Sai</span>
            <span className="label !text-paper/60 hidden sm:inline">CSE · KLU</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={go(l.id)}
                className={`ulink text-[13px] tracking-tight ${active === l.id ? "on" : "opacity-70 hover:opacity-100"}`}
                aria-current={active === l.id ? "true" : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <div className="label hidden !text-paper/70 md:block" aria-label="Your local time">
              <span className="tabular-nums">{time ?? "--:--:--"}</span>
              {zone && <span className="ml-2 opacity-60">{zone}</span>}
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[74] flex flex-col justify-between bg-ink px-[var(--gutter)] pb-10 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.6 }}
                >
                  <a
                    href={`#${l.id}`}
                    onClick={go(l.id)}
                    className="flex items-baseline gap-4 py-2 text-[clamp(2.2rem,11vw,3.5rem)] font-medium leading-none tracking-tightest"
                  >
                    <span className="label w-6">{String(i + 1).padStart(2, "0")}</span>
                    <span className={active === l.id ? "display italic text-accentSoft" : ""}>{l.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="flex flex-col gap-2">
              <a href={`mailto:${PROFILE.email}`} className="label !text-paper">
                {PROFILE.email}
              </a>
              <span className="label tabular-nums">{time ?? "--:--:--"} {zone}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function Chrome() {
  const active = useActiveSection(IDS);
  return (
    <>
      <ScrollProgress />
      <Nav active={active} />
      <SectionRail active={active} />
    </>
  );
}
