"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, clamp, Stage3D, Face, V3, DataTable, NumberLine } from "./kit";
import { roots } from "./curves";
import { StepBar, StepLines } from "./steps";

/* ---------- helpers ---------- */
export const num = (v: number, d = 2) => {
  if (!isFinite(v)) return v > 0 ? "∞" : "−∞";
  const r = +v.toFixed(d);
  return (Object.is(r, -0) ? 0 : r).toString().replace("-", "−");
};
const pv = (c: number[], x: number) => c.reduce((s, k) => s * x + k, 0);
const SUP = ["", "", "²", "³", "⁴", "⁵"];
export function polyStr(c: number[]) {
  const n = c.length - 1;
  let out = "";
  c.forEach((k, i) => {
    const p = n - i;
    if (k === 0) return;
    const sign = k < 0 ? " − " : out ? " + " : "";
    const a = Math.abs(k);
    const coef = a === 1 && p > 0 ? "" : num(a);
    out += sign + coef + (p > 0 ? "x" + SUP[p] : "");
  });
  return out.trim() || "0";
}
const sgn = (v: number) => (v < 0 ? ` − ${num(-v)}` : ` + ${num(v)}`);

/* 3.5 Polynomial division: long and synthetic, one step at a time */
const SUPS = ["", "", "²", "³", "⁴", "⁵"];
const term = (k: number, p: number, first = false) => {
  const a = Math.abs(k);
  const body = (a === 1 && p > 0 ? "" : num(a)) + (p > 0 ? "x" + SUPS[p] : "");
  if (first) return (k < 0 ? "−" : "") + body;
  return (k < 0 ? "− " : "+ ") + body;
};
const DIVS = [
  { c: [1, -3, 5, -4], a: 2 },
  { c: [2, 3, -8, 3], a: 1 },
  { c: [1, 0, -7, -6], a: -2 },
];
const divisorStr = (a: number) => `x ${a < 0 ? "+" : "−"} ${Math.abs(a)}`;

