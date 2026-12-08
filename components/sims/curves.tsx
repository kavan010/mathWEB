"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, deriv, clamp, useLoop, PlayButton, Fn } from "./kit";

/** sign-change roots of g on [a,b] */
export function roots(g: Fn, a: number, b: number, n = 600) {
  const out: number[] = [];
  let px = a, py = g(a);
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n, y = g(x);
    if (isFinite(py) && isFinite(y) && py * y <= 0 && Math.abs(y - py) < 5) {
      let lo = px, hi = x;
      for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      const r = (lo + hi) / 2;
      if (!out.length || Math.abs(out[out.length - 1] - r) > 1e-3) out.push(r);
    }
    px = x; py = y;
  }
  return out;
}

/** draw f split into pieces colored by sign of g */
function signColored(p: Parameters<Parameters<typeof Plot>[0]["children"]>[0], f: Fn, g: Fn, pos: string, neg: string, w = 3) {
  const cuts = [p.x0, ...roots(g, p.x0, p.x1), p.x1];
  return cuts.slice(1).map((b, i) => {
    const a = cuts[i];
    return <g key={i}>{p.curve(f, g((a + b) / 2) >= 0 ? pos : neg, { a, b, w })}</g>;
  });
}

/* 3.1 Motion: s, v, a */
export function MotionSim() {
  const s = (t: number) => t ** 3 - 6 * t * t + 9 * t;
  const v = (t: number) => 3 * t * t - 12 * t + 9;
  const a = (t: number) => 6 * t - 12;
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);
  useLoop(play, (dt) => setT((x) => (x + dt * 0.6 > 4.5 ? 0 : x + dt * 0.6)));
  const st = Math.abs(v(t)) < 0.15 ? "at rest" : v(t) * a(t) > 0 ? "speeding up" : "slowing down";
  const trackX = (x: number) => 40 + (x / 20) * 560 + 140;
  return (
    <Sim
      readout={<Readout items={[
        ["s(t)", fmt(s(t)), C.blue], ["v(t)", fmt(v(t)), C.pink], ["a(t)", fmt(a(t)), C.amber],
        ["speed", fmt(Math.abs(v(t))), C.white], ["", st, st === "speeding up" ? C.green : st === "at rest" ? C.cyan : C.red],
      ]} />}
      controls={<>
        <Slider label="time t" value={t} min={0} max={4.5} onChange={(x) => { setPlay(false); setT(x); }} color={C.white} />
        <PlayButton playing={play} onClick={() => setPlay(!play)} />
      </>}
    >
      <div className="stack">
        <svg viewBox="0 0 640 70" className="plot">
          <line x1={20} x2={620} y1={40} y2={40} stroke={C.dim} />
          {[-4, 0, 4, 8, 12, 16].map((k) => <g key={k}><line x1={trackX(k)} x2={trackX(k)} y1={35} y2={45} stroke={C.dim} />
            <text x={trackX(k)} y={62} fill={C.dim} fontSize={10} textAnchor="middle" fontFamily="var(--font-mono)">{k}</text></g>)}
          <circle cx={trackX(s(t))} cy={40} r={11} fill={C.blue} />
          {Math.abs(v(t)) > 0.15 && (
            <line x1={trackX(s(t))} x2={trackX(s(t)) + clamp(v(t), -9, 9) * 7} y1={18} y2={18} stroke={C.pink} strokeWidth={3} markerEnd="" />
          )}
        </svg>
        <Plot x0={-0.2} x1={4.6} y0={-13} y1={20} H={280} xLabel="t">
          {(p) => <>
            {p.curve(a, C.amber, { w: 2 })}
            {p.curve(v, C.pink, { w: 2 })}
            {p.curve(s, C.blue)}
            {p.vline(t, C.white + "55")}
            {p.dot(t, s(t), C.blue)}{p.dot(t, v(t), C.pink)}{p.dot(t, a(t), C.amber)}
            {p.text(4.3, s(4.3), "s", C.blue, { dx: 6 })}
            {p.text(4.3, v(4.3), "v", C.pink, { dx: 6 })}
            {p.text(4.3, a(4.3), "a", C.amber, { dx: 6, dy: 14 })}
          </>}
        </Plot>
      </div>
    </Sim>
  );
}

