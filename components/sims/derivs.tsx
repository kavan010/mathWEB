"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, deriv, clamp, useLoop, PlayButton } from "./kit";

/* 2.1 The derivative function: trace f' from tangent slopes */
const FNS = {
  "x²": (x: number) => x * x / 2,
  "x³−3x": (x: number) => (x ** 3 - 3 * x) / 3,
  "|x|": (x: number) => Math.abs(x),
  wave: (x: number) => Math.sin(x) + 0.3 * x,
} as const;

export function DerivTraceSim() {
  const [k, setK] = useState<keyof typeof FNS>("x³−3x");
  const [x, setX] = useState(-2);
  const f = FNS[k];
  const fp = (t: number) => deriv(f, t);
  const m = fp(x);
  const corner = k === "|x|" && Math.abs(x) < 0.08;
  return (
    <Sim
      hint="Drag across the top graph. The slope of the green line gets plotted below."
      readout={<Readout items={[["x", fmt(x), C.amber], ["f′(x)", corner ? "undefined" : fmt(m), C.green]]} />}
      controls={<Pills options={Object.keys(FNS) as (keyof typeof FNS)[]} value={k} onChange={(v) => { setK(v); setX(-2); }} />}
    >
      <div className="stack">
        <Plot x0={-3.2} x1={3.2} y0={-3} y1={3.5} H={220} yLabel="f(x)" onDrag={(t) => setX(clamp(t, -3.1, 3.1))}>
          {(p) => <>
            {p.curve(f, C.blue)}
            {!corner && p.tangent(x, f(x), m, C.green, 2)}
            {p.dot(x, f(x), C.amber, { handle: true })}
          </>}
        </Plot>
        <Plot x0={-3.2} x1={3.2} y0={-2.5} y1={3} H={170} yLabel="f′(x)" onDrag={(t) => setX(clamp(t, -3.1, 3.1))}>
          {(p) => <>
            {p.curve(fp, C.green, { op: 0.15, glow: false })}
            {p.curve(fp, C.green, { b: x })}
            {!corner && p.dot(x, m, C.green)}
            {p.vline(x, C.amber + "66")}
          </>}
        </Plot>
      </div>
    </Sim>
  );
}

/* 2.2 Power rule */
export function PowerRuleSim() {
  const [n, setN] = useState(3);
  const [x, setX] = useState(1.2);
  const f = (t: number) => (t <= 0 && !Number.isInteger(n) ? NaN : Math.pow(t, n));
  const fp = (t: number) => (n === 0 ? 0 : t <= 0 && !Number.isInteger(n - 1) ? NaN : n * Math.pow(t, n - 1));
  return (
    <Sim
      hint="Drag to move the point. Bring the power down, subtract one."
      readout={<Readout items={[
        ["f(x)", `x^${fmt(n, 1)}`, C.blue],
        ["f′(x)", n === 0 ? "0" : `${fmt(n, 1)}x^${fmt(n - 1, 1)}`, C.pink],
        ["slope at x", fmt(fp(x)), C.green],
      ]} />}
      controls={<Slider label="power n" value={n} min={0} max={4} step={0.5} onChange={setN} d={1} />}
    >
      <Plot x0={-2.5} x1={2.5} y0={-3} y1={5} onDrag={(t) => setX(clamp(t, -2.4, 2.4))}>
        {(p) => <>
          {p.curve(fp, C.pink, { dash: "7 6", w: 2 })}
          {p.curve(f, C.blue)}
          {isFinite(f(x)) && p.tangent(x, f(x), fp(x), C.green, 1.8)}
          {isFinite(f(x)) && p.dot(x, f(x), C.amber, { handle: true })}
          {isFinite(fp(x)) && p.dot(x, fp(x), C.pink)}
        </>}
      </Plot>
    </Sim>
  );
}

/* 2.3 Product rule: growing rectangle */
export function ProductRuleSim() {
  const [x, setX] = useState(1.5);
  const [dx, setDx] = useState(0.35);
  const u = (t: number) => t + 1;       // width
  const v = (t: number) => 0.5 * t + 1.5; // height
  const U = u(x), V = v(x), dU = u(x + dx) - U, dV = v(x + dx) - V;
  return (
    <Sim
      hint="Area = u·v. When x grows, the new area is a u·dv strip + a v·du strip (+ a tiny corner)."
      readout={<Readout items={[
        ["v·du", fmt(V * dU, 2), C.blue],
        ["u·dv", fmt(U * dV, 2), C.pink],
        ["du·dv", fmt(dU * dV, 2), C.amber],
      ]} />}
      controls={<>
        <Slider label="x" value={x} min={0.2} max={2.5} onChange={setX} />
        <Slider label="dx" value={dx} min={0.01} max={0.8} onChange={setDx} color={C.amber} />
      </>}
    >
      <Plot x0={-0.6} x1={5.2} y0={-0.6} y1={3.6} axes={false}>
        {(p) => <>
          {p.poly([[0, 0], [U, 0], [U, V], [0, V]], C.violet, 0.35, true)}
          {p.poly([[U, 0], [U + dU, 0], [U + dU, V], [U, V]], C.blue, 0.6, true)}
          {p.poly([[0, V], [U, V], [U, V + dV], [0, V + dV]], C.pink, 0.6, true)}
          {p.poly([[U, V], [U + dU, V], [U + dU, V + dV], [U, V + dV]], C.amber, 0.8, true)}
          {p.text(U / 2, V / 2, "u·v", C.white, { anchor: "middle", size: 18 })}
          {p.text(U / 2, -0.1, `u = ${fmt(U)}`, C.text, { anchor: "middle", dy: 14 })}
          {p.text(-0.1, V / 2, `v = ${fmt(V)}`, C.text, { anchor: "end" })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 2.5 Chain rule: gears */
function gearPath(r: number, teeth: number) {
  let d = "";
  const N = teeth * 4;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = i % 4 < 2 ? r + 5 : r - 3;
    d += `${i ? "L" : "M"}${(rr * Math.cos(a)).toFixed(1)},${(rr * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
}

