"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, deriv, clamp, useLoop, PlayButton } from "./kit";
import { roots } from "./curves";

/* 5.1 e^x is its own slope */
export function ExpSim() {
  const [x, setX] = useState(0.5);
  const y = Math.exp(x);
  return (
    <Sim
      hint="Drag. For eˣ the slope (green triangle rise) always equals the height (pink bar)."
      readout={<Readout items={[["height eˣ", fmt(y, 2), C.pink], ["slope", fmt(deriv(Math.exp, x), 2), C.green]]} />}
    >
      <Plot x0={-3} x1={2.6} y0={-0.5} y1={7.5} onDrag={(t) => setX(clamp(t, -2.5, 1.8))}>
        {(p) => <>
          {p.curve(Math.exp, C.blue)}
          {p.tangent(x, y, y, C.green, 1.6, "6 4")}
          {p.seg(x, 0, x, y, C.pink, 4)}
          {p.poly([[x - 1, 0], [x, 0], [x, y]], C.green, 0.15, true)}
          {p.text(x - 0.5, 0, "1", C.green, { dy: 16, anchor: "middle" })}
          {p.dot(x, y, C.amber, { handle: true })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 5.2 b^x: derivative = (ln b)·b^x */
export function BaseSim() {
  const [b, setB] = useState(2);
  const f = (x: number) => Math.pow(b, x);
  const fp = (x: number) => Math.log(b) * Math.pow(b, x);
  const nearE = Math.abs(b - Math.E) < 0.04;
  return (
    <Sim
      hint="Find the base where the curve and its derivative overlap…"
      readout={<Readout items={[["f′/f = ln b", fmt(Math.log(b), 2), nearE ? C.green : C.amber], ["", nearE ? "b ≈ e = 2.718 ✨" : "", C.green]]} />}
      controls={<Slider label="base b" value={b} min={1.2} max={4} step={0.005} onChange={setB} d={3} />}
    >
      <Plot x0={-3} x1={2.5} y0={-0.5} y1={7}>
        {(p) => <>
          {p.curve(fp, C.pink, { dash: "7 6", w: 2.5 })}
          {p.curve(f, nearE ? C.green : C.blue)}
          {p.text(1.9, f(1.9), "bˣ", C.blue, { dx: -28 })}
          {p.text(1.6, fp(1.6), "(bˣ)′", C.pink, { dx: 8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 5.4 / 5.5 Trig derivatives */
const TRIG = {
  sin: { f: Math.sin, d: Math.cos, dl: "cos x", y: [-2, 2] },
  cos: { f: Math.cos, d: (x: number) => -Math.sin(x), dl: "−sin x", y: [-2, 2] },
  tan: { f: Math.tan, d: (x: number) => 1 / Math.cos(x) ** 2, dl: "sec²x", y: [-4, 6] },
};
export function TrigSim({ start = "sin", options = ["sin", "cos", "tan"] }: { start?: keyof typeof TRIG; options?: (keyof typeof TRIG)[] }) {
  const [k, setK] = useState<keyof typeof TRIG>(start);
  const [x, setX] = useState(-Math.PI);
  const [play, setPlay] = useState(true);
  useLoop(play, (dt) => setX((t) => (t + dt * 1.2 > 2 * Math.PI ? -2 * Math.PI : t + dt * 1.2)));
  const { f, d, dl, y } = TRIG[k];
  const ok = isFinite(d(x)) && Math.abs(d(x)) < 50;
  return (
    <Sim
      hint={`The slope of ${k} x traces out ${dl}.`}
      readout={<Readout items={[["x", fmt(x), C.amber], ["slope", ok ? fmt(d(x)) : "undef", C.green]]} />}
      controls={<>
        {options.length > 1 && <Pills options={options} value={k} onChange={setK} />}
        <PlayButton playing={play} onClick={() => setPlay(!play)} />
      </>}
    >
      <div className="stack">
        <Plot x0={-2 * Math.PI} x1={2 * Math.PI} y0={y[0]} y1={y[1]} H={200} piX onDrag={(t) => { setPlay(false); setX(t); }}>
          {(p) => <>{p.curve(f, C.blue)}{ok && p.tangent(x, f(x), d(x), C.green, 1.8)}{ok && p.dot(x, f(x), C.amber, { handle: true })}</>}
        </Plot>
        <Plot x0={-2 * Math.PI} x1={2 * Math.PI} y0={y[0]} y1={y[1]} H={170} piX yLabel={dl} onDrag={(t) => { setPlay(false); setX(t); }}>
          {(p) => <>{p.curve(d, C.green, { op: 0.15, glow: false })}{p.curve(d, C.green, { b: x })}{ok && p.dot(x, d(x), C.green)}</>}
        </Plot>
      </div>
    </Sim>
  );
}

/* Logs: d/dx log_b x = 1/(x ln b) */
export function LnSim() {
  const [b, setB] = useState<"e" | "2" | "10">("e");
  const [x, setX] = useState(1);
  const B = b === "e" ? Math.E : +b;
  const f = (t: number) => Math.log(t) / Math.log(B);
  const fp = (t: number) => 1 / (t * Math.log(B));
  return (
    <Sim
      hint="Drag along the log curve. Its slope is 1/(x ln b) — for ln x, just 1/x."
      readout={<Readout items={[["x", fmt(x), C.amber], ["slope", fmt(fp(x), 2), C.green], ["1/x", fmt(1 / x, 2), C.pink]]} />}
      controls={<Pills options={[{ v: "e", l: "ln x" }, { v: "2", l: "log₂ x" }, { v: "10", l: "log₁₀ x" }] as const} value={b} onChange={setB} />}
    >
      <Plot x0={-0.3} x1={6} y0={-3} y1={3.5} onDrag={(t) => setX(clamp(t, 0.15, 5.8))}>
        {(p) => <>
          {p.curve(fp, C.pink, { a: 0.05, dash: "6 5", w: 2 })}
          {p.curve(f, C.blue, { a: 0.01 })}
          {p.tangent(x, f(x), fp(x), C.green, 1.8)}
          {p.dot(x, fp(x), C.pink)}
          {p.dot(x, f(x), C.amber, { handle: true })}
        </>}
      </Plot>
    </Sim>
  );
}

/* Implicit differentiation */
export function ImplicitSim() {
  const [k, setK] = useState<"circle" | "ellipse">("circle");
  const [th, setTh] = useState(0.9);
  const [A, B] = k === "circle" ? [3, 3] : [3.5, 2];
  const x = A * Math.cos(th), y = B * Math.sin(th);
  const m = -(B * B * x) / (A * A * y);
  return (
    <Sim
      hint={k === "circle" ? "x² + y² = 9  →  2x + 2y·y′ = 0  →  y′ = −x/y" : "x²/12.25 + y²/4 = 1  →  y′ = −(4x)/(12.25y)"}
      readout={<Readout items={[["point", `(${fmt(x)}, ${fmt(y)})`, C.amber], ["dy/dx", Math.abs(y) < 0.02 ? "vertical" : fmt(m), C.green], ["normal", Math.abs(m) < 1e-3 ? "vertical" : fmt(-1 / m), C.pink]]} />}
      controls={<Pills options={[{ v: "circle", l: "Circle" }, { v: "ellipse", l: "Ellipse" }] as const} value={k} onChange={setK} />}
    >
      <Plot x0={-6} x1={6} y0={-3.8} y1={3.8} onDrag={(px, py) => setTh(Math.atan2(py / B, px / A))}>
        {(p) => <>
          <ellipse cx={p.sx(0)} cy={p.sy(0)} rx={p.sx(A) - p.sx(0)} ry={p.sy(0) - p.sy(B)} fill="none" stroke={C.blue} strokeWidth={2.5} />
          {Math.abs(y) > 0.02 ? p.tangent(x, y, m, C.green, 2) : p.vline(x, C.green, "")}
          {Math.abs(m) > 1e-3 ? p.tangent(x, y, -1 / m, C.pink, 1.6, "6 4") : p.vline(x, C.pink)}
          {p.dot(x, y, C.amber, { handle: true })}
        </>}
      </Plot>
    </Sim>
  );
}

