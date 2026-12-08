"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, clamp, DataTable, NumberLine, Fn, useLoop, PlayButton } from "./kit";
import { roots } from "./curves";
import { num } from "./af1";

const PI = Math.PI;
const piStr = (v: number) => {
  const k = Math.round((v / PI) * 12);
  if (Math.abs(v - (k * PI) / 12) > 1e-6) return num(v, 2);
  if (k === 0) return "0";
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const d = g(Math.abs(k), 12);
  const n = k / d, m = 12 / d;
  return `${n === 1 ? "" : n === -1 ? "−" : num(n)}π${m === 1 ? "" : "/" + m}`;
};

/* ======================= UNIT 3: Polynomial / Log ======================= */

/* 3.2 End behaviour */
export function EndBehaviourSim() {
  const [n, setN] = useState(3);
  const [s, setS] = useState<"+" | "−">("+");
  const a = s === "+" ? 1 : -1;
  const f = (x: number) => a * (Math.pow(x, n) - (n > 1 ? 2.5 * Math.pow(x, n - 2) * (n > 2 ? 1 : 0) : 0)) / (n > 3 ? 2 : 1);
  const left = (n % 2 === 0 ? a : -a) > 0 ? "y → ∞" : "y → −∞";
  const right = a > 0 ? "y → ∞" : "y → −∞";
  const q = (l: boolean, up: boolean) => (l ? (up ? "Q2" : "Q3") : up ? "Q1" : "Q4");
  return (
    <Sim
      hint="Degree and leading coefficient decide the ends. Odd degree: opposite ends. Even degree: same ends."
      readout={<Readout items={[["x → −∞", left, C.blue], ["x → ∞", right, C.pink], ["ends", `${q(true, left === "y → ∞")} → ${q(false, right === "y → ∞")}`, C.text], ["turning points", `at most ${n - 1}`, C.dim], ["zeros", `up to ${n}`, C.dim]]} />}
      controls={<>
        <Slider label="degree n" value={n} min={1} max={5} step={1} onChange={setN} d={0} />
        <Pills options={[{ v: "+", l: "leading coeff > 0" }, { v: "−", l: "leading coeff < 0" }] as const} value={s} onChange={setS} />
      </>}
    >
      <Plot x0={-3} x1={3} y0={-6} y1={6}>{(p) => <>{p.curve(f, C.blue)}</>}</Plot>
    </Sim>
  );
}

