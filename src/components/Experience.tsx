"use client";

import { useEffect, useState } from "react";
import SmoothScroll from "./SmoothScroll";
import Cursor from "./Cursor";
import Chrome from "./Chrome";
import Hero from "./Hero";
import About from "./About";
import Skills from "./Skills";
import Projects from "./Projects";
import Markets from "./Markets";
import Creative from "./Creative";
import Education from "./Education";
import Exploring from "./Exploring";
import Contact from "./Contact";
import { prefersReducedMotion } from "@/lib/scroll";

export default function Experience() {
  const [ready, setReady] = useState(false);

  // Hero type starts as the opening curtain lifts (see .intro in globals.css).
  useEffect(() => {
    if (prefersReducedMotion()) {
      setReady(true);
      return;
    }
    const id = window.setTimeout(() => setReady(true), 1750);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <div className="intro" aria-hidden>
        <span className="text-sm font-medium tracking-tight text-paper/90">Kundan Sai</span>
        <span className="intro-line" />
      </div>
      <SmoothScroll />
      <Cursor />
      <Chrome />
      <main id="top">
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects />
        <Markets />
        <Creative />
        <Education />
        <Exploring />
        <Contact />
      </main>
    </>
  );
}
