"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Pause, Play, RotateCcw } from "lucide-react";
import { MARKET_TERMS } from "@/lib/data";
import { SimBook, toPrice, type Level, type Snapshot } from "@/lib/orderbook";
import { Reveal, RevealText } from "./Reveal";

const fmt = (ticks: number) => toPrice(ticks).toFixed(2);
const ROWS = 8;

function Ladder({ snap }: { snap: Snapshot }) {
  const asks = snap.asks.slice(0, ROWS).slice().reverse();
  const bids = snap.bids.slice(0, ROWS);
  const maxCum = Math.max(snap.asks[ROWS - 1]?.cum ?? 1, snap.bids[ROWS - 1]?.cum ?? 1);
  const prev = useRef<Map<string, number>>(new Map());
  const next = new Map<string, number>();

  const row = (l: Level, side: "ask" | "bid", best: boolean) => {
    const id = `${side}-${l.ticks}`;
    const before = prev.current.get(id);
    next.set(id, l.qty);
    const flash = before === undefined ? "" : l.qty > before ? "flash-up" : l.qty < before ? "flash-down" : "";
    const w = (l.cum / maxCum) * 100;
    return (
      <div
        key={`${id}-${l.qty}`}
        className={`relative grid grid-cols-[1fr_1fr_1fr] items-center px-3 py-[5px] font-mono text-[12px] tabular-nums sm:text-[13px] ${flash}`}
        role="row"
      >
        <span
          aria-hidden
          className={`absolute inset-y-0 right-0 ${side === "ask" ? "bg-ask/[0.12]" : "bg-bid/[0.12]"}`}
          style={{ width: `${w}%` }}
        />
        <span className={`relative ${side === "ask" ? "text-ask" : "text-bid"} ${best ? "font-semibold" : ""}`}>
          {fmt(l.ticks)}
        </span>
        <span className="relative text-right text-paper/90">{l.qty}</span>
        <span className="relative text-right text-mute">{l.cum}</span>
      </div>
    );
  };

  // update the "previous" map after render commits
  useEffect(() => {
    prev.current = next;
  });

  return (
    <div role="table" aria-label="Simulated limit order book ladder" className="text-sm">
      <div className="grid grid-cols-[1fr_1fr_1fr] px-3 pb-2 label" role="row">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Cumulative</span>
      </div>
      {asks.map((l, i) => row(l, "ask", i === asks.length - 1))}
      <div
        className="my-1 grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-y border-line px-3 py-2.5 font-mono text-[12px] tabular-nums"
        role="row"
      >
        <span className="text-mute">
          Spread <span className="text-paper">{fmt(snap.spreadTicks)}</span>
        </span>
        <span className="text-[15px] font-semibold text-paper">{fmt(snap.mid)}</span>
        <span className="text-right text-mute">{snap.spreadTicks} tick</span>
      </div>
      {bids.map((l, i) => row(l, "bid", i === 0))}
    </div>
  );
}

