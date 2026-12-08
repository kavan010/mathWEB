"use client";

import { useRef, useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, Stage3D, V3, Api3 } from "./kit";

type P2 = [number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sc = (k: number, a: V3): V3 => [k * a[0], k * a[1], k * a[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => sc(1 / (Math.hypot(...a) || 1), a);
const sg = (v: number, d = 1) => (v < 0 ? ` − ${fmt(-v, d)}` : ` + ${fmt(v, d)}`);

function planePatch(n: V3, d: number, size = 3.2): V3[] {
  const p0 = sc(d / dot(n, n), n);
  const e: V3 = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = norm(cross(n, e)), v = norm(cross(n, u));
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(p0, add(sc(a * size, u), sc(b * size, v))));
}
function drawPlane(s: Api3, n: V3, d: number, color: string, size?: number) {
  const pts = planePatch(n, d, size);
  return <>{s.poly(pts, color, 0.22)}</>;
}

function useHandles(pts: Record<string, P2>, set: (k: string, v: P2) => void) {
  const active = useRef<string | null>(null);
  return (x: number, y: number, phase: "down" | "move" | "up") => {
    if (phase === "down") {
      let best: string | null = null, bd = 1.2;
      for (const [k, v] of Object.entries(pts)) { const d = Math.hypot(v[0] - x, v[1] - y); if (d < bd) { bd = d; best = k; } }
      active.current = best;
    }
    if (phase === "up") { active.current = null; return; }
    if (active.current) set(active.current, [Math.round(x * 2) / 2, Math.round(y * 2) / 2]);
  };
}

/* 8.1 Vector & parametric line in R² */
export function LineParamSim() {
  const [r0, setR0] = useState<P2>([-3, -1]);
  const [tip, setTip] = useState<P2>([-1, 0]);
  const [t, setT] = useState(1.5);
  const onDrag = useHandles({ r0, tip }, (k, p) => (k === "r0" ? setR0(p) : setTip(p)));
  const m: P2 = [tip[0] - r0[0], tip[1] - r0[1]];
  const P: P2 = [r0[0] + t * m[0], r0[1] + t * m[1]];
  return (
    <Sim
      hint="Start at r₀, walk t copies of the direction vector m. Every t gives a point on the line."
      readout={<Readout items={[["vector", `r = [${r0}] + t[${m}]`, C.blue], ["parametric", `x = ${r0[0]}${sg(m[0], 0)}t,  y = ${r0[1]}${sg(m[1], 0)}t`, C.violet], ["point", `(${fmt(P[0])}, ${fmt(P[1])})`, C.amber]]} />}
      controls={<Slider label="t" value={t} min={-3} max={4} onChange={setT} color={C.amber} />}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5} onDrag={onDrag}>
        {(p) => <>
          {m[0] !== 0 ? p.tangent(r0[0], r0[1], m[1] / m[0], C.violet, 1.5) : p.vline(r0[0], C.violet, "")}
          {p.arrow(0, 0, r0[0], r0[1], C.dim, 2)}
          {p.arrow(r0[0], r0[1], P[0], P[1], C.amber, 2)}
          {p.arrow(r0[0], r0[1], tip[0], tip[1], C.pink, 4)}
          {p.dot(r0[0], r0[1], C.blue, { handle: true })}{p.dot(tip[0], tip[1], C.pink, { handle: true, r: 3 })}
          {p.dot(P[0], P[1], C.amber, { r: 7 })}
          {p.text(r0[0], r0[1], "r₀", C.blue, { dx: -22, dy: 16 })}{p.text(tip[0], tip[1], "m", C.pink, { dx: 8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 8.2 Cartesian (scalar) equation Ax + By + C = 0 */
export function CartesianLineSim() {
  const [A, setA] = useState(2), [B, setB] = useState(3), [Cc, setCc] = useState(-6);
  const nn = A * A + B * B || 1;
  const p0: P2 = [(-A * Cc) / nn, (-B * Cc) / nn];
  return (
    <Sim
      hint="n = [A, B] is the normal: it's perpendicular to the line. Direction vector: [B, −A]."
      readout={<Readout items={[["equation", `${fmt(A, 0)}x${sg(B, 0)}y${sg(Cc, 0)} = 0`, C.blue], ["normal n", `[${A}, ${B}]`, C.pink], ["direction m", `[${B}, ${-A}]`, C.green], ["", B === 0 ? "vertical line" : A === 0 ? "horizontal line" : `slope ${fmt(-A / B)}`, C.amber]]} />}
      controls={<>
        <Slider label="A" value={A} min={-5} max={5} step={1} onChange={setA} color={C.pink} d={0} />
        <Slider label="B" value={B} min={-5} max={5} step={1} onChange={setB} color={C.pink} d={0} />
        <Slider label="C" value={Cc} min={-10} max={10} step={1} onChange={setCc} color={C.blue} d={0} />
      </>}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5}>
        {(p) => <>
          {A === 0 && B === 0 ? null : B !== 0 ? p.curve((x) => (-A * x - Cc) / B, C.blue) : p.vline(-Cc / A, C.blue, "")}
          {p.arrow(p0[0], p0[1], p0[0] + A * 0.6, p0[1] + B * 0.6, C.pink, 4)}
          {p.arrow(p0[0], p0[1], p0[0] + B * 0.6, p0[1] - A * 0.6, C.green, 3)}
          {p.dot(p0[0], p0[1], C.amber)}
        </>}
      </Plot>
    </Sim>
  );
}

/* 8.3 Lines in R³ */
export function Line3DSim() {
  const r0: V3 = [1, -2, 1];
  const [m, setM] = useState<V3>([1, 2, 1]);
  const [t, setT] = useState(1);
  const P = add(r0, sc(t, m));
  const set = (i: number) => (v: number) => setM((o) => { const c = [...o] as V3; c[i] = v; return c; });
  const sym = m.map((v, i) => (v === 0 ? null : `(${"xyz"[i]}${sg(-r0[i], 0)})/${v}`)).filter(Boolean).join(" = ");
  return (
    <Sim
      readout={<Readout items={[["vector", `r = [1, −2, 1] + t[${m.join(", ")}]`, C.blue], ["symmetric", sym || "—", C.violet], ["point", `(${P.map((v) => fmt(v, 1)).join(", ")})`, C.amber]]} />}
      controls={<>
        {[0, 1, 2].map((i) => <Slider key={i} label={`m${"xyz"[i]}`} value={m[i]} min={-3} max={3} step={1} onChange={set(i)} color={C.pink} d={0} />)}
        <Slider label="t" value={t} min={-3} max={3} onChange={setT} color={C.amber} />
      </>}
    >
      <Stage3D>
        {(s) => <>
          {s.line(add(r0, sc(-6, m)), add(r0, sc(6, m)), C.violet, 2)}
          {s.arrow([0, 0, 0], r0, C.dim, 2)}
          {s.arrow(r0, add(r0, m), C.pink, 4)}
          {s.dot(r0, C.blue)}{s.dot(P, C.amber, 7)}
          {s.text(r0, "r₀", C.blue)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 6.8 Linear combinations & spanning sets */
export function SpanSim() {
  const [u, setU] = useState<P2>([2, 0.5]);
  const [v, setV] = useState<P2>([0.5, 1.5]);
  const [a, setA] = useState(1.5), [b, setB] = useState(1);
  const onDrag = useHandles({ u, v }, (k, p) => (k === "u" ? setU(p) : setV(p)));
  const det = u[0] * v[1] - u[1] * v[0];
  const w: P2 = [a * u[0] + b * v[0], a * u[1] + b * v[1]];
  return (
    <Sim
      hint="Mix au + bv. Non-collinear u, v reach every point in R² (they span it). Make them collinear and you're stuck on a line."
      readout={<Readout items={[["au + bv", `[${fmt(w[0])}, ${fmt(w[1])}]`, C.green], ["span", Math.abs(det) < 1e-9 ? "a line only" : "all of R²", Math.abs(det) < 1e-9 ? C.red : C.green]]} />}
      controls={<>
        <Slider label="a" value={a} min={-3} max={3} onChange={setA} color={C.blue} />
        <Slider label="b" value={b} min={-3} max={3} onChange={setB} color={C.pink} />
      </>}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5} onDrag={onDrag} grid={false}>
        {(p) => <>
          {Math.abs(det) > 1e-9 && Array.from({ length: 21 }, (_, i) => i - 10).map((k) => <g key={k}>
            {p.seg(k * u[0] - 20 * v[0], k * u[1] - 20 * v[1], k * u[0] + 20 * v[0], k * u[1] + 20 * v[1], "rgba(167,139,250,0.18)", 1)}
            {p.seg(k * v[0] - 20 * u[0], k * v[1] - 20 * u[1], k * v[0] + 20 * u[0], k * v[1] + 20 * u[1], "rgba(167,139,250,0.18)", 1)}
          </g>)}
          {p.arrow(0, 0, a * u[0], a * u[1], C.blue, 2)}
          {p.arrow(a * u[0], a * u[1], w[0], w[1], C.pink, 2)}
          {p.arrow(0, 0, w[0], w[1], C.green, 4)}
          {p.arrow(0, 0, u[0], u[1], C.blue, 4)}{p.arrow(0, 0, v[0], v[1], C.pink, 4)}
          {p.dot(u[0], u[1], C.blue, { handle: true, r: 3 })}{p.dot(v[0], v[1], C.pink, { handle: true, r: 3 })}
          {p.text(u[0], u[1], "u", C.blue, { dx: 8 })}{p.text(v[0], v[1], "v", C.pink, { dx: 8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 8.4 / 8.5 Planes */
export function PlaneSim() {
  const [n, setN] = useState<V3>([1, 1, 2]);
  const [d, setD] = useState(2);
  const set = (i: number) => (v: number) => setN((o) => { const c = [...o] as V3; c[i] = v; return c; });
  const ok = dot(n, n) > 0;
  const p0 = ok ? sc(d / dot(n, n), n) : ([0, 0, 0] as V3);
  return (
    <Sim
      hint="Ax + By + Cz = D. The normal [A, B, C] sticks straight out of the plane."
      readout={<Readout items={[["Cartesian", `${n[0]}x${sg(n[1], 0)}y${sg(n[2], 0)}z = ${d}`, C.blue], ["normal", `[${n.join(", ")}]`, C.pink]]} />}
      controls={<>
        {[0, 1, 2].map((i) => <Slider key={i} label={"ABC"[i]} value={n[i]} min={-3} max={3} step={1} onChange={set(i)} color={C.pink} d={0} />)}
        <Slider label="D" value={d} min={-6} max={6} step={1} onChange={setD} color={C.blue} d={0} />
      </>}
    >
      <Stage3D>
        {(s) => ok && <>
          {drawPlane(s, n, d, C.blue)}
          {s.arrow(p0, add(p0, norm(n)), C.pink, 4)}
          {s.dot(p0, C.amber)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 9.1 Line ∩ plane (3 cases), line ∩ line (4 cases) */
type LPCase = { label: string; plane: boolean; r0: V3; m: V3; r1?: V3; m1?: V3; res: string; ok: boolean; pt?: V3 };
const LP: Record<string, LPCase> = {
  point: { label: "Line ∩ plane: point", plane: true, r0: [0, 0, 3], m: [1, 0, -1], res: "one point (4, 0, −1)", ok: true, pt: [4, 0, -1] },
  parallel: { label: "Line ∥ plane", plane: true, r0: [0, 0, 3], m: [1, 1, -1], res: "no intersection (0t = −4)", ok: false },
  inplane: { label: "Line in plane", plane: true, r0: [0, 0, 1], m: [1, 1, -1], res: "infinitely many (0t = 0)", ok: true },
  meet: { label: "Lines meet", plane: false, r0: [0, 0, 0], m: [1, 1, 0], r1: [2, 0, -2], m1: [0, 1, 1], res: "one point (2, 2, 0)", ok: true, pt: [2, 2, 0] },
  par: { label: "Lines parallel", plane: false, r0: [0, 0, 0], m: [1, 1, 0], r1: [0, 2, 1], m1: [1, 1, 0], res: "parallel & distinct: no intersection", ok: false },
  same: { label: "Lines coincident", plane: false, r0: [0, 0, 0], m: [1, 1, 0], r1: [2, 2, 0], m1: [2, 2, 0], res: "coincident: infinitely many", ok: true },
  skew: { label: "Lines skew", plane: false, r0: [0, 0, 0], m: [1, 0, 0], r1: [0, 2, 1], m1: [0, 1, 1], res: "skew: not parallel, never meet", ok: false },
};
export function LinePlaneSim() {
  const [k, setK] = useState("point");
  const c = LP[k];
  return (
    <Sim
      hint={c.plane ? "Plane: x + y + 2z = 2. Substitute the line's x, y, z into the plane and solve for t." : "Set the two lines equal and solve for t and s. Check parallel directions first."}
      readout={<Readout items={[["result", c.res, c.ok ? C.green : C.red]]} />}
      controls={<Pills options={Object.keys(LP).map((v) => ({ v, l: LP[v].label }))} value={k} onChange={setK} />}
    >
      <Stage3D>
        {(s) => <>
          {c.plane && drawPlane(s, [1, 1, 2], 2, C.blue, 3.5)}
          {c.r1 && c.m1 && s.line(add(c.r1, sc(-5, norm(c.m1))), add(c.r1, sc(5, norm(c.m1))), C.pink, k === "same" ? 6 : 2.5, undefined, k === "same" ? 0.5 : 1)}
          {s.line(add(c.r0, sc(-5, norm(c.m))), add(c.r0, sc(5, norm(c.m))), C.amber, 2.5)}
          {c.pt && s.dot(c.pt, C.green, 7)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 9.3 Two planes */
const TP = {
  line: { n2: [1, -1, 1] as V3, d2: 1, res: "intersect in a line", c: C.green },
  parallel: { n2: [1, 1, 2] as V3, d2: 6, res: "parallel & distinct: no solution", c: C.red },
  same: { n2: [2, 2, 4] as V3, d2: 4, res: "coincident: infinitely many (a whole plane)", c: C.amber },
};
export function TwoPlanesSim() {
  const [k, setK] = useState<keyof typeof TP>("line");
  const n1: V3 = [1, 1, 2], d1 = 2;
  const { n2, d2, res, c } = TP[k];
  const dir = cross(n1, n2);
  // point on both planes: least-norm solution
  const pt = (() => {
    if (dot(dir, dir) < 1e-9) return null;
    const a = dot(n1, n1), b = dot(n1, n2), cc = dot(n2, n2), det = a * cc - b * b;
    const l1 = (d1 * cc - d2 * b) / det, l2 = (d2 * a - d1 * b) / det;
    return add(sc(l1, n1), sc(l2, n2));
  })();
  return (
    <Sim
      hint="Check normals first: parallel normals → parallel or coincident planes. Otherwise they cross in a line with direction n₁ × n₂."
      readout={<Readout items={[["π₁", "x + y + 2z = 2", C.blue], ["π₂", `${n2[0]}x${sg(n2[1], 0)}y${sg(n2[2], 0)}z = ${d2}`, C.pink], ["result", res, c]]} />}
      controls={<Pills options={[{ v: "line", l: "Line" }, { v: "parallel", l: "Parallel" }, { v: "same", l: "Coincident" }] as const} value={k} onChange={setK} />}
    >
      <Stage3D>
        {(s) => <>
          {drawPlane(s, n1, d1, C.blue)}
          {drawPlane(s, n2, d2, C.pink)}
          {pt && s.line(add(pt, sc(-4, norm(dir))), add(pt, sc(4, norm(dir))), C.green, 4)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 9.4 Three planes: 4 consistent + 4 inconsistent cases */
const TH: Record<string, { l: string; planes: [V3, number][]; res: string; ok: boolean; pt?: V3; line?: [V3, V3] }> = {
  point: { l: "One point", planes: [[[1, 1, 1], 3], [[1, -1, 0], 0], [[0, 1, -1], 0]], res: "one solution (1, 1, 1)", ok: true, pt: [1, 1, 1] },
  line: { l: "Line (3 distinct)", planes: [[[1, 0, 0.3], 0], [[0, 1, 0.3], 0], [[1, 1, 0.6], 0]], res: "infinitely many — a line", ok: true, line: [[-0.3, -0.3, 1], [0, 0, 0]] },
  line2: { l: "Line (2 coincident)", planes: [[[0, 0.3, 1], 0], [[0, 0.6, 2], 0], [[1, 0, 0], 0]], res: "infinitely many — a line", ok: true, line: [[0, 1, -0.3], [0, 0, 0]] },
  same: { l: "Plane (all coincident)", planes: [[[0.3, 0.2, 1], 0], [[0.6, 0.4, 2], 0], [[0.9, 0.6, 3], 0]], res: "infinitely many — a plane", ok: true },
  prism: { l: "Triangular prism", planes: [0, 1, 2].map((k) => [[Math.cos((2 * Math.PI * k) / 3), Math.sin((2 * Math.PI * k) / 3), 0] as V3, 1] as [V3, number]), res: "no solution — each pair meets, all three never", ok: false },
  par3: { l: "3 parallel", planes: [[[0.3, 0, 1], -1.5], [[0.3, 0, 1], 0], [[0.3, 0, 1], 1.5]], res: "no solution", ok: false },
  par2: { l: "2 parallel + 1 crossing", planes: [[[0, 0.3, 1], -1.2], [[0, 0.3, 1], 1.2], [[1, 0, 0], 0]], res: "no solution", ok: false },
  par2c: { l: "2 coincident + 1 parallel", planes: [[[0, 0.3, 1], -1.2], [[0, 0.3, 1], -1.2], [[0, 0.3, 1], 1.2]], res: "no solution", ok: false },
};
export function ThreePlanesSim() {
  const [k, setK] = useState("point");
  const T = TH[k];
  const cols = [C.blue, C.pink, C.amber];
  return (
    <Sim
      hint="Always check for parallel or coincident planes (normals) first. Then eliminate and back-substitute."
      readout={<Readout items={[["system", T.ok ? "consistent" : "inconsistent", T.ok ? C.green : C.red], ["result", T.res, T.ok ? C.green : C.red]]} />}
      controls={<Pills options={Object.keys(TH).map((v) => ({ v, l: TH[v].l }))} value={k} onChange={setK} />}
    >
      <Stage3D>
        {(s) => <>
          {T.planes.map(([n, d], i) => <g key={i}>{drawPlane(s, n, d, cols[i], 3)}</g>)}
          {T.pt && s.dot(T.pt, C.green, 8)}
          {T.line && s.line(add(T.line[1], sc(-4, T.line[0])), add(T.line[1], sc(4, T.line[0])), C.green, 4)}
        </>}
      </Stage3D>
    </Sim>
  );
}
