"use client";

import { Reveal, RevealText, ParallaxImage } from "./Reveal";
import { PROFILE } from "@/lib/data";

const DIMENSIONS = [
  {
    n: "I",
    title: "Engineering",
    body: "Building software and solving technical problems, from data structures and algorithms to systems, cloud and AI.",
  },
  {
    n: "II",
    title: "Financial Technology",
    body: "Exploring order books, market microstructure and high-frequency trading systems as an engineering discipline.",
  },
  {
    n: "III",
    title: "Creativity",
    body: "Video editing, visual storytelling and digital design. The craft of deciding what a viewer sees, and when.",
  },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-h" className="relative py-[clamp(6rem,14vw,14rem)]">
      <div className="wrap grid grid-cols-12 gap-x-6 gap-y-16">
        <div className="col-span-12 lg:col-span-6">
          <Reveal className="mb-8 flex items-center gap-4">
            <span className="label text-accentSoft">01</span>
            <span className="h-px w-10 bg-line" />
            <span className="label">About</span>
          </Reveal>
          <RevealText text={"More than\njust *code.*"} className="h-xl" />
          <span id="about-h" className="sr-only">
            More than just code.
          </span>

          <Reveal delay={0.1} className="mt-12 max-w-[44ch] text-lg leading-[1.6] text-paper/85 md:text-xl">
            <p>
              I&rsquo;m a Computer Science student at {PROFILE.university}, interested in the intersection of
              technology, engineering, finance, and creative design.
            </p>
          </Reveal>

          <ol className="mt-16 border-t border-line">
            {DIMENSIONS.map((d, i) => (
              <Reveal as="li" key={d.title} delay={i * 0.08} y={20} className="group border-b border-line">
                <div className="grid grid-cols-[3.2rem_1fr] gap-x-4 py-7 transition-[padding] duration-500 ease-out hover:pl-3 md:grid-cols-[4.5rem_1fr_1.3fr]">
                  <span className="display pt-1 text-2xl italic text-accentSoft">{d.n}</span>
                  <h3 className="text-2xl font-medium tracking-tight md:text-[1.7rem]">{d.title}</h3>
                  <p className="col-start-2 mt-3 max-w-[38ch] text-[15px] leading-relaxed text-mute transition-colors group-hover:text-paper/80 md:col-start-3 md:mt-1.5">
                    {d.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        {/* Editorial photo composition */}
        <div className="relative col-span-12 min-h-[640px] lg:col-span-6 lg:min-h-[900px]">
          <div className="absolute right-0 top-0 w-[68%] max-w-[560px]">
            <ParallaxImage
              src="/images/wall-smile.jpg"
              alt="Kundan Sai looking up and smiling, in a grey overshirt against a stone-clad wall"
              width={1100}
              height={1488}
              className="aspect-[3/4]"
              speed={9}
              objectPosition="50% 30%"
              sizes="(min-width: 1024px) 34vw, 70vw"
            />
            <p className="label mt-3 flex justify-between">
              <span>Texture study</span>
              <span>Looking up</span>
            </p>
          </div>

          <div className="absolute bottom-0 left-0 w-[52%] max-w-[420px] lg:bottom-[2%]">
            <ParallaxImage
              src="/images/river-back.jpg"
              alt="Kundan Sai seen from behind, hands on a railing, looking over a calm river at dusk"
              width={1200}
              height={1600}
              className="aspect-[4/5]"
              speed={14}
              objectPosition="50% 55%"
              sizes="(min-width: 1024px) 28vw, 52vw"
            />
            <p className="label mt-3 flex justify-between">
              <span>Still water</span>
              <span>Hazy light</span>
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