function DepthChart({ snap }: { snap: Snapshot }) {
  const W = 420;
  const H = 190;
  const base = H - 6;
  const bids = snap.bids.slice().reverse(); // lowest price first
  const asks = snap.asks;
  const lo = bids[0].ticks;
  const hi = asks[asks.length - 1].ticks;
  const maxCum = Math.max(bids[0].cum, asks[asks.length - 1].cum);
  const x = (t: number) => ((t - lo) / (hi - lo)) * W;
  const y = (c: number) => base - (c / maxCum) * (H - 24);

  const bidPath = useMemo(() => {
    let d = `M ${x(bids[0].ticks)} ${y(bids[0].cum)}`;
    for (let k = 1; k < bids.length; k++) {
      d += ` L ${x(bids[k].ticks)} ${y(bids[k - 1].cum)} L ${x(bids[k].ticks)} ${y(bids[k].cum)}`;
    }
    d += ` L ${x(snap.bestBid)} ${base}`;
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  const askPath = useMemo(() => {
    let d = `M ${x(asks[0].ticks)} ${base} L ${x(asks[0].ticks)} ${y(asks[0].cum)}`;
    for (let k = 1; k < asks.length; k++) {
      d += ` L ${x(asks[k].ticks)} ${y(asks[k - 1].cum)} L ${x(asks[k].ticks)} ${y(asks[k].cum)}`;
    }
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Cumulative market depth chart: bid side in green on the left, ask side in red on the right"
    >
      <line x1="0" x2={W} y1={base} y2={base} stroke="rgba(244,240,232,0.18)" />
      <path d={`${bidPath} L ${x(bids[0].ticks)} ${base} Z`} fill="rgba(95,208,164,0.14)" />
      <path d={bidPath} fill="none" stroke="#5fd0a4" strokeWidth="1.5" />
      <path d={`${askPath} L ${x(asks[asks.length - 1].ticks)} ${base} Z`} fill="rgba(239,122,107,0.14)" />
      <path d={askPath} fill="none" stroke="#ef7a6b" strokeWidth="1.5" />
      <line
        x1={x(snap.mid)}
        x2={x(snap.mid)}
        y1="6"
        y2={base}
        stroke="rgba(244,240,232,0.35)"
        strokeDasharray="2 4"
      />
      <text x={x(snap.mid) + 6} y="16" fill="rgba(244,240,232,0.6)" fontSize="9" fontFamily="var(--font-mono)">
        MID {fmt(snap.mid)}
      </text>
      <text x="2" y={H - 12} fill="rgba(140,140,148,1)" fontSize="9" fontFamily="var(--font-mono)">
        {fmt(lo)}
      </text>
      <text x={W - 2} y={H - 12} textAnchor="end" fill="rgba(140,140,148,1)" fontSize="9" fontFamily="var(--font-mono)">
        {fmt(hi)}
      </text>
    </svg>
  );
}

export default function Markets() {
  const reduce = useReducedMotion();
  const bookRef = useRef<SimBook | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [visible, setVisible] = useState(false);
  const [events, setEvents] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const init = useCallback(() => {
    bookRef.current = new SimBook(7);
    setSnap(bookRef.current.snapshot(12));
    setEvents(0);
  }, []);

  useEffect(() => {
    init();
  }, [init]);

  // Reduced motion: start paused. The visitor can still press play or step the book by hand.
  useEffect(() => {
    if (reduce) setRunning(false);
  }, [reduce]);

  // Only simulate while the terminal is on screen.
  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running || !visible) return;
    const id = window.setInterval(() => {
      const b = bookRef.current;
      if (!b) return;
      b.step();
      setSnap(b.snapshot(12));
      setEvents((n) => n + 1);
    }, 420 / speed);
    return () => window.clearInterval(id);
  }, [running, visible, speed]);

  const send = (side: "buy" | "sell") => {
    const b = bookRef.current;
    if (!b) return;
    b.market(side, 120);
    setSnap(b.snapshot(12));
    setEvents((n) => n + 1);
  };

  const stats = useMemo(() => {
    if (!snap) return null;
    const bidDepth = snap.bids.reduce((s, l) => s + l.qty, 0);
    const askDepth = snap.asks.reduce((s, l) => s + l.qty, 0);
    return { bidDepth, askDepth, share: (bidDepth / (bidDepth + askDepth)) * 100 };
  }, [snap]);

  const btn =
    "ulink inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-paper/80 hover:text-paper disabled:opacity-40";

  return (
    <section id="markets" aria-labelledby="markets-h" className="relative border-t border-line bg-coal py-[clamp(6rem,12vw,12rem)]">
      <div className="wrap">
        <div className="mb-[clamp(3rem,6vw,6rem)] grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 lg:col-span-8">
            <Reveal className="mb-8 flex items-center gap-4">
              <span className="label text-accentSoft">04</span>
              <span className="h-px w-10 bg-line" />
              <span className="label">Quantitative finance &amp; market microstructure</span>
            </Reveal>
            <RevealText text={"Where technology\nmeets *financial*\nmarkets."} className="h-lg" />
            <span id="markets-h" className="sr-only">
              Where technology meets financial markets.
            </span>
          </div>
          <Reveal delay={0.15} className="col-span-12 self-end lg:col-span-4">
            <p className="max-w-[40ch] text-base leading-[1.7] text-paper/80 md:text-lg">
              My minor is in Order Book Dynamics and High Frequency Trading Systems. I&rsquo;m interested in how
              modern markets actually run: algorithms, order matching, liquidity and market structure, seen as an
              engineering problem.
            </p>
          </Reveal>
        </div>

        {/* Terminal */}
        <div ref={root} className="border border-line bg-ink">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="label !text-paper">SAMPLE-1 · Limit order book</span>
              <span className="border border-accent/60 px-2 py-[3px] font-mono text-[10px] uppercase tracking-[0.14em] text-accentSoft">
                Simulated · sample data · not exchange data
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" className={btn} onClick={() => setRunning((r) => !r)} aria-pressed={running}>
                {running ? <Pause size={13} /> : <Play size={13} />}
                {running ? "Pause" : "Run"}
              </button>
              <span className="flex items-center gap-3" role="group" aria-label="Simulation speed">
                {[1, 2, 4].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    aria-pressed={speed === s}
                    className={`ulink font-mono text-[12px] ${speed === s ? "on text-paper" : "text-mute hover:text-paper"}`}
                  >
                    {s}×
                  </button>
                ))}
              </span>
              <button type="button" className={btn} onClick={init}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          {!snap || !stats ? (
            <div className="h-[560px]" aria-busy="true" />
          ) : (
            <div className="grid grid-cols-12 gap-px bg-line">
              {/* Ladder */}
              <div className="col-span-12 bg-ink p-4 lg:col-span-5">
                <Ladder snap={snap} />
              </div>

              {/* Depth + stats */}
              <div className="col-span-12 flex flex-col gap-6 bg-ink p-4 md:col-span-7 lg:col-span-4">
                <div>
                  <p className="label mb-3">Market depth · cumulative size</p>
                  <DepthChart snap={snap} />
                </div>

                <dl className="grid grid-cols-2 gap-x-6 gap-y-4 font-mono text-[13px] tabular-nums">
                  {[
                    ["Best bid", fmt(snap.bestBid), "text-bid"],
                    ["Best ask", fmt(snap.bestAsk), "text-ask"],
                    ["Spread", `${fmt(snap.spreadTicks)}`, "text-paper"],
                    ["Mid price", fmt(snap.mid), "text-paper"],
                    ["Bid liquidity", `${stats.bidDepth}`, "text-bid"],
                    ["Ask liquidity", `${stats.askDepth}`, "text-ask"],
                  ].map(([k, v, c]) => (
                    <div key={k} className="border-t border-line pt-2">
                      <dt className="label mb-1">{k}</dt>
                      <dd className={c}>{v}</dd>
                    </div>
                  ))}
                </dl>

                <div aria-label={`Bid share of displayed liquidity ${stats.share.toFixed(0)} percent`}>
                  <div className="mb-2 flex justify-between label">
                    <span>Bid share</span>
                    <span className="tabular-nums">{stats.share.toFixed(0)} / {(100 - stats.share).toFixed(0)}</span>
                  </div>
                  <div className="flex h-[3px] w-full bg-ask/70">
                    <span className="block bg-bid transition-[width] duration-500" style={{ width: `${stats.share}%` }} />
                  </div>
                </div>
              </div>

              {/* Queue + tape */}
              <div className="col-span-12 flex flex-col gap-7 bg-ink p-4 md:col-span-5 lg:col-span-3">
                <div>
                  <p className="label mb-1">Price-time priority</p>
                  <p className="mb-3 text-xs leading-relaxed text-mute">
                    Queue resting at the best bid. First in, first filled.
                  </p>
                  <ol className="font-mono text-[12px] tabular-nums">
                    {snap.queueBid.slice(0, 5).map((o, i) => (
                      <li
                        key={o.id}
                        className={`flex items-center justify-between border-t border-line py-[5px] ${
                          i === 0 ? "text-paper" : "text-mute"
                        }`}
                      >
                        <span>#{o.id}</span>
                        <span>{o.qty}</span>
                        <span className="w-16 text-right text-[10px] uppercase tracking-[0.1em] text-accentSoft">
                          {i === 0 ? "fills first" : `queue ${i + 1}`}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex-1">
                  <p className="label mb-3">Tape</p>
                  <ol className="min-h-[7.5rem] font-mono text-[12px] tabular-nums" aria-live="off">
                    {snap.tape.length === 0 && <li className="text-mute">Waiting for the first trade…</li>}
                    {snap.tape.slice(0, 6).map((t) => (
                      <li key={t.id} className="flex items-center justify-between border-t border-line py-[5px]">
                        <span className={t.aggressor === "buy" ? "text-bid" : "text-ask"}>{fmt(t.ticks)}</span>
                        <span className="text-paper/80">{t.qty}</span>
                        <span className="w-10 text-right text-[10px] uppercase text-mute">{t.aggressor}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col gap-3 border-t border-line pt-4">
                  <p className="label">Send an order · 120 lots</p>
                  <div className="flex gap-6">
                    <button type="button" onClick={() => send("buy")} className={`${btn} !text-bid`}>
                      Market buy
                    </button>
                    <button type="button" onClick={() => send("sell")} className={`${btn} !text-ask`}>
                      Market sell
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-mute">
                    Your order walks the simulated book from the best price outward.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2.5">
            <span className="label">Tick 0.05 · sizes in lots · prices in sample units</span>
            <span className="label tabular-nums">{events} events processed</span>
          </div>
        </div>

        {/* Vocabulary */}
        <div className="mt-[clamp(4rem,8vw,8rem)] grid grid-cols-12 gap-x-6">
          <div className="col-span-12 lg:col-span-3">
            <p className="label sticky top-28">The vocabulary</p>
          </div>
          <ul className="col-span-12 grid gap-x-10 md:grid-cols-2 lg:col-span-9">
            {MARKET_TERMS.map((t, i) => (
              <Reveal as="li" key={t.term} delay={(i % 2) * 0.08} y={18} className="group border-t border-line py-7">
                <h3 className="text-2xl font-medium tracking-tight transition-colors group-hover:text-accentSoft md:text-[1.7rem]">
                  {t.term}
                </h3>
                <p className="mt-3 max-w-[40ch] text-[15px] leading-relaxed text-mute">{t.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
