"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, deriv, clamp } from "./kit";

/* 1.4 One-sided limits */
export function LimitSim() {
  const [kind, setKind] = useState<"hole" | "jump" | "asymptote" | "log">("jump");
  const [d, setD] = useState(1.5);
  const a = kind === "log" ? 1 : 2;
  const f =
    kind === "hole" ? (x: number) => (x === a ? 4 : x * x / 2 + 1)
    : kind === "jump" ? (x: number) => (x < a ? x / 2 + 1 : -x + 6)
    : kind === "log" ? (x: number) => Math.log10(x - 1)
    : (x: number) => 1 / (x - a);
  const L = kind === "hole" ? [3, 3] : kind === "jump" ? [2, 4] : kind === "log" ? [NaN, -Infinity] : [-Infinity, Infinity];
  const exists = L[0] === L[1] && isFinite(L[0]);
  const xl = a - d, xr = a + d;
  const show = (v: number) => (isNaN(v) ? "undefined" : fmt(v));
  return (
    <Sim
      hint={kind === "log" ? "log(x − 1) is not defined for x < 1, so the left-hand limit does not exist." : "Move toward a from both sides. The limit exists only if both sides approach the same value."}
      readout={<Readout items={[
        ["left  f(a⁻)", show(f(xl)), C.blue],
        ["right f(a⁺)", show(f(xr)), C.pink],
        ["limit", exists ? fmt(L[0], 0) : "does not exist", exists ? C.green : C.red],
      ]} />}
      controls={<>
        <Pills options={[{ v: "hole", l: "Hole" }, { v: "jump", l: "Jump" }, { v: "asymptote", l: "Asymptote" }, { v: "log", l: "log(x − 1)" }] as const} value={kind} onChange={setKind} />
        <Slider label={`distance from a = ${a}`} value={d} min={0.02} max={2} onChange={setD} />
      </>}
    >
      <Plot x0={-1} x1={5} y0={-2} y1={6}>
        {(p) => <>
          {(kind === "asymptote" || kind === "log") && p.vline(a, C.dim)}
          {kind === "jump"
            ? <>{p.curve(f, C.violet, { b: a - 0.001 })}{p.curve(f, C.violet, { a })}{p.dot(a, 2, C.violet, { hollow: true })}{p.dot(a, 4, C.violet)}</>
            : p.curve(f, C.violet, { a: kind === "log" ? 1.0001 : undefined })}
          {kind === "hole" && <>{p.dot(a, 3, C.violet, { hollow: true })}{p.dot(a, 4, C.violet)}</>}
          {!isNaN(f(xl)) && <>{p.seg(xl, 0, xl, f(xl), C.blue, 1.5, "4 4")}{p.dot(xl, clamp(f(xl), -2, 6), C.blue, { r: 6 })}</>}
          {p.seg(xr, 0, xr, clamp(f(xr), -2, 6), C.pink, 1.5, "4 4")}
          {p.dot(xr, clamp(f(xr), -2, 6), C.pink, { r: 6 })}
          {p.text(a, -2, "a", C.amber, { dx: -4, dy: -6 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 1.5 Evaluating limits: tables + algebra tricks */
const LIM = {
  factor: { f: (x: number) => (x * x - 4) / (x - 2), a: 2, L: 4, tex: "(x²−4)/(x−2)", trick: "factor → x+2", view: [-1, 5, -1, 7] },
  root: { f: (x: number) => (Math.sqrt(x) - 3) / (x - 9), a: 9, L: 1 / 6, tex: "(√x−3)/(x−9)", trick: "rationalize → 1/(√x+3)", view: [0, 18, -0.05, 0.4] },
  sub: { f: (x: number) => (Math.cbrt(x) - 2) / (x - 8), a: 8, L: 1 / 12, tex: "(∛x−2)/(x−8)", trick: "let u = ∛x → 1/(u²+2u+4)", view: [0, 16, -0.02, 0.2] },
} as const;

export function LimitTableSim() {
  const [k, setK] = useState<keyof typeof LIM>("factor");
  const [e, setE] = useState(1);
  const { f, a, L, tex, trick, view } = LIM[k];
  const h = Math.pow(10, -e);
  const [x0, x1, y0, y1] = view;
  return (
    <Sim
      readout={<Readout items={[
        ["f(" + fmt(a - h, 2) + ")", fmt(f(a - h), 2), C.blue],
        ["f(" + fmt(a + h, 2) + ")", fmt(f(a + h), 2), C.pink],
        ["f(a)", "0/0 ?!", C.red],
        ["limit", fmt(L, 2), C.green],
      ]} />}
      controls={<>
        <Pills options={[{ v: "factor", l: "Factor" }, { v: "root", l: "Rationalize" }, { v: "sub", l: "Change variable" }] as const} value={k} onChange={setK} />
        <Slider label="closeness  (h = 10^−n)" value={e} min={0} max={5} step={1} onChange={setE} d={0} />
      </>}
      hint={`${tex}  ·  ${trick}`}
    >
      <Plot x0={x0} x1={x1} y0={y0} y1={y1}>
        {(p) => <>
          {p.curve(f, C.cyan)}
          {p.dot(a, L, C.cyan, { hollow: true, r: 6 })}
          {p.dot(a - h, f(a - h), C.blue)}
          {p.dot(a + h, f(a + h), C.pink)}
          {p.hline(L, C.green + "88")}
        </>}
      </Plot>
    </Sim>
  );
}

/* 1.6 Continuity */
export function ContinuitySim() {
  const [k, setK] = useState<"ok" | "removable" | "jump" | "infinite" | "ivt">("removable");
  const [kv, setKv] = useState(2.5);
  const a = 2;
  const base = (x: number) => 0.3 * (x - 1) ** 3 - 0.8 * (x - 1) + 2;
  const f =
    k === "jump" ? (x: number) => (x < a ? base(x) : base(x) + 2)
    : k === "infinite" ? (x: number) => 1 / (x - a) + 2
    : base;
  const status = { ok: [1, 1, 1], ivt: [1, 1, 1], removable: [1, 1, 0], jump: [1, 0, 0], infinite: [0, 0, 0] }[k];
  const checks: [string, boolean][] = [["f(a) defined", !!status[0]], ["lim exists", !!status[1]], ["lim = f(a)", !!status[2]]];
  // IVT: find c with f(c) = kv on [0, 4]
  let cIVT = NaN;
  if (k === "ivt") {
    let lo = 0, hi = 4;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if ((base(lo) - kv) * (base(m) - kv) <= 0) hi = m; else lo = m; }
    cIVT = (lo + hi) / 2;
  }
  return (
    <Sim
      readout={k === "ivt"
        ? <Readout items={[["f(0)", fmt(base(0)), C.blue], ["f(4)", fmt(base(4)), C.pink], ["c", fmt(cIVT), C.green]]} />
        : <div className="checks">{checks.map(([t, ok]) => <div key={t} className={ok ? "ok" : "bad"}>{ok ? "✓" : "✗"} {t}</div>)}</div>}
      controls={<>
        <Pills options={[{ v: "ok", l: "Continuous" }, { v: "removable", l: "Removable" }, { v: "jump", l: "Jump" }, { v: "infinite", l: "Infinite" } ] as const} value={k} onChange={setK} />
        {k === "ivt" && <Slider label="target value k" value={kv} min={base(0)} max={base(4)} onChange={setKv} color={C.green} />}
      </>}
    >
      <Plot x0={-0.5} x1={4.5} y0={-1} y1={6}>
        {(p) => <>
          {k === "infinite" && p.vline(a, C.dim)}
          {k === "jump" ? <>{p.curve(f, C.violet, { b: a - 1e-3 })}{p.curve(f, C.violet, { a })}{p.dot(a, base(a), C.violet, { hollow: true })}{p.dot(a, base(a) + 2, C.violet)}</>
            : k === "ivt" ? p.curve(f, C.violet, { a: 0, b: 4 }) : p.curve(f, C.violet)}
          {k === "removable" && <>{p.dot(a, base(a), C.violet, { hollow: true })}{p.dot(a, base(a) + 1.6, C.amber)}</>}
          {k === "ok" && p.dot(a, base(a), C.green)}
          {k === "ivt" && <>
            {p.hline(kv, C.green)}
            {p.dot(0, base(0), C.blue)}{p.dot(4, base(4), C.pink)}
            {p.seg(cIVT, 0, cIVT, kv, C.green, 1.5, "4 4")}
            {p.dot(cIVT, kv, C.green, { r: 7 })}
            {p.text(cIVT, 0, "c", C.green, { dy: 16, anchor: "middle" })}
          </>}
        </>}
      </Plot>
    </Sim>
  );
}

/* 1.2 / 1.3 Secant → tangent */
export function SecantSim({ mode = "tangent" }: { mode?: "tangent" | "rate" }) {
  const [fk, setFk] = useState<"poly" | "rat">("poly");
  const f = mode === "rate" ? (t: number) => -0.5 * t * t + 4 * t : fk === "rat" ? (x: number) => 3 / (x + 1) : (x: number) => x * x * x / 6 - x + 2;
  const [a, setA] = useState(mode === "rate" ? 1 : 1.5);
  const [h, setH] = useState(2);
  const m = (f(a + h) - f(a)) / h;
  const mt = deriv(f, a);
  const unit = mode === "rate" ? " m/s" : "";
  return (
    <Sim
      hint={mode === "rate" ? "Ball height (m) vs time (s). Make the interval smaller: the average rate becomes the instantaneous rate." : "Drag to move the point. Make h smaller: the secant turns into the tangent."}
      readout={<Readout items={[
        [mode === "rate" ? "avg rate" : "secant slope", fmt(m, 2) + unit, C.pink],
        [mode === "rate" ? "instant rate" : "tangent slope", fmt(mt, 2) + unit, C.green],
      ]} />}
      controls={<>
        {mode === "tangent" && <Pills options={[{ v: "poly", l: "y = x³/6 − x + 2" }, { v: "rat", l: "y = 3/(x + 1)" }] as const} value={fk} onChange={(v) => { setFk(v); setA(1.5); }} />}
        <Slider label="h" value={h} min={0.01} max={3} onChange={setH} color={C.pink} />
      </>}
    >
      <Plot x0={mode === "rate" ? -0.5 : -3} x1={mode === "rate" ? 8.5 : 4} y0={mode === "rate" ? -1 : -1} y1={mode === "rate" ? 9.5 : 6}
        xLabel={mode === "rate" ? "t" : "x"} onDrag={(x) => setA(clamp(x, mode === "rate" ? 0 : fk === "rat" ? -0.5 : -2.5, 3))}>
        {(p) => <>
          {p.curve(f, C.blue)}
          {p.tangent(a, f(a), mt, C.green, 2, "6 5")}
          {p.tangent(a, f(a), m, C.pink, 2.5)}
          {p.dot(a + h, f(a + h), C.pink)}
          {p.dot(a, f(a), C.amber, { handle: true })}
          {p.seg(a, f(a), a + h, f(a), C.dim, 1.5, "3 3")}
          {p.seg(a + h, f(a), a + h, f(a + h), C.dim, 1.5, "3 3")}
          {p.text(a + h / 2, f(a), "h", C.text, { dy: 16, anchor: "middle" })}
        </>}
      </Plot>
    </Sim>
  );
}