/* 4.1 / 4.2 Increasing / decreasing & critical points */
export function IncDecSim({ given = "f" }: { given?: "f" | "fprime" }) {
  const [q, setQ] = useState(2);
  const f = (x: number) => x ** 4 / 4 - (q * x * x) / 2 + 0.4 * x;
  const fp = (x: number) => x ** 3 - q * x + 0.4;
  const crit = roots(fp, -3, 3);
  const fPlot = (
    <Plot x0={-2.6} x1={2.6} y0={-4} y1={3} H={200} yLabel={given === "f" ? "given: f" : "f"}>
      {(p) => <>
        {signColored(p, f, fp, C.green, C.red)}
        {crit.map((c, i) => <g key={i}>{p.dot(c, f(c), C.amber)}</g>)}
      </>}
    </Plot>
  );
  const fpPlot = (
    <Plot x0={-2.6} x1={2.6} y0={-5} y1={5} H={170} yLabel={given === "fprime" ? "given: f′" : "f′"}>
      {(p) => <>
        {p.area((x) => Math.max(0, fp(x)), -2.6, 2.6, C.green, 0.2)}
        {p.area((x) => Math.min(0, fp(x)), -2.6, 2.6, C.red, 0.2)}
        {p.curve(fp, C.violet, { w: 2 })}
        {crit.map((c, i) => <g key={i}>{p.dot(c, 0, C.amber, { r: 4 })}</g>)}
      </>}
    </Plot>
  );
  return (
    <Sim
      hint={given === "fprime" ? "Given f′ (top): where f′ > 0, f goes up (green); where f′ < 0, f goes down (red)." : "Given f (top): critical points are where f′ = 0. f′ changes + to − → max; − to + → min."}
      readout={<Readout items={crit.map((c, i) => {
        const type = fp(c - 0.01) < 0 && fp(c + 0.01) > 0 ? "local min" : fp(c - 0.01) > 0 && fp(c + 0.01) < 0 ? "local max" : "neither";
        return [`x = ${fmt(c)}`, type, type === "local min" ? C.cyan : C.amber] as [string, string, string];
      })} />}
      controls={<Slider label="shape q" value={q} min={-1} max={3.5} onChange={setQ} />}
    >
      <div className="stack">
        {given === "fprime" ? <>{fpPlot}{fPlot}</> : <>{fPlot}{fpPlot}</>}
      </div>
    </Sim>
  );
}

/* 4.4 Concavity */
export function ConcavitySim() {
  const f = (x: number) => x ** 4 / 12 - x * x / 2 + 1;
  const fpp = (x: number) => x * x - 1;
  const [x, setX] = useState(-1.8);
  const up = fpp(x) > 0;
  return (
    <Sim
      hint="Drag along the curve. Concave up: tangent sits under the curve (cup). Concave down: tangent sits above (frown)."
      readout={<Readout items={[["f″(x)", fmt(fpp(x)), up ? C.blue : C.pink], ["", Math.abs(fpp(x)) < 0.05 ? "inflection!" : up ? "concave up ∪" : "concave down ∩", up ? C.blue : C.pink]]} />}
    >
      <div className="stack">
        <Plot x0={-3} x1={3} y0={-1.5} y1={3.5} H={230} onDrag={(t) => setX(clamp(t, -2.9, 2.9))}>
          {(p) => <>
            {signColored(p, f, fpp, C.blue, C.pink)}
            {p.tangent(x, f(x), deriv(f, x), C.amber, 1.8)}
            {[-1, 1].map((c) => <g key={c}>{p.dot(c, f(c), C.green, { r: 5 })}</g>)}
            {p.dot(x, f(x), C.amber, { handle: true })}
          </>}
        </Plot>
        <Plot x0={-3} x1={3} y0={-2} y1={5} H={140} yLabel="f″" onDrag={(t) => setX(clamp(t, -2.9, 2.9))}>
          {(p) => <>
            {p.area((t) => Math.max(0, fpp(t)), -3, 3, C.blue, 0.25)}
            {p.area((t) => Math.min(0, fpp(t)), -3, 3, C.pink, 0.25)}
            {p.curve(fpp, C.violet, { w: 2 })}
            {p.vline(x, C.amber + "88")}
          </>}
        </Plot>
      </div>
    </Sim>
  );
}

