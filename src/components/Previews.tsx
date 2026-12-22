"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { ProjectKind } from "@/lib/data";

/** True only while the element is on screen, so off-screen previews never run timers. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.15 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

function Frame({
  title,
  children,
  right,
}: {
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex h-full min-h-[340px] flex-col border border-line bg-coal">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="label !text-paper/70">{title}</span>
        <span className="label">{right ?? "Illustrative preview"}</span>
      </div>
      <div className="relative flex-1 p-4 sm:p-6">{children}</div>
    </div>
  );
}

/* ───────────────────────── RailSync ───────────────────────── */

const STREAM = "NDLS BZA MAS HWH BZA SBC NDLS MAS BZA HWH";
const PATTERNS = ["BZA", "NDLS", "HWH"];

function suffixTable(s: string) {
  const sa = Array.from({ length: s.length }, (_, i) => i).sort((a, b) =>
    s.slice(a) < s.slice(b) ? -1 : 1
  );
  const lcp = sa.map((p, i) => {
    if (i === 0) return 0;
    const a = s.slice(sa[i - 1]);
    const b = s.slice(p);
    let k = 0;
    while (k < a.length && k < b.length && a[k] === b[k]) k++;
    return k;
  });
  return sa.map((p, i) => ({ pos: p, suffix: s.slice(p), lcp: lcp[i] }));
}

