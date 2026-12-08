"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, clamp, deriv, Stage3D, V3, DataTable, useLoop, PlayButton } from "./kit";
import { Tex } from "../Tex";
import { num } from "./af1";

/* 1.1 Rationalizing the denominator */
export function RationalizeSim() {
  const [mode, setMode] = useState<"one" | "two">("two");
  const [a, setA] = useState(5), [b, setB] = useState(2), [k, setK] = useState(3);
  const B = b === a ? a - 1 : b;
  const orig = mode === "one" ? k / Math.sqrt(a) : k / (Math.sqrt(a) - Math.sqrt(B));
  const res = mode === "one" ? (k * Math.sqrt(a)) / a : (k * (Math.sqrt(a) + Math.sqrt(B))) / (a - B);
  const steps = mode === "one"
    ? [`\\frac{${k}}{\\sqrt{${a}}}`, `\\frac{${k}}{\\sqrt{${a}}}\\cdot\\frac{\\sqrt{${a}}}{\\sqrt{${a}}}`, `\\frac{${k}\\sqrt{${a}}}{${a}}`]
    : [`\\frac{${k}}{\\sqrt{${a}}-\\sqrt{${B}}}`, `\\frac{${k}}{\\sqrt{${a}}-\\sqrt{${B}}}\\cdot\\frac{\\sqrt{${a}}+\\sqrt{${B}}}{\\sqrt{${a}}+\\sqrt{${B}}}`, `\\frac{${k}(\\sqrt{${a}}+\\sqrt{${B}})}{${a}-${B}}`, `\\frac{${k}(\\sqrt{${a}}+\\sqrt{${B}})}{${a - B}}`];
  return (
    <Sim
      hint={mode === "one" ? "Multiply top and bottom by the root." : "Multiply top and bottom by the conjugate (change the sign in the middle)."}
      readout={<Readout items={[["same value", num(res, 2) + (Math.abs(orig - res) < 1e-9 ? " ✓" : ""), C.green]]} />}
      controls={<>
        <Pills options={[{ v: "one", l: "k / √a" }, { v: "two", l: "k / (√a − √b)" }] as const} value={mode} onChange={setMode} />
        <Slider label="k" value={k} min={1} max={9} step={1} onChange={setK} d={0} />
        <Slider label="a" value={a} min={2} max={15} step={1} onChange={setA} d={0} />
        {mode === "two" && <Slider label="b" value={B} min={1} max={14} step={1} onChange={setB} d={0} />}
      </>}
    >
      <div className="steps-tex">{steps.map((s, i) => <div key={i}><span>{i === 0 ? "" : "="}</span><Tex tex={s} /></div>)}</div>
    </Sim>
  );
}