export function PolyDivisionSim() {
  const [ex, setEx] = useState(0);
  const [mode, setMode] = useState<"long" | "syn">("long");
  const [step, setStep] = useState(0);
  const { c, a } = DIVS[ex];
  const n = c.length - 1;

  // long division bookkeeping
  const q: number[] = [], prod: [number, number][] = [], diff: number[] = [];
  const cur = [...c];
  for (let k = 0; k < n; k++) {
    const qk = cur[k]; q.push(qk);
    prod.push([qk, -a * qk]);
    cur[k + 1] += a * qk; diff.push(cur[k + 1]);
  }
  const r = cur[n];
  // synthetic bookkeeping
  const out: number[] = [c[0]];
  for (let i = 1; i <= n; i++) out.push(c[i] + a * out[i - 1]);

  const total = mode === "long" ? 3 * n : 2 * n + 1;
  const reset = (f: () => void) => { f(); setStep(0); };

  let note = "";
  if (mode === "long") {
    if (step === 0) note = `Divide ${polyStr(c)} by ${divisorStr(a)}.`;
    else {
      const k = Math.floor((step - 1) / 3), s = (step - 1) % 3, p = n - 1 - k;
      const lead = term(k === 0 ? c[0] : diff[k - 1], p + 1, true);
      if (s === 0) note = `Divide: ${lead} ÷ x = ${term(q[k], p, true)}`;
      if (s === 1) note = `Multiply: ${term(q[k], p, true)} × (${divisorStr(a)})`;
      if (s === 2) note = k === n - 1 ? `Subtract. Remainder = ${num(r)}` : "Subtract, then bring down the next term.";
    }
  } else {
    if (step === 0) note = `Write the coefficients. Use ${num(a)} (from ${divisorStr(a)} = 0).`;
    else if (step === 1) note = "Bring down the first number.";
    else if (step === total) note = `Last number is the remainder: ${num(r)}`;
    else { const i = Math.floor(step / 2), mul = step % 2 === 0; note = mul ? `Multiply ${num(out[i - 1])} × ${num(a)} = ${num(a * out[i - 1])}` : `Add: ${num(c[i])} + ${num(a * out[i - 1])} = ${num(out[i])}`; }
  }

  // ---- long division grid: columns 0 = divisor, 1..n+1 = powers n..0
  const cols = n + 2;
  type Cell = { t: string; cls?: string };
  const rows: Cell[][] = [];
  const blank = (): Cell[] => Array.from({ length: cols }, () => ({ t: "" }));
  if (mode === "long") {
    const qRow = blank();
    const shownQ = step === 0 ? 0 : Math.floor((step - 1) / 3) + 1;
    for (let k = 0; k < shownQ; k++) qRow[k + 2] = { t: term(q[k], n - 1 - k, k === 0), cls: k === shownQ - 1 && (step - 1) % 3 === 0 ? "hi" : "" };
    rows.push(qRow);
    const dRow = blank();
    dRow[0] = { t: divisorStr(a), cls: "dv" };
    c.forEach((v, i) => (dRow[i + 1] = { t: term(v, n - i, i === 0), cls: "dd" + (i === 0 ? " first" : "") }));
    rows.push(dRow);
    for (let k = 0; k < n; k++) {
      const base = 3 * k + 1;
      if (step >= base + 1) {
        const pr = blank(), p = n - 1 - k;
        pr[k + 1] = { t: "−(" + term(prod[k][0], p + 1, true), cls: "ul" + (step === base + 1 ? " hi" : "") };
        pr[k + 2] = { t: term(prod[k][1], p) + ")", cls: "ul" + (step === base + 1 ? " hi" : "") };
        rows.push(pr);
      }
      if (step >= base + 2) {
        const dr = blank(), p = n - 1 - k, hi = step === base + 2 ? " hi" : "";
        dr[k + 2] = { t: term(diff[k], p, true), cls: hi.trim() };
        if (k + 2 <= n) dr[k + 3] = { t: term(c[k + 2], n - k - 2), cls: "down" + hi };
        if (k === n - 1) dr[k + 2].cls = "rem" + hi;
        rows.push(dr);
      }
    }
  }

  return (
    <Sim controls={<>
      <Pills options={DIVS.map((d, i) => ({ v: String(i), l: `(${polyStr(d.c)}) ÷ (${divisorStr(d.a)})` }))} value={String(ex)} onChange={(v) => reset(() => setEx(+v))} />
      <Pills options={[{ v: "long", l: "Long division" }, { v: "syn", l: "Synthetic" }] as const} value={mode} onChange={(v) => reset(() => setMode(v))} />
    </>}>
      <div className="division">
        {mode === "long" ? (
          <table className="longdiv"><tbody>
            {rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className={cell.cls}>{cell.t}</td>)}</tr>)}
          </tbody></table>
        ) : (
          <table className="syndiv"><tbody>
            <tr><td className="a">{num(a)}</td>{c.map((v, i) => <td key={i} className={step >= 1 && step % 2 === 1 && i === Math.floor(step / 2) && step > 1 ? "hi" : ""}>{num(v)}</td>)}</tr>
            <tr className="mid"><td />{c.map((_, i) => <td key={i} className={step === 2 * i ? "hi" : ""}>{i > 0 && step >= 2 * i ? num(a * out[i - 1]) : ""}</td>)}</tr>
            <tr className="res"><td />{out.map((v, i) => <td key={i} className={(step === 2 * i + 1 ? "hi" : "") + (i === n ? " rem" : "")}>{step >= 2 * i + 1 ? num(v) : ""}</td>)}</tr>
          </tbody></table>
        )}
        {step === total && <p className="result">{polyStr(c)} = ({divisorStr(a)})({polyStr(q)}){r === 0 ? "" : sgn(r)}</p>}
      </div>
      <StepBar step={step} total={total} setStep={setStep} note={note} />
    </Sim>
  );
}