/* Turning points, zeros, even & odd functions */
const EO: Record<string, { f: Fn; type: string; why: string }> = {
  "x⁴ − 3x²": { f: (x) => x ** 4 - 3 * x * x, type: "even", why: "f(−x) = f(x): mirror in the y-axis" },
  "x³ − 3x": { f: (x) => x ** 3 - 3 * x, type: "odd", why: "f(−x) = −f(x): 180° turn about the origin" },
  "x³ + x² − 2": { f: (x) => x ** 3 + x * x - 2, type: "neither", why: "no relationship between f(−x) and f(x)" },
};
export function EvenOddSim() {
  const [k, setK] = useState("x⁴ − 3x²");
  const { f, type, why } = EO[k];
  const tp = roots((x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4, -3, 3).length;
  const z = roots(f, -3, 3).length;
  return (
    <Sim
      hint="Dashed = f(−x), the graph mirrored in the y-axis. Plug in −x and compare."
      readout={<Readout items={[["type", type, type === "neither" ? C.dim : C.green], ["test", why, C.text], ["turning points", String(tp), C.amber], ["zeros", String(z), C.pink]]} />}
      controls={<Pills options={Object.keys(EO)} value={k} onChange={setK} />}
    >
      <Plot x0={-3} x1={3} y0={-5} y1={5}>
        {(p) => <>{p.curve((x) => f(-x), C.pink, { w: 2, dash: "6 5" })}{p.curve(f, C.blue)}</>}
      </Plot>
    </Sim>
  );
}

/* 3.3 Factored form and order of zeros */
export function RootOrderSim() {
  const [m, setM] = useState([1, 2, 1]);
  const rs = [-2, 0.5, 2.5];
  const f = (x: number) => 0.4 * rs.reduce((s, r, i) => s * Math.pow(x - r, m[i]), 1);
  const desc = (k: number) => (k === 1 ? "crosses (linear)" : k === 2 ? "touches & turns (parabolic)" : "flattens & crosses (cubic)");
  const set = (i: number) => (v: number) => setM((o) => o.map((x, j) => (j === i ? v : x)));
  const fac = rs.map((r, i) => `(x ${r < 0 ? "+" : "−"} ${Math.abs(r)})${m[i] > 1 ? (m[i] === 2 ? "²" : "³") : ""}`).join("");
  return (
    <Sim
      hint="The power on a factor (its order) decides how the graph behaves at that zero."
      readout={<Readout items={[["f(x)", fac, C.blue], ...rs.map((r, i) => [`x = ${r}`, desc(m[i]), C.text] as [string, string, string])]} />}
      controls={<>{rs.map((r, i) => <Slider key={r} label={`order at x = ${r}`} value={m[i]} min={1} max={3} step={1} onChange={set(i)} d={0} color={[C.blue, C.pink, C.amber][i]} />)}</>}
    >
      <Plot x0={-3.5} x1={4} y0={-5} y1={5}>
        {(p) => <>{p.curve(f, C.blue)}{rs.map((r, i) => <g key={r}>{p.dot(r, 0, [C.blue, C.pink, C.amber][i])}</g>)}</>}
      </Plot>
    </Sim>
  );
}

/* 4.3 Solving inequalities graphically */
export function IneqGraphSim() {
  const [op, setOp] = useState<">" | "<">(">");
  const f = (x: number) => 0.5 * (x + 2) * (x - 1) * (x - 3);
  const z = [-2, 1, 3];
  const iv: [number, number, boolean, boolean][] = op === ">" ? [[-2, 1, false, false], [3, Infinity, false, false]] : [[-Infinity, -2, false, false], [1, 3, false, false]];
  return (
    <Sim
      hint={op === ">" ? "f(x) > 0 where the graph is above the x-axis." : "f(x) < 0 where the graph is below the x-axis."}
      readout={<Readout items={[["f(x)", "0.5(x + 2)(x − 1)(x − 3)", C.blue], ["solution", op === ">" ? "−2 < x < 1  or  x > 3" : "x < −2  or  1 < x < 3", C.pink]]} />}
      controls={<Pills options={[{ v: ">", l: "f(x) > 0" }, { v: "<", l: "f(x) < 0" }] as const} value={op} onChange={setOp} />}
    >
      <Plot x0={-4} x1={5} y0={-8} y1={8}>
        {(p) => <>
          {op === ">" ? p.area((x) => Math.max(0, f(x)), -4, 5, C.pink, 0.25) : p.area((x) => Math.min(0, f(x)), -4, 5, C.pink, 0.25)}
          {p.curve(f, C.blue)}
          {z.map((v) => <g key={v}>{p.dot(v, 0, C.text, { r: 4, hollow: true })}</g>)}
        </>}
      </Plot>
      <NumberLine lo={-4} hi={5} iv={iv} />
    </Sim>
  );
}

/* 3.4 Transforming polynomials / 8.2 transforming logs */
export function TransformSim({ kind = "poly" }: { kind?: "poly" | "log" }) {
  const [n, setN] = useState(kind === "log" ? 0 : 2);
  const [a, setA] = useState(1), [k, setK] = useState(1), [d, setD] = useState(0), [c, setC] = useState(0);
  const parent: Fn = kind === "log" ? Math.log10 : (x) => Math.pow(x, n);
  const g: Fn = (x) => a * parent(k * (x - d)) + c;
  const anchors = kind === "log" ? [[1, 0], [10, 1]] : [[-1, Math.pow(-1, n)], [0, 0], [1, 1], [2, Math.pow(2, n)]];
  const K = k === 0 ? 1 : k;
  const eq = kind === "log"
    ? `y = ${num(a)} log[${num(K)}(x ${d < 0 ? "+" : "−"} ${num(Math.abs(d))})] ${c < 0 ? "−" : "+"} ${num(Math.abs(c))}`
    : `y = ${num(a)}[${num(K)}(x ${d < 0 ? "+" : "−"} ${num(Math.abs(d))})]${n === 2 ? "²" : n === 3 ? "³" : "⁴"} ${c < 0 ? "−" : "+"} ${num(Math.abs(c))}`;
  return (
    <Sim
      hint="Each point (x, y) moves to (x/k + d, ay + c). Apply a and k first, then d and c."
      readout={<Readout items={[["equation", eq, C.pink], ...(kind === "log" ? [["vertical asymptote", `x = ${num(d)}`, C.red] as [string, string, string], ["domain", K > 0 ? `x > ${num(d)}` : `x < ${num(d)}`, C.text] as [string, string, string]] : [])]} />}
      controls={<>
        {kind === "poly" && <Pills options={[{ v: "2", l: "x²" }, { v: "3", l: "x³" }, { v: "4", l: "x⁴" }] as const} value={String(n) as "2" | "3" | "4"} onChange={(v) => setN(+v)} />}
        <Slider label="a (vertical stretch)" value={a} min={-3} max={3} step={0.5} onChange={setA} d={1} />
        <Slider label="k (horizontal)" value={K} min={-3} max={3} step={0.5} onChange={(v) => setK(v === 0 ? 0.5 : v)} d={1} />
        <Slider label="d (shift right)" value={d} min={-5} max={5} step={0.5} onChange={setD} d={1} color={C.amber} />
        <Slider label="c (shift up)" value={c} min={-5} max={5} step={0.5} onChange={setC} d={1} color={C.amber} />
      </>}
    >
      <Plot x0={kind === "log" ? -6 : -6} x1={kind === "log" ? 14 : 6} y0={-6} y1={6}>
        {(p) => <>
          {kind === "log" && p.vline(d, C.red)}
          {p.curve(parent, C.dim, { w: 1.5, a: kind === "log" ? 0.001 : undefined })}
          {p.curve(g, C.pink)}
          {anchors.map(([x, y], i) => {
            const X = x / K + d, Y = a * y + c;
            return <g key={i}>{p.dot(x, y, C.dim, { r: 3 })}{p.dot(X, Y, C.pink, { r: 4 })}{kind === "log" && p.text(X, Y, `(${num(X)}, ${num(Y)})`, C.text, { dx: 8, dy: -6 })}</g>;
          })}
        </>}
      </Plot>
    </Sim>
  );
}

/* ======================= UNIT 4: Rational ======================= */

export function RecipLinearSim() {
  const [k, setK] = useState(1), [c, setC] = useState(2);
  const K = k === 0 ? 0.5 : k;
  const va = c / K;
  return (
    <Sim
      hint="Where the line is 0, the reciprocal has a vertical asymptote. Where the line is ±1, they meet."
      readout={<Readout items={[["f(x)", `1 / (${num(K)}x ${c < 0 ? "+" : "−"} ${num(Math.abs(c))})`, C.pink], ["V.A.", `x = ${num(va)}`, C.red], ["H.A.", "y = 0", C.green]]} />}
      controls={<>
        <Slider label="k" value={K} min={-3} max={3} step={0.5} onChange={(v) => setK(v === 0 ? 0.5 : v)} d={1} />
        <Slider label="c" value={c} min={-5} max={5} step={0.5} onChange={setC} d={1} />
      </>}
    >
      <Plot x0={-6} x1={6} y0={-5} y1={5}>
        {(p) => <>
          {p.vline(va, C.red)}{p.hline(0, C.green)}
          {p.curve((x) => K * x - c, C.dim, { w: 1.5 })}
          {p.curve((x) => 1 / (K * x - c), C.pink)}
        </>}
      </Plot>
    </Sim>
  );
}

export function RecipQuadSim() {
  const [b, setB] = useState(0), [c, setC] = useState(-4);
  const q = (x: number) => x * x + b * x + c;
  const D = b * b - 4 * c;
  const z = D > 0 ? [(-b - Math.sqrt(D)) / 2, (-b + Math.sqrt(D)) / 2] : D === 0 ? [-b / 2] : [];
  const h = -b / 2, kq = q(h);
  return (
    <Sim
      hint="Zeros of the quadratic become vertical asymptotes. Its vertex becomes a turning point at (h, 1/k)."
      readout={<Readout items={[["f(x)", `1 / (x² ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}x ${c < 0 ? "−" : "+"} ${num(Math.abs(c))})`, C.pink], ["zeros of quadratic", String(z.length), C.text], ["pieces", String(z.length + 1), C.amber], ["V.A.", z.length ? z.map((v) => `x = ${num(v)}`).join(", ") : "none", C.red]]} />}
      controls={<>
        <Slider label="b" value={b} min={-4} max={4} step={0.5} onChange={setB} d={1} />
        <Slider label="c" value={c} min={-5} max={5} step={0.5} onChange={setC} d={1} />
      </>}
    >
      <Plot x0={-6} x1={6} y0={-4} y1={4}>
        {(p) => <>
          {z.map((v) => <g key={v}>{p.vline(v, C.red)}</g>)}
          {p.hline(0, C.green)}
          {p.curve(q, C.dim, { w: 1.5 })}
          {p.curve((x) => 1 / q(x), C.pink)}
          {kq !== 0 && Math.abs(1 / kq) < 4 && p.dot(h, 1 / kq, C.amber, { r: 4 })}
        </>}
      </Plot>
    </Sim>
  );
}

export function RationalLinearSim() {
  const [a, setA] = useState(2), [b, setB] = useState(1), [c, setC] = useState(1), [d, setD] = useState(-2);
  const C2 = c === 0 ? 1 : c;
  const f = (x: number) => (a * x + b) / (C2 * x + d);
  return (
    <Sim
      hint="V.A.: set the denominator = 0. H.A.: divide by the highest power of x → y = a/c."
      readout={<Readout items={[["f(x)", `(${num(a)}x ${b < 0 ? "−" : "+"} ${num(Math.abs(b))}) / (${num(C2)}x ${d < 0 ? "−" : "+"} ${num(Math.abs(d))})`, C.pink], ["V.A.", `x = ${num(-d / C2)}`, C.red], ["H.A.", `y = ${num(a / C2)}`, C.green]]} />}
      controls={<>
        <Slider label="a" value={a} min={-4} max={4} step={1} onChange={setA} d={0} />
        <Slider label="b" value={b} min={-5} max={5} step={1} onChange={setB} d={0} />
        <Slider label="c" value={C2} min={-3} max={3} step={1} onChange={(v) => setC(v === 0 ? 1 : v)} d={0} />
        <Slider label="d" value={d} min={-5} max={5} step={1} onChange={setD} d={0} />
      </>}
    >
      <Plot x0={-8} x1={8} y0={-8} y1={8}>
        {(p) => <>{p.vline(-d / C2, C.red)}{p.hline(a / C2, C.green)}{p.curve(f, C.pink)}</>}
      </Plot>
    </Sim>
  );
}

const SPECIAL = {
  hole: { f: (x: number) => (x * x - 4) / (x - 2), l: "(x² − 4)/(x − 2)", note: "Common factor (x − 2) cancels → hole at (2, 4), not an asymptote." },
  nova: { f: (x: number) => 4 / (x * x + 1), l: "4/(x² + 1)", note: "Denominator is never 0 → no vertical asymptote." },
  oblique: { f: (x: number) => (x * x + 1) / (x - 1), l: "(x² + 1)/(x − 1)", note: "Numerator degree is one more → oblique asymptote y = x + 1 (long division)." },
};
export function RationalSpecialSim() {
  const [k, setK] = useState<keyof typeof SPECIAL>("hole");
  const { f, l, note } = SPECIAL[k];
  return (
    <Sim
      hint={note}
      readout={<Readout items={[["f(x)", l, C.pink]]} />}
      controls={<Pills options={[{ v: "hole", l: "Hole" }, { v: "nova", l: "No V.A." }, { v: "oblique", l: "Oblique asymptote" }] as const} value={k} onChange={setK} />}
    >
      <Plot x0={-6} x1={6} y0={-6} y1={8}>
        {(p) => <>
          {k === "oblique" && <>{p.vline(1, C.red)}{p.curve((x) => x + 1, C.green, { w: 1.5, dash: "6 5" })}</>}
          {k === "nova" && p.hline(0, C.green)}
          {p.curve(f, C.pink)}
          {k === "hole" && p.dot(2, 4, C.pink, { hollow: true, r: 6 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 5.4 Rational equations */
const RE = {
  a: { L: (x: number) => (x + 2) / (x - 1), R: (x: number) => 3 + 0 * x, l: "(x + 2)/(x − 1) = 3", steps: "x + 2 = 3(x − 1)  →  x = 5/2", sols: [2.5], va: [1] },
  b: { L: (x: number) => x + 6 / x, R: (x: number) => 5 + 0 * x, l: "x + 6/x = 5", steps: "x² + 6 = 5x  →  (x − 2)(x − 3) = 0", sols: [2, 3], va: [0] },
  c: { L: (x: number) => 2 / (x - 1), R: (x: number) => x, l: "2/(x − 1) = x", steps: "2 = x² − x  →  (x − 2)(x + 1) = 0", sols: [2, -1], va: [1] },
};
export function RatEqSim() {
  const [k, setK] = useState<keyof typeof RE>("a");
  const { L, R, steps, sols, va } = RE[k];
  return (
    <Sim
      hint="Multiply both sides by the denominator (x ≠ restriction), then solve. Solutions = where the graphs meet."
      readout={<Readout items={[["algebra", steps, C.text], ["solutions", sols.map((s) => `x = ${num(s)}`).join(", "), C.green]]} />}
      controls={<Pills options={(Object.keys(RE) as (keyof typeof RE)[]).map((v) => ({ v, l: RE[v].l }))} value={k} onChange={setK} />}
    >
      <Plot x0={-5} x1={6} y0={-6} y1={8}>
        {(p) => <>{va.map((v) => <g key={v}>{p.vline(v, C.red)}</g>)}{p.curve(L, C.blue)}{p.curve(R, C.pink)}{sols.map((s) => <g key={s}>{p.dot(s, R(s), C.green)}</g>)}</>}
      </Plot>
    </Sim>
  );
}

/* 5.5 Rational inequalities */
export function RatIneqSim() {
  const [pz, setPz] = useState(2), [qz, setQz] = useState(-1);
  const [op, setOp] = useState<"≥" | "<">("≥");
  const q2 = qz === pz ? qz - 1 : qz;
  const f = (x: number) => (x - pz) / (x - q2);
  const lo = Math.min(pz, q2), hi = Math.max(pz, q2);
  const pos = op === "≥";
  const closedP = pos;
  const iv: [number, number, boolean, boolean][] = pos
    ? [[-Infinity, lo, false, lo === pz && closedP], [hi, Infinity, hi === pz && closedP, false]]
    : [[lo, hi, false, false]];
  const s = (v: number) => (v > 0 ? "+" : "−");
  const pts = [lo - 1, (lo + hi) / 2, hi + 1];
  return (
    <Sim
      hint="Critical values: zeros of top and bottom. The bottom's zero is never included (V.A.)."
      readout={<DataTable head={["", `x < ${lo}`, `${lo} < x < ${hi}`, `x > ${hi}`]} rows={[[`(x − ${pz}) / (x − ${q2})`.replace(/− -/g, "+ "), ...pts.map((x) => s(f(x)))]]} />}
      controls={<>
        <Pills options={["≥", "<"] as const} value={op} onChange={setOp} />
        <Slider label="top zero" value={pz} min={-4} max={4} step={1} onChange={setPz} d={0} />
        <Slider label="bottom zero (V.A.)" value={q2} min={-4} max={4} step={1} onChange={setQz} d={0} color={C.red} />
      </>}
    >
      <Plot x0={-6} x1={6} y0={-5} y1={5} H={240}>
        {(p) => <>{p.vline(q2, C.red)}{p.hline(1, C.dim)}{p.curve(f, C.blue)}</>}
      </Plot>
      <NumberLine lo={-6} hi={6} iv={iv} />
    </Sim>
  );
}

/* 5.4/5.5 Making connections: average cost model */
export function RatModelSim() {
  const [F, setF] = useState(1000);
  const [T, setT] = useState(10);
  const A = (x: number) => (F + 5 * x) / x;
  const xs = F / (T - 5);
  return (
    <Sim
      hint={`Average cost per item: A(x) = (${F} + 5x)/x. When is it under $${T}? Solve A(x) < ${T}.`}
      readout={<Readout items={[["solve", `(${F} + 5x)/x < ${T}`, C.text], ["answer", `x > ${num(xs, 1)} items`, C.green], ["H.A.", "y = 5 (cost never drops below $5)", C.dim]]} />}
      controls={<>
        <Slider label="fixed cost" value={F} min={200} max={3000} step={100} onChange={setF} d={0} />
        <Slider label="target ($/item)" value={T} min={6} max={25} step={0.5} onChange={setT} d={1} color={C.pink} />
      </>}
    >
      <Plot x0={0} x1={800} y0={0} y1={30} xLabel="items" yLabel="$/item">
        {(p) => <>
          {p.hline(5, C.dim)}
          {p.hline(T, C.pink, "")}
          {p.curve(A, C.blue, { a: 1 })}
          {xs < 800 && <>{p.poly([[xs, 0], [800, 0], [800, 30], [xs, 30]], C.green, 0.08)}{p.dot(xs, T, C.green)}</>}
        </>}
      </Plot>
    </Sim>
  );
}

/* ======================= UNIT 5: Trig graphing ======================= */

export function RadianSim() {
  const [r, setR] = useState(3);
  const [t, setT] = useState(1);
  const a = r * t;
  const arc = Array.from({ length: 61 }, (_, i) => (i / 60) * t);
  return (
    <Sim
      hint="1 radian = the angle where the arc length equals the radius. π rad = 180°."
      readout={<Readout items={[["θ", `${num(t, 2)} rad`, C.amber], ["degrees", `${num((t * 180) / PI, 1)}°`, C.text], ["arc a = rθ", num(a, 2), C.pink]]} />}
      controls={<>
        <Slider label="radius r" value={r} min={1} max={4} step={0.5} onChange={setR} d={1} color={C.blue} />
        <Slider label="θ (rad)" value={t} min={0} max={2 * PI} step={0.01} onChange={setT} color={C.amber} />
      </>}
    >
      <Plot x0={-6.5} x1={6.5} y0={-4.5} y1={4.5} grid={false}>
        {(p) => <>
          <circle cx={p.sx(0)} cy={p.sy(0)} r={p.sx(r) - p.sx(0)} fill="none" stroke={C.dim} />
          <polyline points={arc.map((s) => `${p.sx(r * Math.cos(s))},${p.sy(r * Math.sin(s))}`).join(" ")} fill="none" stroke={C.pink} strokeWidth={4} />
          {p.seg(0, 0, r, 0, C.blue, 2)}
          {p.seg(0, 0, r * Math.cos(t), r * Math.sin(t), C.blue, 2)}
          <polyline points={arc.map((s) => `${p.sx(0.6 * Math.cos(s))},${p.sy(0.6 * Math.sin(s))}`).join(" ")} fill="none" stroke={C.amber} strokeWidth={2} />
          {p.text(r / 2, 0, "r", C.blue, { dy: 16 })}
        </>}
      </Plot>
    </Sim>
  );
}

const SPECIALS = [0, PI / 6, PI / 4, PI / 3, PI / 2, (2 * PI) / 3, (3 * PI) / 4, (5 * PI) / 6, PI, (7 * PI) / 6, (5 * PI) / 4, (4 * PI) / 3, (3 * PI) / 2, (5 * PI) / 3, (7 * PI) / 4, (11 * PI) / 6];
const EXACT: Record<string, string> = { "0": "0", "0.5": "1/2", "0.707": "√2/2", "0.866": "√3/2", "1": "1", "1.732": "√3", "0.577": "√3/3" };
const ex = (v: number) => {
  if (!isFinite(v) || Math.abs(v) > 1e6) return "undefined";
  const k = Math.abs(v).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  const e = EXACT[k] ?? num(Math.abs(v), 2);
  return (v < -1e-9 ? "−" : "") + e;
};
export function UnitCircleSim() {
  const [i, setI] = useState(2);
  const t = SPECIALS[i];
  const x = Math.cos(t), y = Math.sin(t);
  const quad = t < PI / 2 ? "I (All +)" : t < PI ? "II (Sin +)" : t < (3 * PI) / 2 ? "III (Tan +)" : "IV (Cos +)";
  return (
    <Sim
      hint="Special triangles give exact values. CAST tells you which ratios are positive in each quadrant."
      readout={<Readout items={[["θ", `${piStr(t)} (${num((t * 180) / PI, 0)}°)`, C.amber], ["sin θ", ex(y), C.pink], ["cos θ", ex(x), C.blue], ["tan θ", ex(y / x), C.green], ["quadrant", Math.abs(x) < 1e-9 || Math.abs(y) < 1e-9 ? "on an axis" : quad, C.text]]} />}
      controls={<Slider label="angle" value={i} min={0} max={15} step={1} onChange={setI} d={0} color={C.amber} />}
    >
      <Plot x0={-2.2} x1={2.2} y0={-1.3} y1={1.3} onDrag={(px, py) => { let a = Math.atan2(py, px); if (a < 0) a += 2 * PI; let best = 0; SPECIALS.forEach((s, j) => { if (Math.abs(s - a) < Math.abs(SPECIALS[best] - a)) best = j; }); setI(best); }}>
        {(p) => <>
          <circle cx={p.sx(0)} cy={p.sy(0)} r={p.sx(1) - p.sx(0)} fill="none" stroke={C.dim} />
          {SPECIALS.map((s, j) => <g key={j}>{p.dot(Math.cos(s), Math.sin(s), C.dim, { r: 2.5 })}</g>)}
          {p.poly([[0, 0], [x, 0], [x, y]], C.amber, 0.12, true)}
          {p.seg(0, 0, x, y, C.text, 2)}
          {p.seg(x, 0, x, y, C.pink, 2.5)}
          {p.seg(0, 0, x, 0, C.blue, 2.5)}
          {p.dot(x, y, C.amber, { handle: true })}
          {p.text(x, y, `(${ex(x)}, ${ex(y)})`, C.text, { dx: x >= 0 ? 10 : -10, dy: y >= 0 ? -10 : 18, anchor: x >= 0 ? "start" : "end" })}
        </>}
      </Plot>
    </Sim>
  );
}

export function SinCosSim() {
  const [fn, setFn] = useState<"sin" | "cos">("sin");
  const [t, setT] = useState(1);
  const [play, setPlay] = useState(false);
  useLoop(play, (dt) => setT((v) => (v + dt > 2 * PI ? 0 : v + dt)));
  const f = fn === "sin" ? Math.sin : Math.cos;
  return (
    <Sim
      hint={`${fn} x: period 2π, amplitude 1, axis y = 0. The ${fn === "sin" ? "height" : "horizontal position"} of the point on the circle.`}
      readout={<Readout items={[["x", piStr(t), C.amber], [`${fn} x`, num(f(t), 2), C.pink]]} />}
      controls={<>
        <Pills options={["sin", "cos"] as const} value={fn} onChange={setFn} />
        <Slider label="x" value={t} min={0} max={2 * PI} onChange={(v) => { setPlay(false); setT(v); }} color={C.amber} />
        <PlayButton playing={play} onClick={() => setPlay(!play)} />
      </>}
    >
      <div className="split">
        <Plot x0={-1.3} x1={1.3} y0={-1.3} y1={1.3} W={220} H={220} grid={false}>
          {(p) => <>
            <circle cx={p.sx(0)} cy={p.sy(0)} r={p.sx(1) - p.sx(0)} fill="none" stroke={C.dim} />
            {p.seg(0, 0, Math.cos(t), Math.sin(t), C.text, 1.5)}
            {fn === "sin" ? p.seg(Math.cos(t), 0, Math.cos(t), Math.sin(t), C.pink, 3) : p.seg(0, Math.sin(t), Math.cos(t), Math.sin(t), C.pink, 3)}
            {p.dot(Math.cos(t), Math.sin(t), C.amber)}
          </>}
        </Plot>
        <Plot x0={-0.2} x1={2 * PI + 0.2} y0={-1.4} y1={1.4} W={440} H={220} piX>
          {(p) => <>{p.curve(f, C.pink, { w: 1.5, op: 0.3 })}{p.curve(f, C.pink, { a: 0, b: t })}{p.dot(t, f(t), C.amber)}</>}
        </Plot>
      </div>
    </Sim>
  );
}

export function ReciprocalTrigSim() {
  const [k, setK] = useState<"csc" | "sec">("csc");
  const base = k === "csc" ? Math.sin : Math.cos;
  const zeros = k === "csc" ? [-2 * PI, -PI, 0, PI, 2 * PI] : [-1.5 * PI, -0.5 * PI, 0.5 * PI, 1.5 * PI];
  return (
    <Sim
      hint={`${k} x = 1 / ${k === "csc" ? "sin" : "cos"} x. Asymptotes where ${k === "csc" ? "sin" : "cos"} x = 0. They touch at the max and min.`}
      readout={<Readout items={[["period", "2π", C.text], ["range", "y ≤ −1 or y ≥ 1", C.pink]]} />}
      controls={<Pills options={[{ v: "csc", l: "csc x" }, { v: "sec", l: "sec x" }] as const} value={k} onChange={setK} />}
    >
      <Plot x0={-2 * PI} x1={2 * PI} y0={-4} y1={4} piX>
        {(p) => <>{zeros.map((z) => <g key={z}>{p.vline(z, C.red)}</g>)}{p.curve(base, C.dim, { w: 1.5 })}{p.curve((x) => 1 / base(x), C.pink)}</>}
      </Plot>
    </Sim>
  );
}

export function TanCotSim() {
  const [k, setK] = useState<"tan" | "cot">("tan");
  const f = k === "tan" ? Math.tan : (x: number) => 1 / Math.tan(x);
  const va = k === "tan" ? [-1.5 * PI, -0.5 * PI, 0.5 * PI, 1.5 * PI] : [-2 * PI, -PI, 0, PI, 2 * PI];
  return (
    <Sim
      hint={k === "tan" ? "tan x = sin x / cos x. Asymptotes where cos x = 0. Period π." : "cot x = cos x / sin x. Asymptotes where sin x = 0. Period π."}
      readout={<Readout items={[["period", "π", C.text], ["asymptotes", k === "tan" ? "x = π/2 + nπ" : "x = nπ", C.red]]} />}
      controls={<Pills options={[{ v: "tan", l: "tan x" }, { v: "cot", l: "cot x" }] as const} value={k} onChange={setK} />}
    >
      <Plot x0={-2 * PI} x1={2 * PI} y0={-4} y1={4} piX>
        {(p) => <>{va.map((z) => <g key={z}>{p.vline(z, C.red)}</g>)}{p.curve(f, C.pink)}</>}
      </Plot>
    </Sim>
  );
}

export function TrigTransformSim() {
  const [fn, setFn] = useState<"sin" | "cos">("sin");
  const [a, setA] = useState(2), [k, setK] = useState(2), [d, setD] = useState(0), [c, setC] = useState(0);
  const base = fn === "sin" ? Math.sin : Math.cos;
  const g = (x: number) => a * base(k * (x - d)) + c;
  return (
    <Sim
      hint="Amplitude |a|. Period 2π/k. Phase shift d. Axis y = c."
      readout={<Readout items={[["equation", `y = ${num(a)} ${fn}[${num(k)}(x − ${num(d)})] + ${num(c)}`.replace("− −", "+ ").replace("+ −", "− "), C.pink], ["amplitude", num(Math.abs(a)), C.text], ["period", piStr((2 * PI) / k), C.text], ["axis", `y = ${num(c)}`, C.green]]} />}
      controls={<>
        <Pills options={["sin", "cos"] as const} value={fn} onChange={setFn} />
        <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} d={1} />
        <Slider label="k" value={k} min={0.5} max={4} step={0.5} onChange={setK} d={1} />
        <Slider label="d" value={d} min={-PI} max={PI} step={PI / 12} onChange={setD} d={2} color={C.amber} />
        <Slider label="c" value={c} min={-2} max={2} step={0.5} onChange={setC} d={1} color={C.amber} />
      </>}
    >
      <Plot x0={-2 * PI} x1={2 * PI} y0={-5} y1={5} piX>
        {(p) => <>{p.hline(c, C.green)}{p.curve(base, C.dim, { w: 1.5 })}{p.curve(g, C.pink)}</>}
      </Plot>
    </Sim>
  );
}

export function SinusoidEqSim() {
  const [mx, setMx] = useState(8), [mn, setMn] = useState(2), [P, setP] = useState(12), [d, setD] = useState(3);
  const MN = Math.min(mn, mx - 0.5);
  const a = (mx - MN) / 2, c = (mx + MN) / 2, k = (2 * PI) / P;
  const f = (x: number) => a * Math.cos(k * (x - d)) + c;
  return (
    <Sim
      hint="Use the max and min: a = (max − min)/2, c = (max + min)/2, k = 2π/period, d = x of a max (for cosine)."
      readout={<Readout items={[["a", num(a), C.text], ["k", `2π/${num(P)} = ${num(k, 2)}`, C.text], ["c", num(c), C.green], ["d", num(d), C.amber], ["equation", `y = ${num(a)} cos[${num(k, 2)}(x − ${num(d)})] + ${num(c)}`, C.pink]]} />}
      controls={<>
        <Slider label="max" value={mx} min={1} max={10} step={0.5} onChange={setMx} d={1} />
        <Slider label="min" value={MN} min={-5} max={9} step={0.5} onChange={setMn} d={1} />
        <Slider label="period" value={P} min={2} max={24} step={1} onChange={setP} d={0} />
        <Slider label="x of a max" value={d} min={0} max={12} step={0.5} onChange={setD} d={1} color={C.amber} />
      </>}
    >
      <Plot x0={-1} x1={25} y0={-6} y1={11}>
        {(p) => <>
          {p.hline(mx, C.dim)}{p.hline(MN, C.dim)}{p.hline(c, C.green)}
          {p.curve(f, C.pink)}
          {p.dot(d, mx, C.amber)}
          {p.seg(d, mx + 0.6, d + P, mx + 0.6, C.blue, 2)}
          {p.text(d + P / 2, mx + 0.6, "period", C.blue, { dy: -6, anchor: "middle" })}
        </>}
      </Plot>
    </Sim>
  );
}

export function FerrisSim() {
  const [r, setR] = useState(10), [hc, setHc] = useState(12), [T, setT] = useState(60);
  const [t, setTt] = useState(0);
  const [play, setPlay] = useState(false);
  useLoop(play, (dt) => setTt((v) => (v + dt * 8) % (2 * T)));
  const h = (s: number) => -r * Math.cos((2 * PI * s) / T) + hc;
  const ang = (2 * PI * t) / T - PI / 2;
  return (
    <Sim
      hint="Rider starts at the bottom. Height follows a cosine curve: h(t) = −r cos(2πt/T) + centre height."
      readout={<Readout items={[["h(t)", `−${r} cos(2πt/${T}) + ${hc}`, C.pink], ["t", `${num(t, 1)} s`, C.amber], ["height", `${num(h(t), 1)} m`, C.text]]} />}
      controls={<>
        <Slider label="radius (m)" value={r} min={4} max={15} step={1} onChange={setR} d={0} />
        <Slider label="centre height (m)" value={hc} min={r + 1} max={25} step={1} onChange={setHc} d={0} />
        <Slider label="period T (s)" value={T} min={20} max={120} step={5} onChange={setT} d={0} />
        <PlayButton playing={play} onClick={() => setPlay(!play)} />
      </>}
    >
      <div className="split">
        <Plot x0={-20} x1={20} y0={0} y1={42} W={220} H={260} grid={false} axes={false}>
          {(p) => <>
            {p.seg(-20, 0, 20, 0, C.dim, 1)}
            <circle cx={p.sx(0)} cy={p.sy(hc)} r={p.sx(r) - p.sx(0)} fill="none" stroke={C.dim} />
            {p.seg(0, hc, -4, 0, C.dim, 1)}{p.seg(0, hc, 4, 0, C.dim, 1)}
            {p.seg(0, hc, r * Math.cos(ang), hc + r * Math.sin(ang), C.text, 1)}
            {p.dot(r * Math.cos(ang), hc + r * Math.sin(ang), C.amber, { r: 6 })}
          </>}
        </Plot>
        <Plot x0={0} x1={2 * T} y0={0} y1={42} W={440} H={260} xLabel="t" yLabel="h">
          {(p) => <>{p.curve(h, C.pink, { w: 1.5, op: 0.3 })}{p.curve(h, C.pink, { a: 0, b: t })}{p.dot(t, h(t), C.amber)}</>}
        </Plot>
      </div>
    </Sim>
  );
}

/* ======================= UNIT 6: Identities & Equations ======================= */

export function CompoundSim() {
  const [a, setA] = useState(PI / 3), [b, setB] = useState(PI / 4);
  const [k, setK] = useState<"sin+" | "sin−" | "cos+" | "cos−">("sin+");
  const plus = k.endsWith("+");
  const s = plus ? a + b : a - b;
  const lhs = k.startsWith("sin") ? Math.sin(s) : Math.cos(s);
  const rhs = k === "sin+" ? Math.sin(a) * Math.cos(b) + Math.cos(a) * Math.sin(b)
    : k === "sin−" ? Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(b)
    : k === "cos+" ? Math.cos(a) * Math.cos(b) - Math.sin(a) * Math.sin(b)
    : Math.cos(a) * Math.cos(b) + Math.sin(a) * Math.sin(b);
  const form = { "sin+": "sin a cos b + cos a sin b", "sin−": "sin a cos b − cos a sin b", "cos+": "cos a cos b − sin a sin b", "cos−": "cos a cos b + sin a sin b" }[k];
  const arc = (from: number, to: number, R: number) => Array.from({ length: 31 }, (_, i) => from + ((to - from) * i) / 30).map((t) => [R * Math.cos(t), R * Math.sin(t)]);
  return (
    <Sim
      hint="sin(a + b) is NOT sin a + sin b. Use the formula."
      readout={<Readout items={[[`${k.slice(0, 3)}(a ${plus ? "+" : "−"} b)`, num(lhs, 2), C.pink], [form, num(rhs, 2), C.green], ["sin a + sin b (wrong!)", num(Math.sin(a) + (plus ? 1 : -1) * Math.sin(b), 2), C.dim]]} />}
      controls={<>
        <Pills options={[{ v: "sin+", l: "sin(a+b)" }, { v: "sin−", l: "sin(a−b)" }, { v: "cos+", l: "cos(a+b)" }, { v: "cos−", l: "cos(a−b)" }] as const} value={k} onChange={setK} />
        <Slider label={`a = ${piStr(a)}`} value={a} min={0} max={PI} step={PI / 12} onChange={setA} color={C.blue} />
        <Slider label={`b = ${piStr(b)}`} value={b} min={0} max={PI} step={PI / 12} onChange={setB} color={C.amber} />
      </>}
    >
      <Plot x0={-2.2} x1={2.2} y0={-1.3} y1={1.3} grid={false}>
        {(p) => <>
          <circle cx={p.sx(0)} cy={p.sy(0)} r={p.sx(1) - p.sx(0)} fill="none" stroke={C.dim} />
          <polyline points={arc(0, a, 0.35).map(([x, y]) => `${p.sx(x)},${p.sy(y)}`).join(" ")} fill="none" stroke={C.blue} strokeWidth={2} />
          <polyline points={arc(a, s, 0.5).map(([x, y]) => `${p.sx(x)},${p.sy(y)}`).join(" ")} fill="none" stroke={C.amber} strokeWidth={2} />
          {p.seg(0, 0, Math.cos(a), Math.sin(a), C.blue, 2)}
          {p.seg(0, 0, Math.cos(s), Math.sin(s), C.pink, 2.5)}
          {p.dot(Math.cos(s), Math.sin(s), C.pink)}
        </>}
      </Plot>
    </Sim>
  );
}

export function DoubleAngleSim() {
  const [k, setK] = useState<"sin" | "cos1" | "cos2" | "cos3">("sin");
  const lhs = k === "sin" ? (x: number) => Math.sin(2 * x) : (x: number) => Math.cos(2 * x);
  const rhs = { sin: (x: number) => 2 * Math.sin(x) * Math.cos(x), cos1: (x: number) => Math.cos(x) ** 2 - Math.sin(x) ** 2, cos2: (x: number) => 2 * Math.cos(x) ** 2 - 1, cos3: (x: number) => 1 - 2 * Math.sin(x) ** 2 }[k];
  const label = { sin: "sin 2x = 2 sin x cos x", cos1: "cos 2x = cos²x − sin²x", cos2: "cos 2x = 2cos²x − 1", cos3: "cos 2x = 1 − 2sin²x" }[k];
  return (
    <Sim
      hint="Solid = left side, dashed = right side. They match everywhere, so it's an identity."
      readout={<Readout items={[["formula", label, C.pink]]} />}
      controls={<Pills options={[{ v: "sin", l: "sin 2x" }, { v: "cos1", l: "cos 2x (1)" }, { v: "cos2", l: "cos 2x (2)" }, { v: "cos3", l: "cos 2x (3)" }] as const} value={k} onChange={setK} />}
    >
      <Plot x0={-PI} x1={2 * PI} y0={-1.6} y1={1.6} piX>
        {(p) => <>{p.curve(lhs, C.pink, { w: 4, op: 0.5 })}{p.curve(rhs, C.blue, { w: 2, dash: "7 5" })}</>}
      </Plot>
    </Sim>
  );
}

const IDS_SIMPLE: { l: string; L: Fn; R: Fn }[] = [
  { l: "tan x cos x = sin x", L: (x) => Math.tan(x) * Math.cos(x), R: Math.sin },
  { l: "1 + tan²x = sec²x", L: (x) => 1 + Math.tan(x) ** 2, R: (x) => 1 / Math.cos(x) ** 2 },
  { l: "sin²x / (1 − cos x) = 1 + cos x", L: (x) => Math.sin(x) ** 2 / (1 - Math.cos(x)), R: (x) => 1 + Math.cos(x) },
  { l: "sec x − cos x = sin x tan x", L: (x) => 1 / Math.cos(x) - Math.cos(x), R: (x) => Math.sin(x) * Math.tan(x) },
  { l: "sin x + cos x = 1  (?)", L: (x) => Math.sin(x) + Math.cos(x), R: () => 1 },
];
const IDS_COMPLEX: { l: string; L: Fn; R: Fn }[] = [
  { l: "(sin x + cos x)² = 1 + sin 2x", L: (x) => (Math.sin(x) + Math.cos(x)) ** 2, R: (x) => 1 + Math.sin(2 * x) },
  { l: "sin 2x / (1 − cos 2x) = cot x", L: (x) => Math.sin(2 * x) / (1 - Math.cos(2 * x)), R: (x) => 1 / Math.tan(x) },
  { l: "cos 2x / (sin x + cos x) = cos x − sin x", L: (x) => Math.cos(2 * x) / (Math.sin(x) + Math.cos(x)), R: (x) => Math.cos(x) - Math.sin(x) },
  { l: "sin(x + π/2) = cos x", L: (x) => Math.sin(x + PI / 2), R: Math.cos },
  { l: "cos 2x = 2 cos x  (?)", L: (x) => Math.cos(2 * x), R: (x) => 2 * Math.cos(x) },
];
export function IdentitySim({ level = "simple" }: { level?: "simple" | "complex" }) {
  const list = level === "simple" ? IDS_SIMPLE : IDS_COMPLEX;
  const [i, setI] = useState(0);
  const { L, R } = list[i];
  let err = 0;
  for (let x = -3; x <= 3; x += 0.013) { const a = L(x), b = R(x); if (isFinite(a) && isFinite(b) && Math.abs(a) < 50) err = Math.max(err, Math.abs(a - b)); }
  const ok = err < 1e-6;
  return (
    <Sim
      hint="Graph both sides. If the graphs match everywhere, it's an identity — then prove it with algebra."
      readout={<Readout items={[["", ok ? "identity ✓ (graphs match)" : "NOT an identity ✗", ok ? C.green : C.red]]} />}
      controls={<Pills options={list.map((d, j) => ({ v: String(j), l: d.l }))} value={String(i)} onChange={(v) => setI(+v)} />}
    >
      <Plot x0={-PI} x1={2 * PI} y0={-3} y1={3} piX>
        {(p) => <>{p.curve(L, C.pink, { w: 4, op: 0.5 })}{p.curve(R, C.blue, { w: 2, dash: "7 5" })}</>}
      </Plot>
    </Sim>
  );
}

/* 7.5 Linear trig equations */
export function TrigEqSim() {
  const [fn, setFn] = useState<"sin" | "cos">("sin");
  const [c, setC] = useState(0.5);
  const [k, setK] = useState(1);
  const f = (x: number) => (fn === "sin" ? Math.sin(k * x) : Math.cos(k * x));
  const sols = roots((x) => f(x) - c, 0, 2 * PI, 2000).filter((x) => x >= 0 && x <= 2 * PI + 1e-9);
  if (Math.abs(f(0) - c) < 1e-9 && !sols.some((s) => s < 1e-6)) sols.unshift(0);
  return (
    <Sim
      hint={k > 1 ? `With ${fn} ${k}x, the period is 2π/${k}: keep adding 2π/${k} to find every solution in [0, 2π].` : "Find the reference angle, then use CAST to find every solution in [0, 2π]."}
      readout={<Readout items={[["equation", `${fn} ${k > 1 ? k : ""}x = ${num(c)}`, C.pink], ["solutions", sols.length ? sols.map(piStr).join(",  ") : "none", C.green]]} />}
      controls={<>
        <Pills options={["sin", "cos"] as const} value={fn} onChange={setFn} />
        <Slider label="value" value={c} min={-1} max={1} step={0.05} onChange={setC} />
        <Slider label="k" value={k} min={1} max={3} step={1} onChange={setK} d={0} />
      </>}
    >
      <Plot x0={-0.2} x1={2 * PI + 0.2} y0={-1.4} y1={1.4} piX>
        {(p) => <>{p.curve(f, C.blue)}{p.hline(c, C.pink, "")}{sols.map((s) => <g key={s}>{p.dot(s, c, C.green)}</g>)}</>}
      </Plot>
    </Sim>
  );
}

/* 7.6 Quadratic trig equations */
const TQ = {
  a: { eq: "2sin²x − sin x − 1 = 0", fac: "(2 sin x + 1)(sin x − 1) = 0", vals: [1, -0.5], f: Math.sin, fn: "sin" },
  b: { eq: "2cos²x + cos x − 1 = 0", fac: "(2 cos x − 1)(cos x + 1) = 0", vals: [0.5, -1], f: Math.cos, fn: "cos" },
  c: { eq: "sin²x − sin x = 0", fac: "sin x (sin x − 1) = 0", vals: [0, 1], f: Math.sin, fn: "sin" },
};
export function TrigQuadSim() {
  const [k, setK] = useState<keyof typeof TQ>("a");
  const { fac, vals, f, fn } = TQ[k];
  const sols = vals.flatMap((v) => {
    const r = roots((x) => f(x) - v, -1e-3, 2 * PI + 1e-3, 3000);
    const extra = Math.abs(f(0) - v) < 1e-9 ? [0, 2 * PI] : [];
    return [...r, ...extra];
  }).filter((x, i, arr) => x >= -1e-6 && x <= 2 * PI + 1e-6 && arr.findIndex((y) => Math.abs(y - x) < 1e-4) === i).sort((a, b) => a - b);
  return (
    <Sim
      hint="Factor like a quadratic, then solve each simple equation."
      readout={<Readout items={[["factor", fac, C.text], ["so", vals.map((v) => `${fn} x = ${num(v)}`).join("  or  "), C.pink], ["x", sols.map(piStr).join(",  "), C.green]]} />}
      controls={<Pills options={(Object.keys(TQ) as (keyof typeof TQ)[]).map((v) => ({ v, l: TQ[v].eq }))} value={k} onChange={setK} />}
    >
      <Plot x0={-0.2} x1={2 * PI + 0.2} y0={-1.4} y1={1.4} piX>
        {(p) => <>{p.curve(f, C.blue)}{vals.map((v) => <g key={v}>{p.hline(v, C.pink, "")}</g>)}{sols.map((s) => <g key={s}>{p.dot(s, f(s), C.green)}</g>)}</>}
      </Plot>
    </Sim>
  );
}

/* ======================= UNIT 7: Combinations ======================= */

export function CombineSim({ ops = ["+", "−"] }: { ops?: ("+" | "−" | "×" | "÷")[] }) {
  const [op, setOp] = useState(ops[0]);
  const [x, setX] = useState(1);
  const f = op === "÷" ? (t: number) => t + 1 : (t: number) => 0.5 * t;
  const g = op === "÷" ? (t: number) => t * t - 4 : op === "×" ? (t: number) => t * t - 1 : (t: number) => Math.sin(2 * t) + 1;
  const h = (t: number) => (op === "+" ? f(t) + g(t) : op === "−" ? f(t) - g(t) : op === "×" ? f(t) * g(t) : f(t) / g(t));
  const fl = op === "÷" ? "x + 1" : "0.5x";
  const gl = op === "÷" ? "x² − 4" : op === "×" ? "x² − 1" : "sin 2x + 1";
  const note = op === "+" || op === "−" ? `Add/subtract the y-values at each x.` : op === "×" ? "Multiply y-values. Where f or g is 0, the product is 0. Where f = ±1, the product = ±g." : "Divide y-values. Where g = 0 you get an asymptote (or a hole).";
  return (
    <Sim
      hint={`${note} Domain: where both f and g exist.`}
      readout={<Readout items={[["f(x)", fl, C.blue], ["g(x)", gl, C.amber], [`f(${num(x)}) ${op} g(${num(x)})`, `${num(f(x))} ${op} ${num(g(x))} = ${num(h(x))}`, C.pink]]} />}
      controls={<>{ops.length > 1 && <Pills options={ops} value={op} onChange={setOp} />}</>}
    >
      <Plot x0={-4} x1={4} y0={-5} y1={6} onDrag={(t) => setX(clamp(t, -3.9, 3.9))}>
        {(p) => <>
          {op === "÷" && <>{p.vline(-2, C.red)}{p.vline(2, C.red)}</>}
          {p.curve(f, C.blue, { w: 1.6 })}{p.curve(g, C.amber, { w: 1.6 })}{p.curve(h, C.pink, { w: 3 })}
          {p.seg(x, 0, x, f(x), C.blue, 3)}
          {p.seg(x + 0.06, 0, x + 0.06, g(x), C.amber, 3)}
          {isFinite(h(x)) && p.dot(x, clamp(h(x), -5, 6), C.pink, { handle: true })}
        </>}
      </Plot>
    </Sim>
  );
}

const COMP = {
  a: { f: (x: number) => x * x, g: (x: number) => x + 1, fl: "x²", gl: "x + 1" },
  b: { f: (x: number) => Math.sqrt(x), g: (x: number) => x - 2, fl: "√x", gl: "x − 2" },
  c: { f: (x: number) => 2 * x - 3, g: (x: number) => Math.abs(x), fl: "2x − 3", gl: "|x|" },
};
export function ComposeSim() {
  const [k, setK] = useState<keyof typeof COMP>("a");
  const [x, setX] = useState(1);
  const { f, g, fl, gl } = COMP[k];
  const fg = (t: number) => f(g(t)), gf = (t: number) => g(f(t));
  return (
    <Sim
      hint="f(g(x)): put x into g first, then put that answer into f. Order matters."
      readout={<Readout items={[["f(x)", fl, C.blue], ["g(x)", gl, C.amber], ["f(g(x))", `x = ${num(x)} → g = ${num(g(x))} → f = ${isFinite(fg(x)) ? num(fg(x)) : "undefined"}`, C.pink], ["g(f(x))", isFinite(gf(x)) ? num(gf(x)) : "undefined", C.green]]} />}
      controls={<>
        <Pills options={(Object.keys(COMP) as (keyof typeof COMP)[]).map((v) => ({ v, l: `f = ${COMP[v].fl}, g = ${COMP[v].gl}` }))} value={k} onChange={setK} />
        <Slider label="x" value={x} min={-4} max={4} step={0.5} onChange={setX} d={1} color={C.amber} />
      </>}
    >
      <Plot x0={-4} x1={4} y0={-4} y1={8}>
        {(p) => <>{p.curve(fg, C.pink)}{p.curve(gf, C.green, { dash: "7 5" })}{isFinite(fg(x)) && p.dot(x, fg(x), C.pink)}{p.text(3.5, clamp(fg(3.5), -4, 7.5), "f∘g", C.pink, { dx: -30 })}{p.text(-3.5, clamp(gf(-3.5), -4, 7.5), "g∘f", C.green, { dx: 4 })}</>}
      </Plot>
    </Sim>
  );
}

/* 9.6 Guess and improve */
export function GuessImproveSim() {
  const F = (x: number) => Math.pow(2, x) - (x + 3);
  const [hist, setHist] = useState<[number, number][]>([[0, 4]]);
  const [lo, hi] = hist[hist.length - 1];
  const mid = (lo + hi) / 2;
  const next = () => setHist((h) => [...h, F(lo) * F(mid) <= 0 ? [lo, mid] : [mid, hi]]);
  return (
    <Sim
      hint="Solve 2ˣ = x + 3. Guess the midpoint; keep the half where the sides switch which is bigger."
      readout={<DataTable head={["guess x", "2ˣ", "x + 3", "result"]} rows={hist.slice(-6).map(([a, b]) => { const m = (a + b) / 2; return [num(m, 2), num(Math.pow(2, m), 2), num(m + 3, 2), F(m) > 0 ? "too big" : "too small"]; })} hi={Math.min(hist.length, 6) - 1} />}
      controls={<>
        <button className="play" onClick={next}>Next guess</button>
        <button className="play" onClick={() => setHist([[0, 4]])}>Reset</button>
      </>}
    >
      <Plot x0={-1} x1={4.5} y0={-1} y1={12}>
        {(p) => <>
          {p.poly([[lo, -1], [hi, -1], [hi, 12], [lo, 12]], C.amber, 0.08)}
          {p.curve((x) => Math.pow(2, x), C.blue)}{p.curve((x) => x + 3, C.pink)}
          {p.vline(mid, C.amber)}
        </>}
      </Plot>
    </Sim>
  );
}

/* ======================= UNIT 8: Rates of change ======================= */

const RATES = {
  poly: { f: (t: number) => -4.9 * t * t + 20 * t + 2, l: "h(t) = −4.9t² + 20t + 2  (ball height, m)", x: [0, 4.2], y: [0, 25], a: 1 },
  exp: { f: (t: number) => 100 * Math.pow(1.08, t), l: "P(t) = 100(1.08)ᵗ  (population)", x: [0, 30], y: [0, 1100], a: 10 },
  rational: { f: (t: number) => (50 * t) / (t * t + 4), l: "C(t) = 50t / (t² + 4)  (drug concentration)", x: [0, 10], y: [0, 15], a: 1 },
  trig: { f: (t: number) => 10 * Math.sin((PI * t) / 6) + 12, l: "h(t) = 10 sin(πt/6) + 12  (tide height, m)", x: [0, 24], y: [0, 25], a: 2 },
  problem: { f: (t: number) => 50 * (1 - t / 20) ** 2, l: "V(t) = 50(1 − t/20)²  (water draining, L)", x: [0, 20], y: [0, 55], a: 5 },
};
export function RateSim({ kind = "poly" }: { kind?: keyof typeof RATES }) {
  const R = RATES[kind];
  const [a, setA] = useState(R.a);
  const [h, setH] = useState((R.x[1] - R.x[0]) / 6);
  const f = R.f;
  const avg = (hh: number) => (f(a + hh) - f(a)) / hh;
  const inst = avg(1e-6);
  return (
    <Sim
      hint="Make h smaller: the secant becomes the tangent."
      readout={<Readout items={[["average rate", num(avg(h), 2), C.pink], ["instantaneous rate", num(inst, 2), C.green]]} />}
      controls={<>
        <Slider label="point a" value={a} min={R.x[0]} max={R.x[1] - 0.5} step={(R.x[1] - R.x[0]) / 100} onChange={setA} color={C.amber} />
        <Slider label="interval h" value={h} min={0.01} max={(R.x[1] - R.x[0]) / 3} onChange={setH} color={C.pink} />
      </>}
    >
      <p className="eq">{R.l}</p>
      <Plot x0={R.x[0] - (R.x[1] - R.x[0]) * 0.03} x1={R.x[1]} y0={R.y[0]} y1={R.y[1]}>
        {(p) => <>
          {p.curve(f, C.blue)}
          {p.tangent(a, f(a), inst, C.green, 1.5, "6 5")}
          {p.tangent(a, f(a), avg(h), C.pink, 2)}
          {p.dot(a, f(a), C.amber)}{p.dot(a + h, f(a + h), C.pink)}
        </>}
      </Plot>
    </Sim>
  );
}

/* 2.4 Rates of change & graphical models */
export function GraphModelSim() {
  const d = (t: number) => (t < 3 ? 1.5 * t : t < 5 ? 4.5 : t < 8 ? 4.5 + 0.5 * (t - 5) ** 2 / 1.5 : 7.5 - 1.2 * (t - 8));
  const [t, setT] = useState(2);
  const v = (d(t + 1e-4) - d(t - 1e-4)) / 2e-4;
  const desc = Math.abs(v) < 0.02 ? "standing still" : v > 0 ? (t > 5 && t < 8 ? "moving away, speeding up" : "moving away, constant speed") : "coming back";
  return (
    <Sim
      hint="On a distance-time graph, the slope is the speed. Flat = stopped. Steeper = faster. Curved = changing speed."
      readout={<Readout items={[["t", num(t, 1) + " s", C.amber], ["slope (velocity)", num(v, 2) + " m/s", C.pink], ["", desc, C.text]]} />}
      controls={<Slider label="time t" value={t} min={0} max={10} step={0.05} onChange={setT} color={C.amber} />}
    >
      <Plot x0={-0.3} x1={10.3} y0={-0.5} y1={8} xLabel="t (s)" yLabel="d (m)" onDrag={(x) => setT(clamp(x, 0, 10))}>
        {(p) => <>{p.curve(d, C.blue)}{p.tangent(t, d(t), v, C.pink, 1.5, "6 5")}{p.dot(t, d(t), C.amber, { handle: true })}</>}
      </Plot>
    </Sim>
  );
}