/* 4.3 Asymptotes & limits at infinity */
const RAT = {
  a: { f: (x: number) => (2 * x * x + 1) / (x * x - 4), va: [-2, 2], ha: 2, tex: "(2x²+1)/(x²−4)" },
  b: { f: (x: number) => (3 * x - 1) / (x + 1), va: [-1], ha: 3, tex: "(3x−1)/(x+1)" },
  c: { f: (x: number) => (x + 2) / (x * x - 1), va: [-1, 1], ha: 0, tex: "(x+2)/(x²−1)" },
};
export function AsymptoteSim() {
  const [k, setK] = useState<keyof typeof RAT>("a");
  const [z, setZ] = useState(6);
  const { f, va, ha, tex } = RAT[k];
  return (
    <Sim
      hint={`f(x) = ${tex}. Zoom out — the far ends hug y = ${ha}.`}
      readout={<Readout items={[[`f(${fmt(z, 0)})`, fmt(f(z), 2), C.pink], [`f(−${fmt(z, 0)})`, fmt(f(-z), 2), C.blue], ["H.A.", `y = ${ha}`, C.green]]} />}
      controls={<>
        <Pills options={[{ v: "a", l: "deg = deg" }, { v: "b", l: "linear/linear" }, { v: "c", l: "deg < deg" }] as const} value={k} onChange={setK} />
        <Slider label="zoom out (x-range)" value={z} min={4} max={200} step={1} onChange={setZ} d={0} />
      </>}
    >
      <Plot x0={-z} x1={z} y0={-6} y1={8}>
        {(p) => <>
          {va.map((v) => <g key={v}>{p.vline(v, C.red)}</g>)}
          {p.hline(ha, C.green)}
          {p.curve(f, C.violet)}
          {p.dot(z * 0.97, f(z * 0.97), C.pink)}
          {p.dot(-z * 0.97, f(-z * 0.97), C.blue)}
        </>}
      </Plot>
    </Sim>
  );
}

/* 4.5 Curve sketching algorithm */
const SK = {
  poly: {
    f: (x: number) => x ** 3 - 3 * x * x, view: [-2, 4.5, -6, 4],
    ints: [[0, 0], [3, 0]], va: [] as number[], ha: null as number | null,
    ext: [[0, 0, "max"], [2, -4, "min"]] as [number, number, string][], inf: [[1, -2]],
  },
  rational: {
    f: (x: number) => (x * x) / (x * x - 4), view: [-6, 6, -5, 5],
    ints: [[0, 0]], va: [-2, 2], ha: 1 as number | null,
    ext: [[0, 0, "max"]] as [number, number, string][], inf: [] as number[][],
  },
};
const STEPS = ["Domain & intercepts", "Asymptotes", "Critical points (f′ = 0)", "Inflection points (f″ = 0)", "Sketch!"];

export function SketchSim({ preset = "poly" }: { preset?: keyof typeof SK }) {
  const [k] = useState<keyof typeof SK>(preset);
  const [step, setStep] = useState(0);
  const S = SK[k];
  const [x0, x1, y0, y1] = S.view;
  return (
    <Sim
      readout={<ol className="steps">{STEPS.map((s, i) => <li key={s} className={i <= step ? "on" : ""} onClick={() => setStep(i)}>{s}</li>)}</ol>}
      controls={<>
        <span className="eq">{k === "poly" ? "f(x) = x³ − 3x²" : "f(x) = x²/(x² − 4)"}</span>
        <button className="play" onClick={() => setStep((s) => (s + 1) % STEPS.length)}>{step === STEPS.length - 1 ? "↺ Restart" : "Next step →"}</button>
      </>}
    >
      <Plot x0={x0} x1={x1} y0={y0} y1={y1}>
        {(p) => <>
          {step >= 1 && S.va.map((v) => <g key={v}>{p.vline(v, C.red)}</g>)}
          {step >= 1 && S.ha !== null && p.hline(S.ha, C.green)}
          {step >= 4 && p.curve(S.f, C.violet, { w: 3 })}
          {S.ints.map(([a, b], i) => <g key={"i" + i}>{p.dot(a, b, C.blue)}</g>)}
          {step >= 2 && S.ext.map(([a, b, l], i) => <g key={"e" + i}>{p.dot(a, b, C.amber, { r: 6 })}{p.text(a, b, l, C.amber, { dy: l === "max" ? -12 : 22, anchor: "middle" })}</g>)}
          {step >= 3 && S.inf.map(([a, b], i) => <g key={"f" + i}>{p.dot(a, b, C.green, { r: 6 })}{p.text(a, b, "POI", C.green, { dx: 10 })}</g>)}
        </>}
      </Plot>
    </Sim>
  );
}