/* 3.6 Remainder theorem */
const RT: Record<string, number[]> = { "x³ − 4x² + x + 6": [1, -4, 1, 6], "2x³ − 3x² − 11x + 6": [2, -3, -11, 6], "x³ + 2x² − 5": [1, 2, 0, -5] };
export function RemainderSim() {
  const [k, setK] = useState("x³ − 4x² + x + 6");
  const [a, setA] = useState(1);
  const c = RT[k];
  const f = (x: number) => pv(c, x);
  return (
    <Sim
      hint="Divide f(x) by (x − a): the remainder is just f(a)."
      readout={<Readout items={[["a", num(a), C.amber], ["remainder = f(a)", num(f(a)), f(a) === 0 ? C.green : C.pink]]} />}
      controls={<>
        <Pills options={Object.keys(RT)} value={k} onChange={setK} />
        <Slider label="a" value={a} min={-3} max={4} step={0.5} onChange={setA} d={1} color={C.amber} />
      </>}
    >
      <Plot x0={-3.5} x1={4.5} y0={-14} y1={14} onDrag={(x) => setA(clamp(Math.round(x * 2) / 2, -3, 4))}>
        {(p) => <>
          {p.curve(f, C.blue)}
          {p.seg(a, 0, a, f(a), C.pink, 2, "5 4")}
          {p.dot(a, f(a), C.pink, { handle: true })}
          {p.text(a, f(a), `f(${num(a)}) = ${num(f(a))}`, C.text, { dx: 10, dy: -8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 3.6 Factor theorem */
export function FactorSim() {
  const c = [1, -2, -5, 6];
  const f = (x: number) => pv(c, x);
  const [a, setA] = useState(-1);
  const cands = [1, -1, 2, -2, 3, -3, 6, -6];
  const isF = f(a) === 0;
  return (
    <Sim
      hint="Test the factors of the constant (±1, ±2, ±3, ±6). If f(a) = 0, then (x − a) is a factor."
      readout={<Readout items={[["f(x)", "x³ − 2x² − 5x + 6", C.blue], [`f(${a})`, num(f(a)), isF ? C.green : C.pink], ["", isF ? `(x ${a < 0 ? "+" : "−"} ${Math.abs(a)}) is a factor` : "not a factor", isF ? C.green : C.dim]]} />}
      controls={<Pills options={cands.map((v) => ({ v: String(v), l: (v > 0 ? "+" : "−") + Math.abs(v) }))} value={String(a)} onChange={(v) => setA(+v)} />}
    >
      <Plot x0={-6.5} x1={6.5} y0={-12} y1={14}>
        {(p) => <>
          {p.curve(f, C.blue)}
          {cands.map((v) => <g key={v}>{p.dot(v, 0, f(v) === 0 ? C.green : C.dim, { r: 3 })}</g>)}
          {p.seg(a, 0, a, clamp(f(a), -12, 14), isF ? C.green : C.pink, 2, "5 4")}
          {p.dot(a, clamp(f(a), -12, 14), isF ? C.green : C.pink, { r: 6 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 3.7 Sum / difference of cubes (3D) */
function box(o: V3, d: V3, color: string): Face[] {
  const [x, y, z] = o, [a, b, c] = d;
  const P = (i: number, j: number, k: number): V3 => [x + i * a, y + j * b, z + k * c];
  return [
    [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)],
    [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)],
    [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)],
  ].map((pts) => ({ pts, color, stroke: C.bg }));
}
export function CubesSim() {
  const [A, setA] = useState(3);
  const [B, setB] = useState(1.5);
  const [mode, setMode] = useState<"diff" | "sum">("diff");
  const b = Math.min(B, A - 0.25);
  const o = -A / 2;
  const faces: Face[] = mode === "diff"
    ? [...box([o, o, o], [A - b, A, A], C.blue), ...box([o + A - b, o, o], [b, A - b, A], C.amber), ...box([o + A - b, o + A - b, o], [b, b, A - b], C.green)]
    : [...box([o - 0.6, o, o], [A, A, A], C.blue), ...box([o + A, o, o], [B, B, B], C.pink)];
  const L = mode === "diff" ? A ** 3 - b ** 3 : A ** 3 + B ** 3;
  const Bv = mode === "diff" ? b : B;
  const R = mode === "diff" ? (A - Bv) * (A * A + A * Bv + Bv * Bv) : (A + Bv) * (A * A - A * Bv + Bv * Bv);
  return (
    <Sim
      hint={mode === "diff" ? "A³ − B³ splits into three blocks. Each has thickness (A − B): (A − B)·A², (A − B)·AB, (A − B)·B²." : "A³ + B³ = (A + B)(A² − AB + B²)."}
      readout={<Readout items={[[mode === "diff" ? "A³ − B³" : "A³ + B³", num(L), C.text], [mode === "diff" ? "(A − B)(A² + AB + B²)" : "(A + B)(A² − AB + B²)", num(R), C.green]]} />}
      controls={<>
        <Pills options={[{ v: "diff", l: "Difference" }, { v: "sum", l: "Sum" }] as const} value={mode} onChange={setMode} />
        <Slider label="A" value={A} min={1.5} max={4} step={0.5} onChange={setA} d={1} color={C.blue} />
        <Slider label="B" value={B} min={0.5} max={3} step={0.5} onChange={setB} d={1} color={C.amber} />
      </>}
    >
      <Stage3D scale={48} axes={false} floor={false} initPitch={0.5}>
        {(s) => <>{s.faces(faces)}</>}
      </Stage3D>
    </Sim>
  );
}

/* 4.1 Solving polynomial equations */
const ZP: Record<string, { c: number[]; fac: string; y: [number, number] }> = {
  "x³ − 7x − 6": { c: [1, 0, -7, -6], fac: "(x + 1)(x + 2)(x − 3)", y: [-14, 10] },
  "x⁴ − 5x² + 4": { c: [1, 0, -5, 0, 4], fac: "(x − 1)(x + 1)(x − 2)(x + 2)", y: [-4, 8] },
  "2x³ − 3x² − 3x + 2": { c: [2, -3, -3, 2], fac: "(x − 2)(2x − 1)(x + 1)", y: [-8, 8] },
  "x³ − 2x² + x − 2": { c: [1, -2, 1, -2], fac: "(x − 2)(x² + 1)", y: [-10, 8] },
};
export function PolyZerosSim() {
  const [k, setK] = useState("x³ − 7x − 6");
  const { c, fac, y } = ZP[k];
  const f = (x: number) => pv(c, x);
  const z = roots(f, -4, 4);
  return (
    <Sim
      hint="Factor, set each factor = 0. The zeros are where the graph meets the x-axis."
      readout={<Readout items={[["factored", fac, C.blue], ["zeros", z.map((v) => num(v)).join(", "), C.green]]} />}
      controls={<Pills options={Object.keys(ZP)} value={k} onChange={setK} />}
    >
      <Plot x0={-4} x1={4} y0={y[0]} y1={y[1]}>
        {(p) => <>{p.curve(f, C.blue)}{z.map((v) => <g key={v}>{p.dot(v, 0, C.green)}{p.text(v, 0, num(v), C.green, { dy: -10, anchor: "middle" })}</g>)}</>}
      </Plot>
    </Sim>
  );
}

/* 4.2 Linear inequalities */
const OPS = ["<", "≤", ">", "≥"] as const;
type Op = (typeof OPS)[number];
const flip = (o: Op): Op => ({ "<": ">", "≤": "≥", ">": "<", "≥": "≤" } as const)[o];
export function LinIneqSim() {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(-5);
  const [op, setOp] = useState<Op>("<");
  const A = a === 0 ? 1 : a;
  const v = (c - b) / A;
  const o2 = A < 0 ? flip(op) : op;
  const closed = o2 === "≤" || o2 === "≥";
  const left = o2 === "<" || o2 === "≤";
  const lhs = `${A === 1 ? "" : A === -1 ? "−" : num(A)}x`;
  return (
    <Sim
      controls={<>
        <Pills options={OPS} value={op} onChange={setOp} />
        <Slider label="a" value={A} min={-4} max={4} step={1} onChange={(x) => setA(x === 0 ? 1 : x)} d={0} />
        <Slider label="b" value={b} min={-6} max={6} step={1} onChange={setB} d={0} />
        <Slider label="c" value={c} min={-8} max={8} step={1} onChange={setC} d={0} />
      </>}
    >
      <div className="steplines">
        <div>{lhs}{sgn(b)} {op} {num(c)}</div>
        <div>{lhs} {op} {num(c - b)}</div>
        <div className="cur">x {o2} {num(v)} {A < 0 && <em className="flag">sign flipped (divided by {num(A)})</em>}</div>
      </div>
      <NumberLine lo={-8} hi={8} iv={[left ? [-Infinity, v, false, closed] : [v, Infinity, closed, false]]} marks={[{ x: v, label: num(v) }]} />
    </Sim>
  );
}

/* 4.3 Polynomial inequalities with a sign table */
export function SignChartSim() {
  const [r1, setR1] = useState(-3);
  const [r2, setR2] = useState(2);
  const [op, setOp] = useState<Op>(">");
  const lo = Math.min(r1, r2), hi = Math.max(r1, r2);
  const f = (x: number) => (x - r1) * (x - r2);
  const pts = [lo - 1, (lo + hi) / 2, hi + 1];
  const s = (v: number) => (v > 0 ? "+" : "−");
  const want = op === ">" || op === "≥" ? 1 : -1;
  const closed = op === "≥" || op === "≤";
  const iv: [number, number, boolean, boolean][] = lo === hi ? [] : want > 0 ? [[-Infinity, lo, false, closed], [hi, Infinity, closed, false]] : [[lo, hi, closed, closed]];
  const fac = (r: number) => `(x ${r < 0 ? "+" : "−"} ${Math.abs(r)})`;
  return (
    <Sim
      hint="Find the zeros, split the number line, test the sign in each interval."
      readout={<DataTable head={["", `x < ${lo}`, `${lo} < x < ${hi}`, `x > ${hi}`]} rows={[
        [fac(r1), ...pts.map((x) => s(x - r1))],
        [fac(r2), ...pts.map((x) => s(x - r2))],
        ["product", ...pts.map((x) => s(f(x)))],
      ]} hi={2} />}
      controls={<>
        <Pills options={OPS} value={op} onChange={setOp} />
        <Slider label="zero 1" value={r1} min={-5} max={5} step={1} onChange={setR1} d={0} />
        <Slider label="zero 2" value={r2} min={-5} max={5} step={1} onChange={setR2} d={0} />
      </>}
    >
      <p className="eq center">{fac(r1)}{fac(r2)} {op} 0</p>
      <NumberLine lo={-7} hi={7} iv={iv} marks={[{ x: lo, label: String(lo) }, { x: hi, label: String(hi) }]} />
    </Sim>
  );
}

/* 8.3 Definition of a logarithm */
export function LogDefSim() {
  const [b, setB] = useState(2);
  const [x, setX] = useState(1.5);
  const B = Math.abs(b - 1) < 0.05 ? 1.05 : b;
  const y = Math.pow(B, x);
  return (
    <Sim
      hint="log is the inverse of the exponential: swap x and y, reflect in y = x."
      readout={<Readout items={[["exponential", `${num(B)}^${num(x)} = ${num(y)}`, C.blue], ["log form", `log${sub(num(B))}(${num(y)}) = ${num(x)}`, C.pink]]} />}
      controls={<>
        <Slider label="base b" value={b} min={0.3} max={5} step={0.1} onChange={setB} d={1} />
        <Slider label="x" value={x} min={-2} max={2.5} onChange={setX} color={C.amber} />
      </>}
    >
      <Plot x0={-4} x1={8} y0={-4} y1={6}>
        {(p) => <>
          {p.curve((t) => t, C.dim, { w: 1, dash: "4 4" })}
          {p.curve((t) => Math.pow(B, t), C.blue)}
          {p.curve((t) => Math.log(t) / Math.log(B), C.pink, { a: 0.01 })}
          {p.seg(x, y, y, x, C.dim, 1, "3 4")}
          {p.dot(x, y, C.blue)}{p.dot(y, x, C.pink)}
          {p.text(2.2, Math.pow(B, 2.2), "y = bˣ", C.blue, { dx: 8 })}
          {p.text(7, Math.log(7) / Math.log(B), "y = log_b x", C.pink, { dy: -10, anchor: "end" })}
        </>}
      </Plot>
    </Sim>
  );
}
const SUBS: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", ".": ".", "−": "₋" };
export const sub = (s: string) => s.split("").map((ch) => SUBS[ch] ?? ch).join("");

/* 8.4 Log laws */
const LAWS = {
  product: { l: "Product", show: (x: number, y: number) => [`log(${x} × ${y})`, `log ${x} + log ${y}`], L: (x: number, y: number) => Math.log10(x * y), parts: (x: number, y: number) => [Math.log10(x), Math.log10(y)] },
  quotient: { l: "Quotient", show: (x: number, y: number) => [`log(${x} ÷ ${y})`, `log ${x} − log ${y}`], L: (x: number, y: number) => Math.log10(x / y), parts: (x: number, y: number) => [Math.log10(x), -Math.log10(y)] },
  power: { l: "Power", show: (x: number, y: number) => [`log(${x}${SUPS[y] ?? "^" + y})`, `${y} × log ${x}`], L: (x: number, y: number) => y * Math.log10(x), parts: (x: number, y: number) => Array(y).fill(Math.log10(x)) },
};
export function LogLawsSim() {
  const [law, setLaw] = useState<keyof typeof LAWS>("product");
  const [x, setX] = useState(8);
  const [y, setY] = useState(2);
  const Lw = LAWS[law];
  const [lt, rt] = Lw.show(x, y);
  const total = Lw.L(x, y), parts = Lw.parts(x, y);
  const W = 520, k = W / 4.2;
  let acc = 0;
  return (
    <Sim
      controls={<>
        <Pills options={Object.entries(LAWS).map(([v, o]) => ({ v: v as keyof typeof LAWS, l: o.l }))} value={law} onChange={setLaw} />
        <Slider label="x" value={x} min={2} max={20} step={1} onChange={setX} d={0} />
        <Slider label={law === "power" ? "n" : "y"} value={y} min={2} max={law === "power" ? 4 : 10} step={1} onChange={setY} d={0} color={C.pink} />
      </>}
    >
      <div className="pad">
        <p className="eq center big">{lt} = {rt}</p>
        <svg viewBox={`0 0 ${W + 20} 96`} className="plot">
          <rect x={10} y={14} width={Math.max(0, total * k)} height={26} rx={3} fill={C.blue} />
          <text x={14 + Math.max(0, total * k)} y={32} fill={C.text} fontSize={13}>{lt} = {num(total)}</text>
          {parts.map((v, i) => {
            const x0 = 10 + acc * k; acc += v;
            const w = v * k;
            return <rect key={i} x={w < 0 ? x0 + w : x0} y={56} width={Math.abs(w)} height={26} rx={3} fill={w < 0 ? "none" : i % 2 ? C.pink : C.amber} stroke={w < 0 ? C.red : C.bg} strokeDasharray={w < 0 ? "4 3" : undefined} strokeWidth={1.5} />;
          })}
          <text x={14 + Math.max(acc, ...parts.map((_, i) => parts.slice(0, i + 1).reduce((s, t) => s + t, 0))) * k} y={74} fill={C.text} fontSize={13}>{rt}</text>
        </svg>
      </div>
    </Sim>
  );
}

/* 8.5 Exponential equations */
export function ExpEqSim() {
  const [b, setB] = useState(2);
  const [c, setC] = useState(10);
  const x = Math.log(c) / Math.log(b);
  return (
    <Sim
      hint="Take log of both sides: x·log b = log c, so x = log c ÷ log b."
      readout={<Readout items={[["equation", `${num(b)}ˣ = ${num(c)}`, C.text], ["x = log c / log b", num(x, 2), C.green]]} />}
      controls={<>
        <Slider label="b" value={b} min={1.2} max={5} step={0.1} onChange={setB} d={1} />
        <Slider label="c" value={c} min={0.5} max={30} step={0.5} onChange={setC} d={1} color={C.pink} />
      </>}
    >
      <Plot x0={-3} x1={8} y0={-2} y1={32}>
        {(p) => <>
          {p.curve((t) => Math.pow(b, t), C.blue)}
          {p.hline(c, C.pink, "")}
          {p.seg(x, 0, x, c, C.green, 1.5, "5 4")}
          {p.dot(x, c, C.green)}
          {p.text(x, 0, `x = ${num(x)}`, C.green, { dy: 16, anchor: "middle" })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 8.6 Log equations: solve, then check */
const LE = {
  a: { tex: "log x + log(x − 3) = 1", dom: 3, steps: ["log[x(x − 3)] = 1", "x(x − 3) = 10¹", "x² − 3x − 10 = 0", "(x − 5)(x + 2) = 0", "x = 5 or x = −2"], sols: [5, -2], arg: "x − 3" },
  b: { tex: "log₂(x + 1) + log₂(x − 1) = 3", dom: 1, steps: ["log₂[(x + 1)(x − 1)] = 3", "x² − 1 = 2³", "x² = 9", "x = 3 or x = −3"], sols: [3, -3], arg: "x − 1" },
};
export function LogEqSim() {
  const [k, setK] = useState<keyof typeof LE>("a");
  const [step, setStep] = useState(0);
  const { tex, dom, steps, sols, arg } = LE[k];
  const lines = [tex, ...steps, ...sols.map((v) => v > dom ? `Check x = ${v}: ✓ works` : `Check x = ${num(v)}: log of a negative (${arg} < 0) ✗ reject`)];
  return (
    <Sim controls={<Pills options={[{ v: "a", l: LE.a.tex }, { v: "b", l: LE.b.tex }] as const} value={k} onChange={(v) => { setK(v); setStep(0); }} />}>
      <StepLines lines={lines} step={step} />
      <StepBar step={step} total={lines.length - 1} setStep={setStep} note={step === 0 ? "Combine the logs first." : step <= steps.length ? "" : "Always check in the original equation."} />
    </Sim>
  );
}

/* 8.7 Exponential & log models */
export function ExpModelSim() {
  const [mode, setMode] = useState<"grow" | "decay">("grow");
  const [P, setP] = useState(1000);
  const [r, setR] = useState(6);
  const [h, setH] = useState(5);
  const [T, setT] = useState(2000);
  const A = mode === "grow" ? (t: number) => P * Math.pow(1 + r / 100, t) : (t: number) => P * Math.pow(0.5, t / h);
  const target = mode === "grow" ? T : Math.min(T, P - 1);
  const t = mode === "grow" ? Math.log(target / P) / Math.log(1 + r / 100) : h * Math.log(target / P) / Math.log(0.5);
  return (
    <Sim
      hint={mode === "grow" ? "A = P(1 + r)ᵗ. Solve for t with logs." : "A = A₀(½)^(t/h), h = half-life. Solve for t with logs."}
      readout={<Readout items={[["model", mode === "grow" ? `A = ${P}(${num(1 + r / 100, 2)})ᵗ` : `A = ${P}(0.5)^(t/${h})`, C.blue], [`time to reach ${num(target, 0)}`, num(t, 2), C.green]]} />}
      controls={<>
        <Pills options={[{ v: "grow", l: "Growth" }, { v: "decay", l: "Half-life" }] as const} value={mode} onChange={setMode} />
        <Slider label="start amount" value={P} min={100} max={2000} step={100} onChange={setP} d={0} />
        {mode === "grow"
          ? <Slider label="rate r (%)" value={r} min={1} max={20} step={0.5} onChange={setR} d={1} />
          : <Slider label="half-life h" value={h} min={1} max={20} step={1} onChange={setH} d={0} />}
        <Slider label="target amount" value={T} min={50} max={5000} step={50} onChange={setT} d={0} color={C.pink} />
      </>}
    >
      <Plot x0={-1} x1={40} y0={0} y1={5200}>
        {(p) => <>
          {p.curve(A, C.blue, { a: 0 })}
          {p.hline(target, C.pink, "")}
          {isFinite(t) && t > 0 && <>{p.seg(t, 0, t, target, C.green, 1.5, "5 4")}{p.dot(t, target, C.green)}</>}
        </>}
      </Plot>
    </Sim>
  );
}
