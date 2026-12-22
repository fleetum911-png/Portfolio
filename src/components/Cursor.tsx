"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useFinePointer } from "@/lib/hooks";

/**
 * Desktop-only cursor. The dot tracks 1:1; the ring trails on a spring.
 * Elements opt into a labelled ring with data-cursor="View" etc., so the cursor
 * tells you what a click will do instead of just decorating the page.
 */
export default function Cursor() {
  const fine = useFinePointer();
  const [label, setLabel] = useState<string | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 });

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add("has-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const over = (e: Event) => {
      const t = e.target as HTMLElement | null;
      if (!t || !t.closest) return;
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      setLabel(tagged?.dataset.cursor ?? null);
      setInteractive(!!t.closest("a, button, [role='button'], input, textarea, summary"));
    };
    const leave = () => setVisible(false);
    const dn = () => setDown(true);
    const up = () => setDown(false);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerdown", dn);
    document.addEventListener("pointerup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", dn);
      document.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  const size = label ? 88 : interactive ? 52 : 34;

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[120] h-[6px] w-[6px] rounded-full bg-paper mix-blend-difference"
        style={{ x, y, translateX: "-50%", translateY: "-50%", opacity: visible ? 1 : 0 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[119] flex items-center justify-center rounded-full border border-paper/60"
        style={{
          x: rx,
          y: ry,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible ? 1 : 0,
          backgroundColor: label ? "rgba(109,93,252,0.92)" : "rgba(244,240,232,0)",
          borderColor: label ? "rgba(109,93,252,1)" : "rgba(244,240,232,0.55)",
        }}
        animate={{ width: size, height: size, scale: down ? 0.88 : 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        {label && (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper">{label}</span>
        )}
      </motion.div>
    </>
  );
}