function RailSyncPreview() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [i, setI] = useState(0);
  const table = useMemo(() => suffixTable("RAILSYNC$"), []);

  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % (STREAM.length + 6)), 170);
    return () => window.clearInterval(id);
  }, [on]);

  // Which characters sit inside a completed pattern match at the scan position?
  const hit = useMemo(() => {
    const marks = new Array(STREAM.length).fill(-1);
    PATTERNS.forEach((p, pi) => {
      let from = 0;
      while (true) {
        const at = STREAM.indexOf(p, from);
        if (at < 0) break;
        for (let k = 0; k < p.length; k++) marks[at + k] = pi;
        from = at + 1;
      }
    });
    return marks;
  }, []);

  return (
    <Frame title="Aho-Corasick · Suffix Array · LCP">
      <div ref={ref} className="flex h-full flex-col gap-7">
        <div>
          <p className="label mb-3">Multi-pattern scan · patterns: {PATTERNS.join(", ")}</p>
          <p className="break-all font-mono text-[15px] leading-[2] tracking-[0.08em] sm:text-lg" aria-label={STREAM}>
            {STREAM.split("").map((ch, k) => {
              const scanned = k < i;
              const matched = scanned && hit[k] >= 0;
              return (
                <span
                  key={k}
                  className={`relative inline-block min-w-[0.6em] text-center transition-colors duration-300 ${
                    matched ? "bg-accent text-paper" : scanned ? "text-paper" : "text-paper/30"
                  }`}
                >
                  {ch === " " ? " " : ch}
                  {k === i && <span className="absolute inset-y-0 -left-px w-px bg-accentSoft" />}
                </span>
              );
            })}
          </p>
        </div>

        <div>
          <p className="label mb-3">Suffix array of &ldquo;RAILSYNC$&rdquo; · computed live</p>
          <table className="w-full border-collapse font-mono text-[12px] sm:text-[13px]">
            <thead>
              <tr className="text-left text-mute">
                <th className="pb-2 pr-3 font-normal">SA</th>
                <th className="pb-2 pr-3 font-normal">Suffix</th>
                <th className="pb-2 text-right font-normal">LCP</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r) => (
                <tr key={r.pos} className="border-t border-line">
                  <td className="py-[5px] pr-3 text-mute">{r.pos}</td>
                  <td className="py-[5px] pr-3">{r.suffix}</td>
                  <td className="py-[5px] text-right text-accentSoft">{r.lcp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Shellcraft ───────────────────────── */

const SESSION = [
  { t: "$ ls src | grep .c > sources.txt", out: "" },
  { t: "$ sleep 60 &", out: "[1] sleep 60" },
  { t: "$ jobs", out: "[1]+ Running    sleep 60 &" },
  { t: "$ fg %1", out: "sleep 60" },
  { t: "$ cat sources.txt | wc -l", out: "" },
];

function ShellcraftPreview() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [line, setLine] = useState(0);
  const [chars, setChars] = useState(0);

  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => {
      setChars((c) => {
        const cur = SESSION[line].t;
        if (c < cur.length) return c + 1;
        if (c < cur.length + 10) return c + 1; // hold so output is readable
        setLine((l) => (l + 1) % SESSION.length);
        return 0;
      });
    }, 55);
    return () => window.clearInterval(id);
  }, [on, line]);

  const shown = SESSION.slice(0, line);
  const cur = SESSION[line];
  const typed = cur.t.slice(0, chars);
  const done = chars >= cur.t.length;

  return (
    <Frame title="shellcraft — bash-style session" right="Illustrative session">
      <div ref={ref} className="h-full font-mono text-[13px] leading-[1.9] sm:text-sm" aria-label="Example shell session">
        {shown.map((s, k) => (
          <div key={k}>
            <div className="text-paper">{s.t}</div>
            {s.out && <div className="text-mute">{s.out}</div>}
          </div>
        ))}
        <div className="text-paper">
          {typed}
          <span className="caret ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[3px] bg-accentSoft" />
        </div>
        {done && cur.out && <div className="text-mute">{cur.out}</div>}
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-1 border-t border-line pt-4 text-[11px] text-mute">
          {["fork / exec", "pipe()", "dup2()", "waitpid()", "process groups", "SIGCHLD"].map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── AWS TTS ───────────────────────── */

const AWS_NODES = [
  { name: "EC2", role: "Web app" },
  { name: "API Gateway", role: "HTTP endpoint" },
  { name: "Lambda", role: "Function" },
  { name: "Amazon Polly", role: "Speech synthesis" },
  { name: "S3", role: "Audio storage" },
];

function AwsPreview() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % (AWS_NODES.length + 1)), 900);
    return () => window.clearInterval(id);
  }, [on]);

  return (
    <Frame title="Request path" right="Architecture">
      <div ref={ref} className="flex h-full flex-col justify-between gap-8">
        <ol className="flex flex-col gap-0 md:flex-row md:items-stretch">
          {AWS_NODES.map((n, k) => {
            const lit = step > k;
            const now = step === k + 1;
            return (
              <li key={n.name} className="flex flex-1 flex-col items-stretch md:flex-row md:items-center">
                <div
                  className={`flex-1 border px-3 py-4 transition-colors duration-500 md:px-2 md:py-6 ${
                    now ? "border-accent bg-accent/15" : lit ? "border-paper/30" : "border-line"
                  }`}
                >
                  <div className="label mb-2">{String(k + 1).padStart(2, "0")}</div>
                  <div className="text-[15px] font-medium leading-tight tracking-tight">{n.name}</div>
                  <div className="mt-1 text-xs text-mute">{n.role}</div>
                </div>
                {k < AWS_NODES.length - 1 && (
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="mx-auto h-6 w-6 shrink-0 rotate-90 text-mute md:mx-0 md:h-5 md:w-5 md:rotate-0"
                  >
                    <line
                      x1="2"
                      y1="12"
                      x2="20"
                      y2="12"
                      stroke={lit ? "#9d93ff" : "currentColor"}
                      strokeWidth="1.5"
                      className={now ? "flow-line" : ""}
                    />
                    <path d="M16 7l5 5-5 5" fill="none" stroke={lit ? "#9d93ff" : "currentColor"} strokeWidth="1.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ol>

        <div className="grid grid-cols-2 gap-6 border-t border-line pt-5 font-mono text-[12px] text-mute sm:text-[13px]">
          <div>
            <div className="label mb-2 !text-paper/70">In</div>
            <div className="text-paper">&ldquo;Hello from the cloud.&rdquo;</div>
          </div>
          <div>
            <div className="label mb-2 !text-paper/70">Out</div>
            <div className="text-paper">
              audio file in S3
              <span className="ml-2 text-accentSoft">{step >= AWS_NODES.length ? "● ready" : "○ …"}</span>
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Timetable: search on a grid ───────────────────────── */

type Algo = "BFS" | "DFS" | "GBFS" | "A*";
const COLS = 16;
const ROWS = 9;
const WALLS = new Set<string>();
for (let r = 0; r < 7; r++) WALLS.add(`${r},5`);
for (let r = 2; r < ROWS; r++) WALLS.add(`${r},9`);
for (let c = 11; c < 15; c++) WALLS.add(`4,${c}`);
const START: [number, number] = [4, 1];
const GOAL: [number, number] = [4, 14];

function runSearch(algo: Algo) {
  const key = (r: number, c: number) => `${r},${c}`;
  const h = (r: number, c: number) => Math.abs(r - GOAL[0]) + Math.abs(c - GOAL[1]);
  const open: { r: number; c: number; g: number; f: number; order: number }[] = [
    { r: START[0], c: START[1], g: 0, f: h(...START), order: 0 },
  ];
  const parent = new Map<string, string | null>([[key(...START), null]]);
  const gScore = new Map<string, number>([[key(...START), 0]]);
  const seen = new Set<string>();
  const visited: string[] = [];
  let counter = 1;
  let found = false;

  while (open.length) {
    let idx = 0;
    if (algo === "BFS") idx = 0;
    else if (algo === "DFS") idx = open.length - 1;
    else {
      const score = (n: (typeof open)[number]) => (algo === "GBFS" ? h(n.r, n.c) : n.g + h(n.r, n.c));
      for (let i = 1; i < open.length; i++) {
        const a = score(open[i]);
        const b = score(open[idx]);
        if (a < b || (a === b && open[i].order < open[idx].order)) idx = i;
      }
    }
    const cur = open.splice(idx, 1)[0];
    const ck = key(cur.r, cur.c);
    if (seen.has(ck)) continue;
    seen.add(ck);
    visited.push(ck);
    if (cur.r === GOAL[0] && cur.c === GOAL[1]) {
      found = true;
      break;
    }
    for (const [dr, dc] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr < 0 || nc < 0 || nr >= ROWS || nc >= COLS || WALLS.has(key(nr, nc))) continue;
      const nk = key(nr, nc);
      const ng = cur.g + 1;
      if (seen.has(nk)) continue;
      if (algo === "A*" && gScore.has(nk) && gScore.get(nk)! <= ng) continue;
      if (algo !== "A*" && parent.has(nk)) continue;
      gScore.set(nk, ng);
      parent.set(nk, ck);
      open.push({ r: nr, c: nc, g: ng, f: ng + h(nr, nc), order: counter++ });
    }
  }

  const path: string[] = [];
  if (found) {
    let p: string | null | undefined = key(...GOAL);
    while (p) {
      path.unshift(p);
      p = parent.get(p);
    }
  }
  return { visited, path };
}

function TimetablePreview() {
  const [ref, on] = useOnScreen<HTMLDivElement>();
  const [algo, setAlgo] = useState<Algo>("A*");
  const [t, setT] = useState(0);
  const result = useMemo(() => runSearch(algo), [algo]);

  useEffect(() => setT(0), [algo]);
  useEffect(() => {
    if (!on) return;
    const total = result.visited.length + result.path.length + 18;
    const id = window.setInterval(() => setT((v) => (v + 1 > total ? 0 : v + 1)), 55);
    return () => window.clearInterval(id);
  }, [on, result]);

  const visitedIdx = new Map(result.visited.map((k, i) => [k, i]));
  const pathIdx = new Map(result.path.map((k, i) => [k, i]));
  const visCount = Math.min(t, result.visited.length);
  const pathCount = Math.max(0, t - result.visited.length - 4);

  return (
    <Frame title="Search on a grid" right={`${visCount} / ${result.visited.length} nodes expanded`}>
      <div ref={ref} className="flex h-full flex-col gap-5">
        <div role="group" aria-label="Choose search algorithm" className="flex flex-wrap gap-x-5 gap-y-2">
          {(["BFS", "DFS", "GBFS", "A*"] as Algo[]).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              aria-pressed={algo === a}
              className={`ulink font-mono text-[13px] ${algo === a ? "on text-paper" : "text-mute hover:text-paper"}`}
            >
              {a}
            </button>
          ))}
          <span className="label ml-auto self-center">CSP · used for constraints</span>
        </div>

        <div
          className="grid flex-1 gap-[3px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`Visualisation of ${algo} exploring a grid from start to goal`}
        >
          {Array.from({ length: ROWS * COLS }, (_, n) => {
            const r = Math.floor(n / COLS);
            const c = n % COLS;
            const k = `${r},${c}`;
            const wall = WALLS.has(k);
            const isStart = r === START[0] && c === START[1];
            const isGoal = r === GOAL[0] && c === GOAL[1];
            const v = visitedIdx.get(k);
            const p = pathIdx.get(k);
            let bg = "rgba(244,240,232,0.04)";
            if (wall) bg = "rgba(244,240,232,0.22)";
            else if (p !== undefined && p < pathCount) bg = "#f4f0e8";
            else if (v !== undefined && v < visCount) bg = "rgba(109,93,252,0.65)";
            if (isStart) bg = "#5fd0a4";
            if (isGoal) bg = "#ef7a6b";
            return <div key={n} className="aspect-square transition-colors duration-200" style={{ backgroundColor: bg }} />;
          })}
        </div>

        <p className="label flex flex-wrap gap-x-5 gap-y-1">
          <span className="text-bid">■ start</span>
          <span className="text-ask">■ goal</span>
          <span className="text-accentSoft">■ explored</span>
          <span className="text-paper">■ path</span>
        </p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Placement: regularization ───────────────────────── */

const BETA = [3.2, -2.4, 1.6, -0.9, 0.5, 0.2];

const soft = (b: number, t: number) => Math.sign(b) * Math.max(Math.abs(b) - t, 0);

function PlacementPreview() {
  const [alpha, setAlpha] = useState(0.8);
  const models = [
    { name: "Ridge", f: (b: number) => b / (1 + alpha) },
    { name: "Lasso", f: (b: number) => soft(b, alpha) },
    { name: "Elastic Net", f: (b: number) => soft(b, alpha * 0.5) / (1 + alpha * 0.5) },
  ];
  const max = 3.4;

  return (
    <Frame title="Regularisation, one slider" right="Illustrative coefficients">
      <div className="flex h-full flex-col gap-6">
        <label className="flex items-center gap-4">
          <span className="label whitespace-nowrap !text-paper/80">
            alpha <span className="tabular-nums text-accentSoft">{alpha.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.05}
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            aria-label="Regularisation strength alpha"
            className="h-px w-full cursor-pointer appearance-none bg-paper/30 accent-[#9d93ff]"
          />
        </label>

        <div className="flex flex-1 flex-col justify-between gap-5">
          {models.map((m) => (
            <div key={m.name}>
              <div className="label mb-2 !text-paper/80">{m.name}</div>
              <div className="flex flex-col gap-[5px]">
                {BETA.map((b, i) => {
                  const v = m.f(b);
                  const w = (Math.abs(v) / max) * 50;
                  const zero = Math.abs(v) < 0.005;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-5 font-mono text-[10px] text-mute">x{i + 1}</span>
                      <div className="relative h-[7px] flex-1 bg-paper/[0.04]">
                        <span className="absolute inset-y-[-2px] left-1/2 w-px bg-paper/25" />
                        <motion.span
                          className={`absolute inset-y-0 ${v >= 0 ? "left-1/2" : "right-1/2"} ${
                            zero ? "bg-ask" : "bg-accentSoft"
                          }`}
                          animate={{ width: `${zero ? 0.8 : w}%` }}
                          transition={{ type: "spring", stiffness: 260, damping: 28 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-mute">
          Orthonormal-design approximation of each penalty on made-up coefficients. Lasso drives small
          weights to exactly zero; Ridge only shrinks them.
        </p>
      </div>
    </Frame>
  );
}

export default function Preview({ id }: { id: ProjectKind }) {
  switch (id) {
    case "railsync":
      return <RailSyncPreview />;
    case "shellcraft":
      return <ShellcraftPreview />;
    case "aws":
      return <AwsPreview />;
    case "timetable":
      return <TimetablePreview />;
    case "placement":
      return <PlacementPreview />;
  }
}
