/**
 * A tiny limit-order-book simulator. Everything it produces is SIMULATED SAMPLE DATA.
 *
 * Model:
 *  - Prices are integer ticks (1 tick = 0.05) so there are no floating point surprises.
 *  - Each price level is a FIFO queue of orders: price priority across levels,
 *    time priority within a level.
 *  - Market orders walk the opposite side from the best price outward.
 */

export const TICK = 0.05;
export const toPrice = (ticks: number) => ticks * TICK;

export type Order = { id: number; qty: number };
export type Side = "bid" | "ask";
export type Trade = { id: number; ticks: number; qty: number; aggressor: "buy" | "sell" };
export type Level = { ticks: number; qty: number; orders: number; cum: number };
export type Snapshot = {
  bids: Level[]; // best first
  asks: Level[]; // best first
  bestBid: number;
  bestAsk: number;
  spreadTicks: number;
  mid: number;
  queueBid: Order[];
  queueAsk: Order[];
  tape: Trade[];
  seq: number;
};

/** Small deterministic PRNG so the first paint matches between server and client. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class SimBook {
  private bids = new Map<number, Order[]>();
  private asks = new Map<number, Order[]>();
  private nextId = 1001;
  private tradeId = 1;
  private tape: Trade[] = [];
  private seq = 0;
  private rng: () => number;

  constructor(seed = 7, mid = 2000) {
    this.rng = mulberry32(seed);
    for (let i = 0; i < 16; i++) {
      this.seedLevel("bid", mid - 1 - i);
      this.seedLevel("ask", mid + 1 + i);
    }
  }

  private seedLevel(side: Side, ticks: number) {
    const n = 1 + Math.floor(this.rng() * 3);
    for (let i = 0; i < n; i++) this.push(side, ticks, this.randQty());
  }

  private randQty() {
    return 10 + Math.floor(this.rng() * 29) * 10;
  }

  private book(side: Side) {
    return side === "bid" ? this.bids : this.asks;
  }

  private push(side: Side, ticks: number, qty: number) {
    const b = this.book(side);
    const q = b.get(ticks) ?? [];
    q.push({ id: this.nextId++, qty });
    b.set(ticks, q);
  }

  bestBid() {
    return Math.max(...this.bids.keys());
  }
  bestAsk() {
    return Math.min(...this.asks.keys());
  }

  /** Aggressive order: consumes liquidity strictly in price-time priority. */
  market(side: "buy" | "sell", qty: number) {
    const book = side === "buy" ? this.asks : this.bids;
    let left = qty;
    while (left > 0 && book.size > 1) {
      const px = side === "buy" ? Math.min(...book.keys()) : Math.max(...book.keys());
      const q = book.get(px)!;
      while (left > 0 && q.length) {
        const head = q[0];
        const fill = Math.min(head.qty, left);
        head.qty -= fill;
        left -= fill;
        this.tape.unshift({ id: this.tradeId++, ticks: px, qty: fill, aggressor: side });
        if (head.qty === 0) q.shift();
      }
      if (!q.length) book.delete(px);
    }
    this.tape = this.tape.slice(0, 14);
    this.seq++;
  }

  private limit() {
    const side: Side = this.rng() < 0.5 ? "bid" : "ask";
    const bb = this.bestBid();
    const ba = this.bestAsk();
    // Exponentially distributed distance from the touch: most orders rest near the best price.
    const k = Math.floor(-Math.log(1 - this.rng()) * 2.6);
    let px: number;
    if (side === "bid") {
      px = bb + 1 - k;
      if (px >= ba) px = bb;
    } else {
      px = ba - 1 + k;
      if (px <= bb) px = ba;
    }
    this.push(side, px, this.randQty());
  }

  private cancel() {
    const side: Side = this.rng() < 0.5 ? "bid" : "ask";
    const book = this.book(side);
    if (book.size <= 6) return;
    const prices = [...book.keys()].sort((a, b) => (side === "bid" ? b - a : a - b)).slice(0, 8);
    const px = prices[Math.floor(this.rng() * prices.length)];
    const q = book.get(px)!;
    q.splice(Math.floor(this.rng() * q.length), 1);
    if (!q.length) book.delete(px);
  }

  private replenish() {
    for (const side of ["bid", "ask"] as Side[]) {
      const book = this.book(side);
      while (book.size < 14) {
        const edge = side === "bid" ? Math.min(...book.keys()) - 1 : Math.max(...book.keys()) + 1;
        this.seedLevel(side, edge);
      }
      // keep memory bounded: drop very deep levels
      if (book.size > 26) {
        const far = [...book.keys()].sort((a, b) => (side === "bid" ? a - b : b - a))[0];
        book.delete(far);
      }
    }
  }

  step() {
    const r = this.rng();
    if (r < 0.52) this.limit();
    else if (r < 0.8) this.cancel();
    else this.market(this.rng() < 0.5 ? "buy" : "sell", 20 + Math.floor(this.rng() * 20) * 10);
    this.replenish();
    this.seq++;
  }

  snapshot(depth = 12): Snapshot {
    const build = (side: Side) => {
      const book = this.book(side);
      const prices = [...book.keys()].sort((a, b) => (side === "bid" ? b - a : a - b)).slice(0, depth);
      let cum = 0;
      return prices.map((ticks) => {
        const q = book.get(ticks)!;
        const qty = q.reduce((s, o) => s + o.qty, 0);
        cum += qty;
        return { ticks, qty, orders: q.length, cum };
      });
    };
    const bids = build("bid");
    const asks = build("ask");
    const bestBid = bids[0].ticks;
    const bestAsk = asks[0].ticks;
    return {
      bids,
      asks,
      bestBid,
      bestAsk,
      spreadTicks: bestAsk - bestBid,
      mid: (bestBid + bestAsk) / 2,
      queueBid: (this.bids.get(bestBid) ?? []).map((o) => ({ ...o })),
      queueAsk: (this.asks.get(bestAsk) ?? []).map((o) => ({ ...o })),
      tape: this.tape.map((t) => ({ ...t })),
      seq: this.seq,
    };
  }
}
