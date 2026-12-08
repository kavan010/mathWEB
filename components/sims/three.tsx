"use client";

import { useState } from "react";
import { C, Plot, Sim, Slider, Pills, Readout, fmt, clamp, integrate, useLoop, PlayButton, Stage3D, V3, Face, surfaceFaces, cross3 } from "./kit";

const ring = (n: number, f: (t: number) => V3, a = 0, b = 2 * Math.PI) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* 3.3 Open box (3D) */
export function Box3DSim() {
  const S = 10;
  const [x, setX] = useState(1);
  const V = (t: number) => t * (S - 2 * t) ** 2;
  const w = (S - 2 * x) / 2.6, h = x / 2.6, o = w / 2;
  const fl = S / 2 / 2.6;
  const faces: Face[] = [
    { pts: [[-o, -o, 0], [o, -o, 0], [o, o, 0], [-o, o, 0]], color: C.blue, stroke: C.bg },
    { pts: [[-o, -o, 0], [o, -o, 0], [o, -o, h], [-o, -o, h]], color: C.blue, stroke: C.bg, op: 0.92 },
    { pts: [[-o, o, 0], [o, o, 0], [o, o, h], [-o, o, h]], color: C.blue, stroke: C.bg, op: 0.92 },
    { pts: [[-o, -o, 0], [-o, o, 0], [-o, o, h], [-o, -o, h]], color: C.blue, stroke: C.bg, op: 0.92 },
    { pts: [[o, -o, 0], [o, o, 0], [o, o, h], [o, -o, h]], color: C.blue, stroke: C.bg, op: 0.92 },
  ];
  return (
    <Sim
      hint="Cut x × x squares from the corners of a 10 × 10 sheet and fold up. V(x) = x(10 − 2x)²."
      readout={<Readout items={[["x", fmt(x), C.amber], ["V", fmt(V(x)) + " cm³", C.green], ["box", `${fmt(S - 2 * x, 1)} × ${fmt(S - 2 * x, 1)} × ${fmt(x, 1)}`, C.text], ["best", `x = 5/3 → ${fmt(V(S / 6))}`, C.dim]]} />}
      controls={<Slider label="cut size x" value={x} min={0.1} max={4.9} onChange={setX} color={C.amber} />}
    >
      <div className="split even">
        <Stage3D W={340} H={300} scale={34} axes={false} floor={false} initPitch={0.55}>
          {(s) => <>
            {s.poly([[-fl, -fl, 0], [fl, -fl, 0], [fl, fl, 0], [-fl, fl, 0]], C.dim, 0.06)}
            {s.faces(faces)}
          </>}
        </Stage3D>
        <Plot x0={0} x1={5} y0={0} y1={90} W={340} H={300} xLabel="x" yLabel="V" onDrag={(t) => setX(clamp(t, 0.1, 4.9))}>
          {(p) => <>{p.area(V, 0, 5, C.green, 0.1)}{p.curve(V, C.green)}{p.dot(S / 6, V(S / 6), C.dim, { r: 3 })}{p.dot(x, V(x), C.amber, { handle: true })}</>}
        </Plot>
      </div>
    </Sim>
  );
}

