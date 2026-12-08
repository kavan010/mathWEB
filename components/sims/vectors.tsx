"use client";

import { useRef, useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, Stage3D, V3, useLoop, PlayButton } from "./kit";

type P2 = [number, number];
const mag = (v: P2) => Math.hypot(v[0], v[1]);
const deg = (r: number) => (r * 180) / Math.PI;

/** handles: pick nearest draggable point on pointer-down */
function useHandles(pts: Record<string, P2>, set: (k: string, v: P2) => void) {
  const active = useRef<string | null>(null);
  return (x: number, y: number, phase: "down" | "move" | "up") => {
    if (phase === "down") {
      let best: string | null = null, bd = 1.2;
      for (const [k, v] of Object.entries(pts)) { const d = Math.hypot(v[0] - x, v[1] - y); if (d < bd) { bd = d; best = k; } }
      active.current = best;
    }
    if (phase === "up") { active.current = null; return; }
    if (active.current) set(active.current, [Math.round(x * 4) / 4, Math.round(y * 4) / 4]);
  };
}

/* 6.1 Geometric vectors: magnitude, direction, equivalence */
export function VectorIntroSim() {
  const [v, setV] = useState<P2>([3, 2]);
  const onDrag = useHandles({ v }, (_, p) => setV(p));
  const ang = deg(Math.atan2(v[1], v[0]));
  const bearing = (90 - ang + 360) % 360;
  return (
    <Sim
      hint="Drag the tip. All the faded copies are equivalent: same magnitude, same direction."
      readout={<Readout items={[["|v|", fmt(mag(v)), C.blue], ["true bearing", fmt(bearing, 0) + "°", C.amber], ["−v", "same size, opposite way", C.pink]]} />}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5} onDrag={onDrag}>
        {(p) => <>
          {[[-6, -3], [-5, 1], [2, -4], [4, 1]].map(([a, b], i) => <g key={i} opacity={0.35}>{p.arrow(a, b, a + v[0], b + v[1], C.blue, 2)}</g>)}
          {p.arrow(0, 0, -v[0], -v[1], C.pink, 2.5)}
          {p.arrow(0, 0, v[0], v[1], C.blue, 4)}
          {p.dot(v[0], v[1], C.blue, { handle: true, r: 4 })}
          {p.text(v[0], v[1], "v", C.blue, { dx: 10 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 6.2 / 6.4 Addition & subtraction */
export function VectorAddSim() {
  const [a, setA] = useState<P2>([4, 1]);
  const [b, setB] = useState<P2>([1, 3]);
  const [op, setOp] = useState<"add" | "sub">("add");
  const onDrag = useHandles({ a, b }, (k, p) => (k === "a" ? setA(p) : setB(p)));
  const r: P2 = op === "add" ? [a[0] + b[0], a[1] + b[1]] : [a[0] - b[0], a[1] - b[1]];
  return (
    <Sim
      hint={op === "add" ? "Tip-to-tail: a + b is the diagonal of the parallelogram (b + a gives the same thing)." : "a − b = a + (−b): the vector from b's tip to a's tip."}
      readout={<Readout items={[["a", `[${a.join(", ")}]`, C.blue], ["b", `[${b.join(", ")}]`, C.pink], [op === "add" ? "a + b" : "a − b", `[${r.join(", ")}]`, C.green], ["|result|", fmt(mag(r)), C.green]]} />}
      controls={<Pills options={[{ v: "add", l: "a + b" }, { v: "sub", l: "a − b" }] as const} value={op} onChange={setOp} />}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={6} onDrag={onDrag}>
        {(p) => op === "add" ? <>
          {p.poly([[0, 0], a, r, b], C.green, 0.08)}
          <g opacity={0.45}>{p.arrow(a[0], a[1], r[0], r[1], C.pink, 2)}{p.arrow(b[0], b[1], r[0], r[1], C.blue, 2)}</g>
          {p.arrow(0, 0, r[0], r[1], C.green, 4)}
          {p.arrow(0, 0, a[0], a[1], C.blue, 3)}{p.arrow(0, 0, b[0], b[1], C.pink, 3)}
          {p.dot(a[0], a[1], C.blue, { handle: true, r: 4 })}{p.dot(b[0], b[1], C.pink, { handle: true, r: 4 })}
        </> : <>
          {p.arrow(b[0], b[1], a[0], a[1], C.green, 3)}
          {p.arrow(0, 0, r[0], r[1], C.green, 4)}
          {p.arrow(0, 0, -b[0], -b[1], C.pink, 1.5)}
          {p.arrow(0, 0, a[0], a[1], C.blue, 3)}{p.arrow(0, 0, b[0], b[1], C.pink, 3)}
          {p.dot(a[0], a[1], C.blue, { handle: true, r: 4 })}{p.dot(b[0], b[1], C.pink, { handle: true, r: 4 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 6.3 Scalar multiplication & unit vectors */
export function ScalarSim() {
  const v: P2 = [2, 1.5];
  const [k, setK] = useState(1.5);
  const u: P2 = [v[0] / mag(v), v[1] / mag(v)];
  return (
    <Sim
      hint="kv stretches v by |k|. Negative k flips it. Dividing by |v| gives the unit vector."
      readout={<Readout items={[["kv", `[${fmt(k * v[0])}, ${fmt(k * v[1])}]`, C.green], ["|kv|", fmt(Math.abs(k) * mag(v)), C.green], ["unit v̂", `[${fmt(u[0], 2)}, ${fmt(u[1], 2)}]`, C.amber]]} />}
      controls={<Slider label="k" value={k} min={-3} max={3} step={0.1} onChange={setK} color={C.green} d={1} />}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5}>
        {(p) => <>
          <circle cx={p.sx(0)} cy={p.sy(0)} r={p.sx(1) - p.sx(0)} fill="none" stroke={C.amber} strokeDasharray="3 4" />
          {p.arrow(0, 0, k * v[0], k * v[1], C.green, 6)}
          {p.arrow(0, 0, v[0], v[1], C.blue, 3)}
          {p.arrow(0, 0, u[0], u[1], C.amber, 3)}
          {p.text(v[0], v[1], "v", C.blue, { dx: 8, dy: -6 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 6.6 Algebraic vectors: components */
export function ComponentsSim() {
  const [a, setA] = useState<P2>([1, 1]);
  const [b, setB] = useState<P2>([5, 4]);
  const onDrag = useHandles({ a, b }, (k, p) => (k === "a" ? setA(p) : setB(p)));
  const v: P2 = [b[0] - a[0], b[1] - a[1]];
  return (
    <Sim
      hint="Drag points A and B. AB = B − A. Components are the run and rise."
      readout={<Readout items={[["AB", `[${v[0]}, ${v[1]}]`, C.green], ["i,j form", `${v[0]}i ${v[1] < 0 ? "−" : "+"} ${Math.abs(v[1])}j`, C.violet], ["|AB|", `√${v[0] ** 2 + v[1] ** 2} ≈ ${fmt(mag(v))}`, C.amber]]} />}
    >
      <Plot x0={-6} x1={8} y0={-4} y1={6} onDrag={onDrag}>
        {(p) => <>
          {p.arrow(a[0], a[1], b[0], a[1], C.blue, 2.5)}
          {p.arrow(b[0], a[1], b[0], b[1], C.pink, 2.5)}
          {p.text((a[0] + b[0]) / 2, a[1], `${v[0]}`, C.blue, { dy: 18, anchor: "middle" })}
          {p.text(b[0], (a[1] + b[1]) / 2, `${v[1]}`, C.pink, { dx: 8 })}
          {p.arrow(a[0], a[1], b[0], b[1], C.green, 4)}
          {p.dot(a[0], a[1], C.amber, { handle: true })}{p.dot(b[0], b[1], C.amber, { handle: true })}
          {p.text(a[0], a[1], "A", C.amber, { dx: -16, dy: -8 })}{p.text(b[0], b[1], "B", C.amber, { dx: 8, dy: -8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 6.5 / 6.7 Vectors in R³ */
export function Vector3DSim() {
  const [x, setX] = useState(3), [y, setY] = useState(2), [z, setZ] = useState(2.5);
  const v: V3 = [x, y, z];
  return (
    <Sim
      readout={<Readout items={[["v", `[${fmt(x, 1)}, ${fmt(y, 1)}, ${fmt(z, 1)}]`, C.green], ["|v|", fmt(Math.hypot(x, y, z)), C.amber]]} />}
      controls={<>
        <Slider label="x" value={x} min={-4} max={4} step={0.5} onChange={setX} color={C.blue} d={1} />
        <Slider label="y" value={y} min={-4} max={4} step={0.5} onChange={setY} color={C.pink} d={1} />
        <Slider label="z" value={z} min={-4} max={4} step={0.5} onChange={setZ} color={C.violet} d={1} />
      </>}
    >
      <Stage3D>
        {(s) => <>
          {s.line([0, 0, 0], [x, 0, 0], C.blue, 3)}
          {s.line([x, 0, 0], [x, y, 0], C.pink, 3)}
          {s.line([x, y, 0], [x, y, z], C.violet, 3)}
          {s.line([0, 0, 0], [x, y, 0], C.dim, 1.5, "4 4")}
          {s.poly([[0, 0, 0], [x, 0, 0], [x, y, 0], [0, y, 0]], C.blue, 0.08, false)}
          {s.arrow([0, 0, 0], v, C.green, 4)}
          {s.dot(v, C.green)}
          {s.text(v, `(${x}, ${y}, ${z})`, C.green)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 7.1 Forces & equilibrium */
export function ForcesSim() {
  const [f1, setF1] = useState<P2>([4, 2]);
  const [f2, setF2] = useState<P2>([-2, 3]);
  const onDrag = useHandles({ f1, f2 }, (k, p) => (k === "f1" ? setF1(p) : setF2(p)));
  const R: P2 = [f1[0] + f2[0], f1[1] + f2[1]];
  return (
    <Sim
      hint="The equilibrant is equal and opposite to the resultant — it balances the system."
      readout={<Readout items={[["|F₁|", fmt(mag(f1)) + " N", C.blue], ["|F₂|", fmt(mag(f2)) + " N", C.pink], ["resultant", fmt(mag(R)) + " N", C.green], ["angle F₁,F₂", fmt(deg(Math.acos((f1[0] * f2[0] + f1[1] * f2[1]) / (mag(f1) * mag(f2) || 1))), 1) + "°", C.amber]]} />}
    >
      <Plot x0={-8} x1={8} y0={-5.5} y1={6} onDrag={onDrag}>
        {(p) => <>
          <g opacity={0.4}>{p.arrow(f1[0], f1[1], R[0], R[1], C.pink, 1.5)}{p.arrow(f2[0], f2[1], R[0], R[1], C.blue, 1.5)}</g>
          {p.arrow(0, 0, R[0], R[1], C.green, 3)}
          {p.arrow(0, 0, -R[0], -R[1], C.red, 4)}
          {p.arrow(0, 0, f1[0], f1[1], C.blue, 4)}{p.arrow(0, 0, f2[0], f2[1], C.pink, 4)}
          <circle cx={p.sx(0)} cy={p.sy(0)} r={9} fill={C.white} />
          {p.text(-R[0], -R[1], "equilibrant", C.red, { dx: 6, dy: 14 })}
          {p.text(R[0], R[1], "resultant", C.green, { dx: 6 })}
          {p.dot(f1[0], f1[1], C.blue, { handle: true, r: 3 })}{p.dot(f2[0], f2[1], C.pink, { handle: true, r: 3 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 7.2 Velocity: boat crossing a river */
export function RiverSim() {
  const [heading, setHeading] = useState(90);
  const [boat, setBoat] = useState(4);
  const [cur, setCur] = useState(2);
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);
  const W = 8;
  const vb: P2 = [boat * Math.cos((heading * Math.PI) / 180), boat * Math.sin((heading * Math.PI) / 180)];
  const vg: P2 = [vb[0] + cur, vb[1]];
  const tCross = vg[1] > 0 ? W / vg[1] : Infinity;
  useLoop(play, (dt) => { const n = t + dt; if (n >= tCross || n > 8) { setPlay(false); setT(Math.min(tCross, 8)); } else setT(n); });
  const pos: P2 = [-6 + vg[0] * t, -4 + vg[1] * t];
  return (
    <Sim
      hint="Ground velocity = boat velocity (relative to water) + water velocity."
      readout={<Readout items={[["ground speed", fmt(mag(vg)) + " m/s", C.green], ["cross time", isFinite(tCross) ? fmt(tCross) + " s" : "never", C.amber], ["drift", isFinite(tCross) ? fmt(vg[0] * tCross) + " m" : "—", C.pink]]} />}
      controls={<>
        <Slider label="heading (° from shore)" value={heading} min={20} max={160} step={1} onChange={(v) => { setHeading(v); setT(0); }} d={0} />
        <Slider label="boat speed" value={boat} min={1} max={6} onChange={(v) => { setBoat(v); setT(0); }} color={C.blue} />
        <Slider label="current" value={cur} min={0} max={4} onChange={(v) => { setCur(v); setT(0); }} color={C.cyan} />
        <PlayButton playing={play} onClick={() => { if (t >= tCross - 0.01) setT(0); setPlay(!play); }} />
      </>}
    >
      <Plot x0={-8} x1={14} y0={-5.5} y1={5.5} grid={false} axes={false}>
        {(p) => <>
          {p.poly([[-8, -4], [14, -4], [14, 4], [-8, 4]], C.cyan, 0.12)}
          {[-2, 0, 2].map((yy) => <g key={yy} opacity={0.5}>{p.arrow(-7 + ((t * cur * 2) % 3), yy, -5.5 + ((t * cur * 2) % 3), yy, C.cyan, 1.5)}{p.arrow(3 + ((t * cur * 2) % 3), yy, 4.5 + ((t * cur * 2) % 3), yy, C.cyan, 1.5)}</g>)}
          {p.seg(-8, 4, 14, 4, C.green, 3)}{p.seg(-8, -4, 14, -4, C.green, 3)}
          {p.seg(-6, -4, -6 + vg[0] * Math.min(tCross, 8), -4 + vg[1] * Math.min(tCross, 8), C.amber, 1.5, "5 5")}
          {p.arrow(pos[0], pos[1], pos[0] + vb[0] * 0.6, pos[1] + vb[1] * 0.6, C.blue, 3)}
          {p.arrow(pos[0] + vb[0] * 0.6, pos[1] + vb[1] * 0.6, pos[0] + vg[0] * 0.6, pos[1] + vg[1] * 0.6, C.cyan, 3)}
          {p.arrow(pos[0], pos[1], pos[0] + vg[0] * 0.6, pos[1] + vg[1] * 0.6, C.green, 3)}
          {p.dot(pos[0], pos[1], C.amber, { r: 8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 7.3 / 7.4 Dot product */
export function DotSim({ mode = "geo" }: { mode?: "geo" | "alg" }) {
  const [a, setA] = useState<P2>([4, 1]);
  const [b, setB] = useState<P2>([2, 3]);
  const onDrag = useHandles({ a, b }, (k, p) => (k === "a" ? setA(p) : setB(p)));
  const dot = a[0] * b[0] + a[1] * b[1];
  const th = Math.acos(Math.max(-1, Math.min(1, dot / (mag(a) * mag(b) || 1))));
  const col = Math.abs(dot) < 1e-9 ? C.amber : dot > 0 ? C.green : C.red;
  const a0 = Math.atan2(a[1], a[0]), b0 = Math.atan2(b[1], b[0]);
  return (
    <Sim
      hint={mode === "geo" ? "a·b = |a||b|cos θ. Positive: angle < 90°. Zero: perpendicular. Negative: angle > 90°." : "a·b = a₁b₁ + a₂b₂. Use it to find the angle: cos θ = a·b / (|a||b|)."}
      readout={<Readout items={mode === "geo"
        ? [["|a|", fmt(mag(a)), C.blue], ["|b|", fmt(mag(b)), C.pink], ["θ", fmt(deg(th), 1) + "°", C.amber], ["|a||b|cos θ", fmt(dot, 2), col], ["", Math.abs(dot) < 1e-9 ? "perpendicular" : dot > 0 ? "acute" : "obtuse", col]]
        : [["a", `[${a.join(", ")}]`, C.blue], ["b", `[${b.join(", ")}]`, C.pink], ["a₁b₁ + a₂b₂", `${a[0] * b[0]} + ${a[1] * b[1]} = ${fmt(dot, 2)}`.replace(/\+ -/g, "− "), col], ["θ = cos⁻¹(a·b / |a||b|)", fmt(deg(th), 1) + "°", C.amber]]} />}
    >
      <Plot x0={-8} x1={8} y0={-5} y1={5} onDrag={onDrag}>
        {(p) => {
          const R = 1.1;
          let d0 = a0, d1 = b0;
          let diff = d1 - d0; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
          const arc = Array.from({ length: 21 }, (_, i) => { const t = d0 + (diff * i) / 20; return `${p.sx(R * Math.cos(t))},${p.sy(R * Math.sin(t))}`; }).join(" ");
          d1 = d0 + diff;
          return <>
            <polyline points={arc} fill="none" stroke={col} strokeWidth={2.5} />
            {p.arrow(0, 0, a[0], a[1], C.blue, 4)}{p.arrow(0, 0, b[0], b[1], C.pink, 4)}
            {p.dot(a[0], a[1], C.blue, { handle: true, r: 3 })}{p.dot(b[0], b[1], C.pink, { handle: true, r: 3 })}
            {p.text(a[0], a[1], "a", C.blue, { dx: 8 })}{p.text(b[0], b[1], "b", C.pink, { dx: 8 })}
            {p.text(1.6 * Math.cos((d0 + d1) / 2), 1.6 * Math.sin((d0 + d1) / 2), "θ", col, { anchor: "middle", dy: 4 })}
          </>;
        }}
      </Plot>
    </Sim>
  );
}

/* 7.5 Projections */
export function ProjectionSim() {
  const [a, setA] = useState<P2>([2, 4]);
  const [b, setB] = useState<P2>([6, 1]);
  const onDrag = useHandles({ a, b }, (k, p) => (k === "a" ? setA(p) : setB(p)));
  const s = (a[0] * b[0] + a[1] * b[1]) / (mag(b) || 1);
  const pr: P2 = [(s * b[0]) / mag(b), (s * b[1]) / mag(b)];
  return (
    <Sim
      hint="The projection of a onto b is the shadow a casts on b. Scalar projection = its signed length."
      readout={<Readout items={[["scalar proj", fmt(s, 2), C.amber], ["vector proj", `[${fmt(pr[0])}, ${fmt(pr[1])}]`, C.green], ["direction cosines of a", `cos α = ${fmt(a[0] / mag(a), 2)}, cos β = ${fmt(a[1] / mag(a), 2)}`, C.dim]]} />}
    >
      <Plot x0={-8} x1={8} y0={-4} y1={6} onDrag={onDrag}>
        {(p) => <>
          {p.tangent(0, 0, b[0] ? b[1] / b[0] : 1e6, C.dim, 1, "3 5")}
          {p.poly([[0, 0], a, pr], C.amber, 0.08)}
          {p.seg(a[0], a[1], pr[0], pr[1], C.amber, 1.5, "5 4")}
          {p.arrow(0, 0, b[0], b[1], C.pink, 3)}
          {p.arrow(0, 0, pr[0], pr[1], C.green, 6)}
          {p.arrow(0, 0, a[0], a[1], C.blue, 3)}
          {p.dot(a[0], a[1], C.blue, { handle: true, r: 3 })}{p.dot(b[0], b[1], C.pink, { handle: true, r: 3 })}
          {p.text(a[0], a[1], "a", C.blue, { dx: 8 })}{p.text(b[0], b[1], "b", C.pink, { dx: 8 })}
        </>}
      </Plot>
    </Sim>
  );
}

/* 7.6 Cross product */
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function CrossSim() {
  const [th, setTh] = useState(70);
  const [lb, setLb] = useState(2.5);
  const a: V3 = [3, 0, 0];
  const b: V3 = [lb * Math.cos((th * Math.PI) / 180), lb * Math.sin((th * Math.PI) / 180), 0];
  const c = cross(a, b);
  const A = Math.hypot(...c);
  return (
    <Sim
      hint="a × b is perpendicular to both. Its length = the parallelogram's area = |a||b|sin θ. Parallel vectors → zero."
      readout={<Readout items={[["a × b", `[${c.map((v) => fmt(v, 1)).join(", ")}]`, C.green], ["area", fmt(A), C.amber]]} />}
      controls={<>
        <Slider label="angle θ (°)" value={th} min={0} max={180} step={1} onChange={setTh} d={0} color={C.amber} />
        <Slider label="|b|" value={lb} min={0.5} max={4} onChange={setLb} color={C.pink} />
      </>}
    >
      <Stage3D scale={38} axes={4}>
        {(s) => <>
          {s.poly([[0, 0, 0], a, [a[0] + b[0], a[1] + b[1], 0], b], C.amber, 0.25)}
          {s.arrow([0, 0, 0], a, C.blue, 4)}{s.arrow([0, 0, 0], b, C.pink, 4)}
          {s.arrow([0, 0, 0], [c[0] / 2, c[1] / 2, c[2] / 2], C.green, 4)}
          {s.text(a, "a", C.blue)}{s.text(b, "b", C.pink)}{s.text([c[0] / 2, c[1] / 2, c[2] / 2], "a×b (½ scale)", C.green)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 7.7 Work & torque */
export function WorkSim() {
  const [mode, setMode] = useState<"work" | "torque">("work");
  const [F, setF] = useState(40);
  const [ang, setAng] = useState(30);
  const [d, setD] = useState(5);
  const r = (ang * Math.PI) / 180;
  const val = mode === "work" ? F * d * Math.cos(r) : F * (d / 10) * Math.sin(r);
  return (
    <Sim
      hint={mode === "work" ? "W = F·d = |F||d|cos θ. Only the part of F along the motion does work." : "τ = |r × F| = |r||F|sin θ. Push perpendicular for max twist."}
      readout={<Readout items={[[mode === "work" ? "Work" : "Torque", fmt(val, 1) + (mode === "work" ? " J" : " N·m"), C.green], [mode === "work" ? "useful part of F" : "perp. part of F", fmt(F * (mode === "work" ? Math.cos(r) : Math.sin(r)), 1) + " N", C.amber]]} />}
      controls={<>
        <Pills options={[{ v: "work", l: "Work" }, { v: "torque", l: "Torque" }] as const} value={mode} onChange={setMode} />
        <Slider label="|F| (N)" value={F} min={5} max={80} step={1} onChange={setF} d={0} color={C.pink} />
        <Slider label="angle θ (°)" value={ang} min={0} max={180} step={1} onChange={setAng} d={0} color={C.amber} />
        <Slider label={mode === "work" ? "distance (m)" : "wrench length (dm)"} value={d} min={1} max={10} step={0.5} onChange={setD} d={1} color={C.blue} />
      </>}
    >
      <Plot x0={-1} x1={13} y0={-2} y1={6} grid={false} axes={false}>
        {(p) => mode === "work" ? <>
          {p.seg(-1, 0, 13, 0, C.dim, 2)}
          {p.poly([[0, 0], [2, 0], [2, 1.4], [0, 1.4]], C.violet, 0.2, true)}
          {p.poly([[d, 0], [d + 2, 0], [d + 2, 1.4], [d, 1.4]], C.violet, 0.5, true)}
          {p.arrow(1, -0.8, d + 1, -0.8, C.blue, 3)}
          {p.text((d + 2) / 2, -0.8, `d = ${d} m`, C.blue, { dy: 18, anchor: "middle" })}
          {p.arrow(d + 1, 0.7, d + 1 + (F / 20) * Math.cos(r), 0.7 + (F / 20) * Math.sin(r), C.pink, 4)}
          {p.arrow(d + 1, 0.7, d + 1 + (F / 20) * Math.cos(r), 0.7, C.amber, 2)}
        </> : <>
          {p.dot(2, 2, C.white, { r: 8 })}
          {p.seg(2, 2, 2 + d, 2, C.dim, 10)}
          {p.arrow(2 + d, 2, 2 + d + (F / 20) * Math.cos(r), 2 + (F / 20) * Math.sin(r), C.pink, 4)}
          {p.arrow(2 + d, 2, 2 + d, 2 + (F / 20) * Math.sin(r), C.amber, 2)}
          {p.text(2 + d / 2, 2, "r", C.text, { dy: 24, anchor: "middle" })}
        </>}
      </Plot>
    </Sim>
  );
}