/* 2.1b Normal line & differentiability */
const ND = {
  smooth: { f: (x: number) => 0.25 * x * x * x - x + 1, l: "smooth", bad: null as number | null, why: "" },
  corner: { f: (x: number) => Math.abs(x - 1) + 0.5, l: "corner |x − 1|", bad: 1, why: "corner: left and right slopes differ" },
  cusp: { f: (x: number) => Math.cbrt((x - 1) ** 2) + 0.5, l: "cusp", bad: 1, why: "cusp: slopes go to ±∞" },
  vert: { f: (x: number) => Math.cbrt(x - 1) + 1.5, l: "vertical tangent", bad: 1, why: "vertical tangent: slope undefined" },
};
export function NormalDiffSim() {
  const [k, setK] = useState<keyof typeof ND>("smooth");
  const [x, setX] = useState(-1);
  const { f, bad, why } = ND[k];
  const at = bad !== null && Math.abs(x - bad) < 0.06;
  const m = deriv(f, x);
  return (
    <Sim
      hint="Normal line ⟂ tangent, so its slope is −1/f′(a). Not differentiable at corners, cusps, vertical tangents and breaks."
      readout={<Readout items={[["tangent slope", at ? "undefined" : num(m, 2), C.green], ["normal slope", at ? "—" : Math.abs(m) < 1e-6 ? "vertical" : num(-1 / m, 2), C.pink], ["", at ? `not differentiable — ${why}` : "", C.red]]} />}
      controls={<Pills options={(Object.keys(ND) as (keyof typeof ND)[]).map((v) => ({ v, l: ND[v].l }))} value={k} onChange={(v) => { setK(v); setX(-1); }} />}
    >
      <Plot x0={-3} x1={4} y0={-2} y1={4} onDrag={(t) => setX(clamp(t, -2.9, 3.9))}>
        {(p) => <>
          {p.curve(f, C.blue)}
          {!at && p.tangent(x, f(x), m, C.green, 2)}
          {!at && (Math.abs(m) > 1e-6 ? p.tangent(x, f(x), -1 / m, C.pink, 1.6, "6 5") : p.vline(x, C.pink))}
          {p.dot(x, f(x), at ? C.red : C.amber, { handle: true })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 2.4 Quotient rule */
export function QuotientRuleSim() {
  const u = (x: number) => 2 * x + 1, v = (x: number) => x * x + 1;
  const f = (x: number) => u(x) / v(x);
  const [x, setX] = useState(0.5);
  const up = 2, vp = 2 * x;
  const q = (up * v(x) - u(x) * vp) / v(x) ** 2;
  return (
    <Sim
      hint="y = (2x + 1)/(x² + 1). Quotient rule: (u′v − uv′) / v²."
      readout={<Readout items={[["quotient rule", num(q, 2), C.green], ["slope on graph", num(deriv(f, x), 2), C.text]]} />}
    >
      <Plot x0={-5} x1={5} y0={-1.5} y1={2} onDrag={(t) => setX(clamp(t, -4.9, 4.9))}>
        {(p) => <>{p.curve(f, C.blue)}{p.tangent(x, f(x), q, C.green, 2)}{p.dot(x, f(x), C.amber, { handle: true })}</>}
      </Plot>
    </Sim>
  );
}

/* 2.5 Chain rule */
const CH = {
  a: { l: "y = (x² − 1)³", g: (x: number) => x * x - 1, gp: (x: number) => 2 * x, f: (u: number) => u ** 3, fp: (u: number) => 3 * u * u, gl: "u = x² − 1", fl: "y = u³", y: [-1.5, 3], x: [-1.7, 1.7] },
  b: { l: "y = √(3x + 1)", g: (x: number) => 3 * x + 1, gp: () => 3, f: (u: number) => Math.sqrt(u), fp: (u: number) => 0.5 / Math.sqrt(u), gl: "u = 3x + 1", fl: "y = √u", y: [-0.5, 4], x: [-0.5, 4] },
  c: { l: "y = 1/(x² + 1)²", g: (x: number) => x * x + 1, gp: (x: number) => 2 * x, f: (u: number) => 1 / (u * u), fp: (u: number) => -2 / u ** 3, gl: "u = x² + 1", fl: "y = u⁻²", y: [-0.3, 1.3], x: [-3, 3] },
};
export function ChainRuleSim({ all = false }: { all?: boolean }) {
  const [k, setK] = useState<keyof typeof CH>("a");
  const P = CH[k];
  const [x, setX] = useState(0.8);
  const X = clamp(x, P.x[0] + 0.05, P.x[1] - 0.05);
  const u = P.g(X), dydu = P.fp(u), dudx = P.gp(X);
  const y = (t: number) => P.f(P.g(t));
  return (
    <Sim
      hint="Split into inside u = g(x) and outside y = f(u). Then dy/dx = dy/du · du/dx."
      readout={<Readout items={[["inside", P.gl, C.amber], ["outside", P.fl, C.blue], ["du/dx", num(dudx, 2), C.amber], ["dy/du", num(dydu, 2), C.blue], ["dy/dx", num(dydu * dudx, 2), C.green]]} />}
      controls={<>{all && <Pills options={(Object.keys(CH) as (keyof typeof CH)[]).map((v) => ({ v, l: CH[v].l }))} value={k} onChange={setK} />}</>}
    >
      <Plot x0={P.x[0]} x1={P.x[1]} y0={P.y[0]} y1={P.y[1]} onDrag={(t) => setX(t)}>
        {(p) => <>{p.curve(y, C.blue, { a: P.x[0] })}{p.tangent(X, y(X), dydu * dudx, C.green, 2)}{p.dot(X, y(X), C.amber, { handle: true })}{p.text(P.x[0], P.y[1], P.l, C.text, { dx: 8, dy: 18 })}</>}
      </Plot>
    </Sim>
  );
}

/* 3.4 Economics: average vs marginal cost */
export function CostSim() {
  const Cf = (x: number) => 400 + 5 * x + 0.01 * x * x;
  const A = (x: number) => Cf(x) / x, M = (x: number) => 5 + 0.02 * x;
  const [x, setX] = useState(100);
  return (
    <Sim
      hint="C(x) = 400 + 5x + 0.01x². Average cost C(x)/x is smallest where marginal cost = average cost."
      readout={<Readout items={[["x", num(x, 0) + " items", C.amber], ["avg cost C(x)/x", "$" + num(A(x)), C.blue], ["marginal C′(x)", "$" + num(M(x)), C.pink], ["min avg cost", "x = 200, $9.00", C.green]]} />}
    >
      <Plot x0={0} x1={500} y0={0} y1={20} xLabel="x" yLabel="$" onDrag={(t) => setX(clamp(t, 10, 500))}>
        {(p) => <>{p.curve(A, C.blue, { a: 10 })}{p.curve(M, C.pink)}{p.dot(200, 9, C.green, { r: 4 })}{p.vline(x, C.amber)}{p.dot(x, A(x), C.blue)}{p.dot(x, M(x), C.pink)}
          {p.text(480, A(480), "average", C.blue, { dy: -8, anchor: "end" })}{p.text(480, M(480), "marginal", C.pink, { dy: -8, anchor: "end" })}</>}
      </Plot>
    </Sim>
  );
}

/* 5.3 Optimization with exponentials */
export function ExpOptSim() {
  const f = (t: number) => 10 * t * Math.exp(-0.5 * t);
  const [t, setT] = useState(1);
  return (
    <Sim
      hint="C(t) = 10t·e^(−0.5t). Product rule: C′(t) = 10e^(−0.5t)(1 − 0.5t) = 0 → t = 2. (e^(−0.5t) is never 0.)"
      readout={<Readout items={[["t", num(t, 2) + " h", C.amber], ["C(t)", num(f(t), 2), C.blue], ["C′(t)", num(deriv(f, t), 2), C.green], ["max", `t = 2, C = ${num(f(2), 2)}`, C.pink]]} />}
    >
      <Plot x0={0} x1={10} y0={0} y1={8.5} xLabel="t" yLabel="C" onDrag={(x) => setT(clamp(x, 0, 10))}>
        {(p) => <>{p.curve(f, C.blue)}{p.tangent(t, f(t), deriv(f, t), C.green, 1.5, "6 5")}{p.dot(2, f(2), C.pink, { r: 4 })}{p.dot(t, f(t), C.amber, { handle: true })}</>}
      </Plot>
    </Sim>
  );
}

/* Related rates (con't): shadows and two moving objects */
export function RelatedRates2Sim() {
  const [mode, setMode] = useState<"shadow" | "cars">("shadow");
  const [t, setT] = useState(1);
  const [play, setPlay] = useState(false);
  useLoop(play, (dt) => setT((v) => (v + dt > 4 ? 0 : v + dt)));
  // shadow: lamp 6 m, person 1.8 m, walks at 1.5 m/s from 1 m
  const L = 6, Hp = 1.8, v = 1.5;
  const xp = 1 + v * t;
  const s = (Hp * xp) / (L - Hp);
  const dsdt = (Hp / (L - Hp)) * v;
  // cars: A at x = 8 − 2t (to intersection), B at y = 3t
  const xa = 8 - 2 * t, yb = 3 * t, D = Math.hypot(xa, yb);
  const dD = (xa * -2 + yb * 3) / D;
  return (
    <Sim
      hint={mode === "shadow" ? "Similar triangles: s/1.8 = (x + s)/6 → s = 0.43x → ds/dt = 0.43·dx/dt." : "Pythagoras: D² = x² + y² → D·dD/dt = x·dx/dt + y·dy/dt."}
      readout={mode === "shadow"
        ? <Readout items={[["x (to pole)", num(xp) + " m", C.blue], ["shadow s", num(s) + " m", C.amber], ["dx/dt", num(v) + " m/s", C.blue], ["ds/dt", num(dsdt, 2) + " m/s", C.green]]} />
        : <Readout items={[["x", num(xa), C.blue], ["y", num(yb), C.pink], ["dx/dt", "−2", C.blue], ["dy/dt", "3", C.pink], ["distance D", num(D), C.amber], ["dD/dt", num(dD, 2), C.green]]} />}
      controls={<>
        <Pills options={[{ v: "shadow", l: "Shadow" }, { v: "cars", l: "Two moving objects" }] as const} value={mode} onChange={(m) => { setMode(m); setT(1); }} />
        <Slider label="time t" value={t} min={0} max={4} onChange={(x) => { setPlay(false); setT(x); }} color={C.white} />
        <PlayButton playing={play} onClick={() => setPlay(!play)} />
      </>}
    >
      {mode === "shadow" ? (
        <Plot x0={-1} x1={12} y0={-0.5} y1={7} grid={false}>
          {(p) => <>
            {p.seg(-1, 0, 12, 0, C.dim, 1)}
            {p.seg(0, 0, 0, L, C.text, 3)}{p.dot(0, L, C.amber, { r: 6 })}
            {p.seg(0, L, xp + s, 0, C.amber, 1, "4 4")}
            {p.seg(xp, 0, xp, Hp, C.blue, 4)}
            {p.seg(xp, 0, xp + s, 0, C.amber, 5)}
            {p.text(xp / 2, 0, "x", C.blue, { dy: 16, anchor: "middle" })}
            {p.text(xp + s / 2, 0, "s", C.amber, { dy: 16, anchor: "middle" })}
          </>}
        </Plot>
      ) : (
        <Plot x0={-2} x1={10} y0={-1} y1={13} grid={false}>
          {(p) => <>
            {p.seg(-2, 0, 10, 0, C.dim, 1)}{p.seg(0, -1, 0, 13, C.dim, 1)}
            {p.seg(xa, 0, 0, yb, C.amber, 2, "5 4")}
            {p.dot(xa, 0, C.blue, { r: 7 })}{p.dot(0, yb, C.pink, { r: 7 })}
            {p.arrow(xa, 0.6, xa - 1.2, 0.6, C.blue, 2)}{p.arrow(0.6, yb, 0.6, yb + 1.5, C.pink, 2)}
            {p.text(xa / 2, yb / 2, `D = ${num(D)}`, C.amber, { dx: 8 })}
          </>}
        </Plot>
      )}
    </Sim>
  );
}

/* 6.4 Properties of vectors */
type P2 = [number, number];
const ad = (...v: P2[]): P2 => v.reduce((s, a) => [s[0] + a[0], s[1] + a[1]], [0, 0] as P2);
export function VectorPropsSim() {
  const [k, setK] = useState<"comm" | "assoc" | "dist">("comm");
  const a: P2 = [3, 1], b: P2 = [1, 2.5], c: P2 = [-1.5, 1.5];
  const [m, setM] = useState(1.5);
  return (
    <Sim
      hint={k === "comm" ? "a + b = b + a: both paths reach the same point." : k === "assoc" ? "(a + b) + c = a + (b + c): grouping doesn't matter." : "k(a + b) = ka + kb: scaling the sum = summing the scaled vectors."}
      controls={<>
        <Pills options={[{ v: "comm", l: "Commutative" }, { v: "assoc", l: "Associative" }, { v: "dist", l: "Distributive" }] as const} value={k} onChange={setK} />
        {k === "dist" && <Slider label="k" value={m} min={-2} max={2} step={0.5} onChange={setM} d={1} />}
      </>}
    >
      <Plot x0={-6} x1={8} y0={-3} y1={7}>
        {(p) => {
          if (k === "comm") { const s = ad(a, b); return <>{p.arrow(0, 0, ...a, C.blue)}{p.arrow(...a, ...s, C.pink)}{p.arrow(0, 0, ...b, C.pink, 2)}{p.arrow(...b, ...s, C.blue, 2)}{p.arrow(0, 0, ...s, C.green, 3.5)}</>; }
          if (k === "assoc") { const ab = ad(a, b), s = ad(a, b, c); return <>{p.arrow(0, 0, ...a, C.blue)}{p.arrow(...a, ...ab, C.pink)}{p.arrow(...ab, ...s, C.amber)}{p.arrow(0, 0, ...ab, C.violet, 1.5)}{p.arrow(...a, ...s, C.violet, 1.5)}{p.arrow(0, 0, ...s, C.green, 3.5)}</>; }
          const ka: P2 = [m * a[0], m * a[1]], kb: P2 = [m * b[0], m * b[1]], s = ad(ka, kb);
          return <>{p.arrow(0, 0, ...a, C.blue, 1.5)}{p.arrow(...a, ...ad(a, b), C.pink, 1.5)}{p.arrow(0, 0, ...ka, C.blue, 3)}{p.arrow(...ka, ...s, C.pink, 3)}{p.arrow(0, 0, ...s, C.green, 3.5)}</>;
        }}
      </Plot>
    </Sim>
  );
}

/* 6.7 Operations with vectors in R³ */
export function Vector3DOpsSim() {
  const [a, setA] = useState<V3>([3, 1, 2]);
  const [b, setB] = useState<V3>([-1, 3, 1]);
  const [op, setOp] = useState<"+" | "−">("+");
  const r: V3 = op === "+" ? [a[0] + b[0], a[1] + b[1], a[2] + b[2]] : [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const set = (f: typeof setA, i: number) => (v: number) => f((o) => o.map((x, j) => (j === i ? v : x)) as V3);
  return (
    <Sim
      readout={<Readout items={[["a", `[${a.join(", ")}]`, C.blue], ["b", `[${b.join(", ")}]`, C.pink], [`a ${op} b`, `[${r.join(", ")}]`, C.green], ["|a " + op + " b|", num(Math.hypot(...r)), C.amber]]} />}
      controls={<>
        <Pills options={["+", "−"] as const} value={op} onChange={setOp} />
        {[0, 1, 2].map((i) => <Slider key={"b" + i} label={`b${"xyz"[i]}`} value={b[i]} min={-3} max={3} step={1} onChange={set(setB, i)} d={0} color={C.pink} />)}
        {[2].map((i) => <Slider key={"a" + i} label={`a${"xyz"[i]}`} value={a[i]} min={-3} max={3} step={1} onChange={set(setA, i)} d={0} color={C.blue} />)}
      </>}
    >
      <Stage3D>
        {(s) => <>
          {s.arrow([0, 0, 0], a, C.blue, 3)}
          {op === "+" ? s.arrow(a, r, C.pink, 2) : s.arrow(b, a, C.green, 1.5)}
          {s.arrow([0, 0, 0], b, C.pink, 3)}
          {s.arrow([0, 0, 0], r, C.green, 3.5)}
          {s.text(a, "a", C.blue)}{s.text(b, "b", C.pink)}{s.text(r, `a${op}b`, C.green)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 8.4 Vector & parametric equations of a plane */
export function PlaneVecSim() {
  const r0: V3 = [1, -1, 1], a: V3 = [2, 1, 0], b: V3 = [0, 1.5, 1.5];
  const [s, setS] = useState(0.8), [t, setT] = useState(0.6);
  const P = (u: number, w: number): V3 => [r0[0] + u * a[0] + w * b[0], r0[1] + u * a[1] + w * b[1], r0[2] + u * a[2] + w * b[2]];
  const X = P(s, t);
  return (
    <Sim
      hint="A point r₀ plus any mix of two direction vectors: r = r₀ + s·a + t·b. Each (s, t) gives a point on the plane."
      readout={<Readout items={[["vector", "r = [1, −1, 1] + s[2, 1, 0] + t[0, 1.5, 1.5]", C.text], ["parametric", `x = 1 + 2s,  y = −1 + s + 1.5t,  z = 1 + 1.5t`, C.violet], ["point", `(${X.map((v) => num(v)).join(", ")})`, C.amber]]} />}
      controls={<>
        <Slider label="s" value={s} min={-2} max={2} onChange={setS} color={C.blue} />
        <Slider label="t" value={t} min={-2} max={2} onChange={setT} color={C.pink} />
      </>}
    >
      <Stage3D>
        {(st) => <>
          {st.poly([P(-2, -2), P(2, -2), P(2, 2), P(-2, 2)], C.violet, 0.15)}
          {[-2, -1, 0, 1, 2].map((v) => <g key={v}>{st.line(P(v, -2), P(v, 2), C.violet, 0.6, undefined, 0.4)}{st.line(P(-2, v), P(2, v), C.violet, 0.6, undefined, 0.4)}</g>)}
          {st.arrow(r0, P(1, 0), C.blue, 3)}{st.arrow(r0, P(0, 1), C.pink, 3)}
          {st.line(r0, P(s, 0), C.blue, 1.5, "4 3")}{st.line(P(s, 0), X, C.pink, 1.5, "4 3")}
          {st.dot(r0, C.text)}{st.dot(X, C.amber, 6)}
          {st.text(r0, "r₀", C.text)}{st.text(P(1, 0), "a", C.blue)}{st.text(P(0, 1), "b", C.pink)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 9.2 Systems of equations: elimination */
export function SystemSim() {
  const [step, setStep] = useState(0);
  const lines = [
    ["① x + y + z = 6", "② 2x − y + z = 3", "③ x + 2y − z = 2"],
    ["① + ③:  2x + 3y = 8   ④", "② + ③:  3x + y = 5   ⑤"],
    ["3×⑤ − ④:  7x = 7  →  x = 1"],
    ["sub into ⑤:  3 + y = 5  →  y = 2"],
    ["sub into ①:  1 + 2 + z = 6  →  z = 3"],
    ["solution: (1, 2, 3) — the one point on all three planes"],
  ];
  const planes: [V3, number, string][] = [[[1, 1, 1], 6, C.blue], [[2, -1, 1], 3, C.pink], [[1, 2, -1], 2, C.amber]];
  // every plane passes through the solution (1, 2, 3), so centre each patch there
  const patch = (n: V3): V3[] => {
    const e: V3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const cr = (x: V3, y: V3): V3 => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    const nz = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
    const u = nz(cr(n, e)), v = nz(cr(n, u));
    const base: V3 = [1, 2, 3];
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [base[0] + 3 * (a * u[0] + b * v[0]), base[1] + 3 * (a * u[1] + b * v[1]), base[2] + 3 * (a * u[2] + b * v[2])] as V3);
  };
  return (
    <Sim
      hint="Eliminate one variable from two pairs of equations, solve the 2 × 2 system, then back-substitute."
      readout={<ol className="steps">{lines.slice(0, step + 1).flat().map((l) => <li key={l} className="on">{l}</li>)}</ol>}
      controls={<>
        <button className="play" onClick={() => setStep((s) => Math.min(s + 1, lines.length - 1))}>Next step</button>
        <button className="play" onClick={() => setStep(0)}>Reset</button>
      </>}
    >
      <Stage3D scale={30} axes={4}>
        {(s) => <>
          {planes.map(([n, , c], i) => <g key={i}>{s.poly(patch(n), c, 0.18)}</g>)}
          {step >= lines.length - 1 && s.dot([1, 2, 3], C.green, 7)}
        </>}
      </Stage3D>
    </Sim>
  );
}