/* Related rates: filling a cone */
export function ConeSim() {
  const R = 2.5, H = 5;
  const [rate, setRate] = useState(2);
  const [h, setH] = useState(1);
  const [play, setPlay] = useState(false);
  useLoop(play, (dt) => {
    const r = (R / H) * h;
    const dh = rate / (Math.PI * r * r);
    const n = Math.min(H, h + Math.min(dh, 3) * dt * 0.3);
    setH(n);
    if (n >= H) setPlay(false);
  });
  const r = (R / H) * h;
  const dh = rate / (Math.PI * r * r);
  const z0 = -H / 2;
  const N = 40;
  const water: Face[] = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * 2 * Math.PI, b = ((i + 1) / N) * 2 * Math.PI;
    return { pts: [[0, 0, z0], [r * Math.cos(a), r * Math.sin(a), z0 + h], [r * Math.cos(b), r * Math.sin(b), z0 + h]], color: C.blue, op: 0.85 };
  });
  return (
    <Sim
      hint="V = ⅓πr²h with r = h/2 ⇒ V = πh³/12 ⇒ dV/dt = (πh²/4)·dh/dt. Same inflow, the level slows as it rises."
      readout={<Readout items={[["h", fmt(h), C.blue], ["r", fmt(r), C.cyan], ["dV/dt", fmt(rate) + " m³/min", C.amber], ["dh/dt", fmt(dh, 2) + " m/min", C.pink]]} />}
      controls={<>
        <Slider label="dV/dt" value={rate} min={0.5} max={6} onChange={setRate} color={C.amber} />
        <Slider label="water height h" value={h} min={0.2} max={H} onChange={(v) => { setPlay(false); setH(v); }} color={C.blue} />
        <PlayButton playing={play} onClick={() => { if (h >= H - 0.01) setH(0.2); setPlay(!play); }} />
      </>}
    >
      <Stage3D scale={44} axes={false} floor={false} initPitch={0.35}>
        {(s) => <>
          {s.faces(water)}
          {s.poly(ring(N, (t) => [r * Math.cos(t), r * Math.sin(t), z0 + h]), C.cyan, 0.55)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}>{s.line([0, 0, z0], [R * Math.cos((i * Math.PI) / 4), R * Math.sin((i * Math.PI) / 4), z0 + H], C.text, 0.8, undefined, 0.35)}</g>)}
          <polyline points={ring(N, (t) => [R * Math.cos(t), R * Math.sin(t), z0 + H]).map((q) => s.P(q).join(",")).join(" ")} fill="none" stroke={C.text} strokeOpacity={0.6} />
          {s.text([R, 0, z0 + H], "r = 2.5", C.dim)}
          {s.text([R / 2, 0, z0 + H / 2], "h = 5", C.dim, 10, 0)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 6.8 Spanning sets in R³ */
export function Span3DSim() {
  const u: V3 = [2, 0, 0], v: V3 = [0.6, 2, 0];
  const [wz, setWz] = useState(1.5);
  const [a, setA] = useState(1), [b, setB] = useState(0.8), [c, setC] = useState(1);
  const w: V3 = [0.5, 0.6, wz];
  const P: V3 = [a * u[0] + b * v[0] + c * w[0], a * u[1] + b * v[1] + c * w[1], a * u[2] + b * v[2] + c * w[2]];
  const flat = Math.abs(wz) < 0.05;
  const au: V3 = [a * u[0], a * u[1], a * u[2]];
  const aubv: V3 = [au[0] + b * v[0], au[1] + b * v[1], au[2] + b * v[2]];
  return (
    <Sim
      hint="u and v span a plane. A third vector w spans all of R³ — unless it lies in that plane (coplanar)."
      readout={<Readout items={[["au + bv + cw", `[${P.map((x) => fmt(x, 1)).join(", ")}]`, C.green], ["span", flat ? "a plane only (coplanar)" : "all of R³", flat ? C.red : C.green]]} />}
      controls={<>
        <Slider label="w lifts out of plane" value={wz} min={0} max={2.5} onChange={setWz} color={C.pink} />
        <Slider label="a" value={a} min={-2} max={2} onChange={setA} color={C.blue} />
        <Slider label="b" value={b} min={-2} max={2} onChange={setB} color={C.violet} />
        <Slider label="c" value={c} min={-2} max={2} onChange={setC} color={C.pink} />
      </>}
    >
      <Stage3D scale={40} axes={4} floor={false}>
        {(s) => <>
          {s.poly([[-5, -4, 0], [5, -4, 0], [5, 4, 0], [-5, 4, 0]], C.violet, 0.08)}
          {s.arrow([0, 0, 0], au, C.blue, 1.5)}
          {s.arrow(au, aubv, C.violet, 1.5)}
          {s.arrow(aubv, P, C.pink, 1.5)}
          {s.arrow([0, 0, 0], u, C.blue, 3)}{s.arrow([0, 0, 0], v, C.violet, 3)}{s.arrow([0, 0, 0], w, C.pink, 3)}
          {s.arrow([0, 0, 0], P, C.green, 3)}
          {s.text(u, "u", C.blue)}{s.text(v, "v", C.violet)}{s.text(w, "w", C.pink)}
        </>}
      </Stage3D>
    </Sim>
  );
}

/* 7.7 Triple scalar product: parallelepiped */
export function ParallelepipedSim() {
  const [cz, setCz] = useState(2);
  const [cx, setCx] = useState(1);
  const a: V3 = [3, 0, 0], b: V3 = [1, 2.5, 0], c: V3 = [cx, 0.6, cz];
  const bc = cross3(b, c);
  const vol = Math.abs(a[0] * bc[0] + a[1] * bc[1] + a[2] * bc[2]);
  const add = (...vs: V3[]): V3 => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0] as V3);
  const O: V3 = [-1.5, -1.2, 0];
  const p = (...vs: V3[]) => add(O, ...vs);
  const faces: Face[] = [
    { pts: [p(), p(a), p(a, b), p(b)], color: C.amber },
    { pts: [p(c), p(a, c), p(a, b, c), p(b, c)], color: C.amber },
    { pts: [p(), p(a), p(a, c), p(c)], color: C.amber },
    { pts: [p(b), p(a, b), p(a, b, c), p(b, c)], color: C.amber },
    { pts: [p(), p(b), p(b, c), p(c)], color: C.amber },
    { pts: [p(a), p(a, b), p(a, b, c), p(a, c)], color: C.amber },
  ].map((f) => ({ ...f, op: 0.55, stroke: C.text }));
  return (
    <Sim
      hint="Volume = |a · (b × c)|. If c drops into the plane of a and b, the box flattens: volume 0 → coplanar."
      readout={<Readout items={[["|a·(b×c)|", fmt(vol, 2), C.green], ["", vol < 0.05 ? "coplanar!" : "", C.red]]} />}
      controls={<>
        <Slider label="c height" value={cz} min={0} max={3} onChange={setCz} color={C.pink} />
        <Slider label="c lean" value={cx} min={-2} max={2} onChange={setCx} color={C.pink} />
      </>}
    >
      <Stage3D scale={44} axes={false} floor={4}>
        {(s) => <>
          {s.faces(faces)}
          {s.arrow(O, p(a), C.blue, 3)}{s.arrow(O, p(b), C.violet, 3)}{s.arrow(O, p(c), C.pink, 3)}
          {s.text(p(a), "a", C.blue)}{s.text(p(b), "b", C.violet)}{s.text(p(c), "c", C.pink)}
        </>}
      </Stage3D>
    </Sim>
  );
}
