"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Readout, fmt, clamp } from "./kit";

/* 3.2 Absolute extrema on an interval */
export function ExtremeSim() {
  const f = (x: number) => x ** 3 / 3 - x + 1;
  const [a, setA] = useState(-2);
  const [b, setB] = useState(1.5);
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const cands = [lo, hi, ...[-1, 1].filter((c) => c > lo && c < hi)];
  const vals = cands.map((c) => [c, f(c)] as const);
  const mx = vals.reduce((m, v) => (v[1] > m[1] ? v : m));
  const mn = vals.reduce((m, v) => (v[1] < m[1] ? v : m));
  return (
    <Sim
      hint="Test the endpoints + critical points. Biggest wins max, smallest wins min."
      readout={<Readout items={[
        ...vals.map(([c, y]) => [`f(${fmt(c)})`, fmt(y), C.text] as [string, string, string]),
        ["abs max", fmt(mx[1]), C.amber], ["abs min", fmt(mn[1]), C.cyan],
      ]} />}
      controls={<>
        <Slider label="a (left end)" value={a} min={-2.5} max={2.5} onChange={setA} color={C.blue} />
        <Slider label="b (right end)" value={b} min={-2.5} max={2.5} onChange={setB} color={C.pink} />
      </>}
    >
      <Plot x0={-3} x1={3} y0={-3} y1={5}>
        {(p) => <>
          {p.area(f, lo, hi, C.violet, 0.12, () => p.y0)}
          {p.curve(f, C.dim, { w: 1.5, glow: false })}
          {p.curve(f, C.violet, { a: lo, b: hi, w: 3 })}
          {vals.map(([c, y], i) => <g key={i}>{p.dot(c, y, C.text, { r: 4 })}</g>)}
          {p.dot(mx[0], mx[1], C.amber, { r: 8 })}
          {p.dot(mn[0], mn[1], C.cyan, { r: 8 })}
          {p.text(mx[0], mx[1], "MAX", C.amber, { dy: -14, anchor: "middle" })}
          {p.text(mn[0], mn[1], "MIN", C.cyan, { dy: 24, anchor: "middle" })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 3.3b Shortest distance from a point to a parabola */
export function DistanceSim() {
  const [x, setX] = useState(2);
  const P = [3, 0];
  const D = (t: number) => Math.hypot(t - P[0], t * t - P[1]);
  return (
    <Sim
      hint="Drag the point along y = x². Minimize D(x) = √((x−3)² + x⁴)."
      readout={<Readout items={[["point", `(${fmt(x)}, ${fmt(x * x)})`, C.amber], ["distance", fmt(D(x), 2), C.pink], ["min", `√5 ≈ ${fmt(Math.sqrt(5), 2)} at x = 1`, C.dim]]} />}
    >
      <div className="stack">
        <Plot x0={-2.5} x1={4.5} y0={-1} y1={4.5} H={240} onDrag={(t) => setX(clamp(t, -2, 2.1))}>
          {(p) => <>
            {p.curve((t) => t * t, C.blue)}
            {p.seg(P[0], P[1], x, x * x, C.pink, 2.5)}
            {p.dot(P[0], P[1], C.white)}
            {p.text(P[0], P[1], "(3, 0)", C.white, { dx: 8, dy: -8 })}
            {p.dot(x, x * x, C.amber, { handle: true })}
          </>}
        </Plot>
        <Plot x0={-2.5} x1={4.5} y0={0} y1={6} H={130} yLabel="D(x)" onDrag={(t) => setX(clamp(t, -2, 2.1))}>
          {(p) => <>{p.curve(D, C.pink, { b: 2.2 })}{p.dot(x, D(x), C.amber)}{p.dot(1, D(1), C.green, { r: 4 })}</>}
        </Plot>
      </div>
    </Sim>
  );
}

