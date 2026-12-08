"use client";

import { ReactNode, useEffect, useRef, useState, PointerEvent as RPE } from "react";

/* ---------- palette ---------- */
export const C = {
  blue: "#7fa6c8",
  pink: "#d97757",
  green: "#8fb38a",
  amber: "#d9a74e",
  violet: "#a99ccc",
  red: "#c9655a",
  cyan: "#6eb0a6",
  text: "#d8d2c6",
  dim: "#7d776d",
  white: "#ece7dd",
  bg: "#1c1b19",
};

/** darken/lighten a hex color by factor k (0..1.3) */
export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

export const fmt = (v: number, d = 2) =>
  !isFinite(v) ? (v > 0 ? "∞" : v < 0 ? "−∞" : "undef") : (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d).replace("-", "−");

/* ---------- 2D plot ---------- */
export type Fn = (x: number) => number;

export type PlotApi = {
  W: number;
  H: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  sx: (x: number) => number;
  sy: (y: number) => number;
  path: (f: Fn, a?: number, b?: number, n?: number) => string;
  curve: (f: Fn, color: string, o?: { a?: number; b?: number; w?: number; dash?: string; glow?: boolean; op?: number }) => ReactNode;
  area: (f: Fn, a: number, b: number, color: string, op?: number, g?: Fn) => ReactNode;
  seg: (x1: number, y1: number, x2: number, y2: number, color: string, w?: number, dash?: string) => ReactNode;
  arrow: (x1: number, y1: number, x2: number, y2: number, color: string, w?: number) => ReactNode;
  tangent: (x: number, y: number, m: number, color: string, w?: number, dash?: string) => ReactNode;
  dot: (x: number, y: number, color: string, o?: { r?: number; hollow?: boolean; handle?: boolean }) => ReactNode;
  text: (x: number, y: number, s: string, color?: string, o?: { dx?: number; dy?: number; size?: number; anchor?: "start" | "middle" | "end" }) => ReactNode;
  poly: (pts: [number, number][], color: string, op?: number, stroke?: boolean) => ReactNode;
  vline: (x: number, color: string, dash?: string) => ReactNode;
  hline: (y: number, color: string, dash?: string) => ReactNode;
};

function niceStep(range: number, target = 8) {
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

export function Plot({
  x0, x1, y0, y1, W = 640, H = 360, children, onDrag, grid = true, axes = true, xLabel, yLabel, piX = false,
}: {
  x0: number; x1: number; y0: number; y1: number; W?: number; H?: number;
  children: (p: PlotApi) => ReactNode;
  onDrag?: (x: number, y: number, phase: "down" | "move" | "up") => void;
  grid?: boolean; axes?: boolean; xLabel?: string; yLabel?: string; piX?: boolean;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const down = useRef(false);
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const wx = (px: number) => x0 + (px / W) * (x1 - x0);
  const wy = (py: number) => y0 + ((H - py) / H) * (y1 - y0);
  const yr = y1 - y0;

  const path = (f: Fn, a = x0, b = x1, n = 400) => {
    let d = "";
    let pen = false;
    let prev = NaN;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      let y = f(x);
      if (!isFinite(y) || Math.abs(y - y0) > yr * 40) { pen = false; prev = NaN; continue; }
      if (pen && Math.abs(y - prev) > yr * 1.5) pen = false;
      prev = y;
      y = Math.max(y0 - yr * 2, Math.min(y1 + yr * 2, y));
      d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
      pen = true;
    }
    return d;
  };

  const api: PlotApi = {
    W, H, x0, x1, y0, y1, sx, sy, path,
    curve: (f, color, o = {}) => (
      <path d={path(f, o.a, o.b)} fill="none" stroke={color} strokeWidth={o.w ?? 2.2} strokeDasharray={o.dash}
        strokeLinecap="round" strokeLinejoin="round" opacity={o.op ?? 1} />
    ),
    area: (f, a, b, color, op = 0.25, g = () => 0) => {
      const n = 200;
      let d = "";
      for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; d += `${i ? "L" : "M"}${sx(x)},${sy(f(x))}`; }
      for (let i = n; i >= 0; i--) { const x = a + ((b - a) * i) / n; d += `L${sx(x)},${sy(g(x))}`; }
      return <path d={d + "Z"} fill={color} opacity={op} />;
    },
    seg: (a, b, c, d, color, w = 2, dash) => (
      <line x1={sx(a)} y1={sy(b)} x2={sx(c)} y2={sy(d)} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
    ),
    arrow: (a, b, c, d, color, w = 3) => <Arrow2 x1={sx(a)} y1={sy(b)} x2={sx(c)} y2={sy(d)} color={color} w={w} />,
    tangent: (x, y, m, color, w = 2, dash) => {
      const L = (x1 - x0) * 2;
      return <line x1={sx(x - L)} y1={sy(y - m * L)} x2={sx(x + L)} y2={sy(y + m * L)} stroke={color} strokeWidth={w} strokeDasharray={dash} />;
    },
    dot: (x, y, color, o = {}) => (
      <g>
        {o.handle && <circle cx={sx(x)} cy={sy(y)} r={(o.r ?? 5) + 6} fill="none" stroke={color} strokeOpacity={0.45} strokeWidth={1.2} />}
        <circle cx={sx(x)} cy={sy(y)} r={o.r ?? 5} fill={o.hollow ? C.bg : color} stroke={color} strokeWidth={1.8} />
      </g>
    ),
    text: (x, y, s, color = C.text, o = {}) => (
      <text x={sx(x) + (o.dx ?? 0)} y={sy(y) + (o.dy ?? 0)} fill={color} fontSize={o.size ?? 12.5} textAnchor={o.anchor ?? "start"}
        fontFamily="var(--font-mono)" fontWeight={500}>{s}</text>
    ),
    poly: (pts, color, op = 0.25, stroke = false) => (
      <polygon points={pts.map(([a, b]) => `${sx(a)},${sy(b)}`).join(" ")} fill={color} fillOpacity={op}
        stroke={stroke ? color : "none"} strokeWidth={1.5} />
    ),
    vline: (x, color, dash = "5 5") => <line x1={sx(x)} x2={sx(x)} y1={0} y2={H} stroke={color} strokeDasharray={dash} strokeWidth={1.5} />,
    hline: (y, color, dash = "5 5") => <line y1={sy(y)} y2={sy(y)} x1={0} x2={W} stroke={color} strokeDasharray={dash} strokeWidth={1.5} />,
  };

  const toWorld = (e: RPE<SVGSVGElement>) => {
    const r = ref.current!.getBoundingClientRect();
    return [wx(((e.clientX - r.left) / r.width) * W), wy(((e.clientY - r.top) / r.height) * H)] as const;
  };

  const sxStep = piX ? Math.PI / 2 : niceStep(x1 - x0);
  const syStep = niceStep(y1 - y0, 6);
  const gx: number[] = [];
  const gy: number[] = [];
  for (let v = Math.ceil(x0 / sxStep) * sxStep; v <= x1 + 1e-9; v += sxStep) gx.push(v);
  for (let v = Math.ceil(y0 / syStep) * syStep; v <= y1 + 1e-9; v += syStep) gy.push(v);
  const ax = Math.min(Math.max(sy(0), 0), H);
  const ay = Math.min(Math.max(sx(0), 0), W);
  const piLabel = (v: number) => {
    const k = Math.round(v / (Math.PI / 2));
    if (k === 0) return "0";
    const map: Record<string, string> = { "1": "π/2", "-1": "−π/2", "2": "π", "-2": "−π", "3": "3π/2", "-3": "−3π/2", "4": "2π", "-4": "−2π" };
    return map[k] ?? `${k / 2}π`;
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className="plot"
      style={{ touchAction: onDrag ? "none" : "auto", cursor: onDrag ? "crosshair" : "default" }}
      onPointerDown={onDrag ? (e) => { down.current = true; ref.current!.setPointerCapture(e.pointerId); const [x, y] = toWorld(e); onDrag(x, y, "down"); } : undefined}
      onPointerMove={onDrag ? (e) => { if (!down.current) return; const [x, y] = toWorld(e); onDrag(x, y, "move"); } : undefined}
      onPointerUp={onDrag ? (e) => { down.current = false; const [x, y] = toWorld(e); onDrag(x, y, "up"); } : undefined}
    >
      {grid && (
        <g>
          {gx.map((v) => <line key={"gx" + v} x1={sx(v)} x2={sx(v)} y1={0} y2={H} stroke="rgba(236,231,221,0.055)" />)}
          {gy.map((v) => <line key={"gy" + v} y1={sy(v)} y2={sy(v)} x1={0} x2={W} stroke="rgba(236,231,221,0.055)" />)}
        </g>
      )}
      {axes && (
        <g>
          <line x1={0} x2={W} y1={ax} y2={ax} stroke="rgba(236,231,221,0.32)" strokeWidth={1} />
          <line y1={0} y2={H} x1={ay} x2={ay} stroke="rgba(236,231,221,0.32)" strokeWidth={1} />
          {gx.filter((v) => Math.abs(v) > 1e-9 && sx(v) > 14 && sx(v) < W - 14).map((v) => (
            <text key={"tx" + v} x={sx(v)} y={Math.min(ax + 15, H - 4)} fill={C.dim} fontSize={10} textAnchor="middle" fontFamily="var(--font-mono)">
              {piX ? piLabel(v) : +v.toFixed(4)}
            </text>
          ))}
          {gy.filter((v) => Math.abs(v) > 1e-9 && sy(v) > 10 && sy(v) < H - 8).map((v) => (
            <text key={"ty" + v} x={Math.max(ay - 6, 22)} y={sy(v) + 3} fill={C.dim} fontSize={10} textAnchor="end" fontFamily="var(--font-mono)">
              {+v.toFixed(4)}
            </text>
          ))}
          {xLabel && <text x={W - 6} y={ax - 8} fill={C.dim} fontSize={12} textAnchor="end" fontFamily="var(--font-mono)">{xLabel}</text>}
          {yLabel && <text x={ay + 8} y={14} fill={C.dim} fontSize={12} fontFamily="var(--font-mono)">{yLabel}</text>}
        </g>
      )}
      {children(api)}
    </svg>
  );
}

export function Arrow2({ x1, y1, x2, y2, color, w = 3, dash }: { x1: number; y1: number; x2: number; y2: number; color: string; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const h = Math.min(12, len * 0.5);
  const p1 = [x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)];
  const p2 = [x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)];
  const bx = x2 - h * 0.8 * Math.cos(a);
  const by = y2 - h * 0.8 * Math.sin(a);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {len > 2 && <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />}
    </g>
  );
}

/* ---------- 3D stage ---------- */
export type V3 = [number, number, number];
export type Api3 = {
  P: (v: V3) => [number, number];
  depth: (v: V3) => number;
  line: (a: V3, b: V3, color: string, w?: number, dash?: string, op?: number) => ReactNode;
  arrow: (a: V3, b: V3, color: string, w?: number) => ReactNode;
  poly: (pts: V3[], color: string, op?: number, stroke?: boolean) => ReactNode;
  dot: (v: V3, color: string, r?: number) => ReactNode;
  text: (v: V3, s: string, color?: string, dx?: number, dy?: number) => ReactNode;
  faces: (fs: Face[]) => ReactNode;
};
export type Face = { pts: V3[]; color: string; op?: number; stroke?: string; flat?: boolean };
export const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm3 = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** shaded mesh of z = f(x, y) */
export function surfaceFaces(f: (x: number, y: number) => number, r: number, n: number, color: (z: number) => string, stroke?: string): Face[] {
  const out: Face[] = [];
  const st = (2 * r) / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = -r + i * st, y = -r + j * st;
    const pts: V3[] = [[x, y, f(x, y)], [x + st, y, f(x + st, y)], [x + st, y + st, f(x + st, y + st)], [x, y + st, f(x, y + st)]];
    out.push({ pts, color: color((pts[0][2] + pts[2][2]) / 2), stroke });
  }
  return out;
}

export function Stage3D({
  children, W = 640, H = 380, scale = 34, axes = 5, initYaw = -0.7, initPitch = 0.45, floor = true, spin: autoSpin = false, label = true,
}: { children: (a: Api3) => ReactNode; W?: number; H?: number; scale?: number; axes?: number | false; initYaw?: number; initPitch?: number; floor?: boolean | number; spin?: boolean; label?: boolean }) {
  const [yaw, setYaw] = useState(initYaw);
  const [pitch, setPitch] = useState(initPitch);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const spin = useRef(autoSpin);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (spin.current) setYaw((y) => y + 0.0018);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // math coords: x right, y "into", z up
  const rot = ([x, y, z]: V3) => {
    const cx = Math.cos(yaw), sx = Math.sin(yaw);
    const X = x * cx - y * sx;
    const Y = x * sx + y * cx;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Z = z * cp - Y * sp;
    const D = z * sp + Y * cp;
    return [X, Z, D] as const;
  };
  const P = (v: V3): [number, number] => {
    const [X, Z] = rot(v);
    return [W / 2 + X * scale, H / 2 - Z * scale];
  };
  const depth = (v: V3) => rot(v)[2];

  const api: Api3 = {
    P, depth,
    line: (a, b, color, w = 2, dash, op = 1) => {
      const [x1, y1] = P(a); const [x2, y2] = P(b);
      return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={op} strokeLinecap="round" />;
    },
    arrow: (a, b, color, w = 3) => {
      const [x1, y1] = P(a); const [x2, y2] = P(b);
      return <Arrow2 x1={x1} y1={y1} x2={x2} y2={y2} color={color} w={w} />;
    },
    poly: (pts, color, op = 0.3, stroke = true) => (
      <polygon points={pts.map((p) => P(p).join(",")).join(" ")} fill={color} fillOpacity={op} stroke={stroke ? color : "none"} strokeOpacity={0.7} strokeWidth={1.2} />
    ),
    dot: (v, color, r = 5) => { const [x, y] = P(v); return <circle cx={x} cy={y} r={r} fill={color} />; },
    faces: (fs) => {
      const L = norm3([0.35, -0.45, 0.82]);
      return fs
        .map((f) => {
          const d = f.pts.reduce((a, p) => a + depth(p), 0) / f.pts.length;
          let k = 1;
          if (f.pts.length >= 3) {
            const [a, b, c] = f.pts;
            const n = norm3(cross3(sub3(b, a), sub3(c, a)));
            k = 0.42 + 0.62 * Math.abs(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
          }
          return { f, d, k };
        })
        .sort((p, q) => p.d - q.d)
        .map(({ f, k }, i) => (
          <polygon key={i} points={f.pts.map((p) => P(p).join(",")).join(" ")} fill={f.flat ? f.color : shade(f.color, k)}
            fillOpacity={f.op ?? 1} stroke={f.stroke ?? "none"} strokeWidth={0.6} strokeOpacity={0.5} strokeLinejoin="round" />
        ));
    },
    text: (v, s, color = C.text, dx = 6, dy = -6) => { const [x, y] = P(v); return <text x={x + dx} y={y + dy} fill={color} fontSize={13} fontFamily="var(--font-mono)" fontWeight={600}>{s}</text>; },
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="plot"
      style={{ touchAction: "none", cursor: "grab" }}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; spin.current = false; (e.target as Element).setPointerCapture?.(e.pointerId); }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        setYaw((y) => y + (e.clientX - drag.current!.x) * 0.01);
        setPitch((p) => Math.max(-1.4, Math.min(1.4, p + (e.clientY - drag.current!.y) * 0.01)));
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => { drag.current = null; }}
    >
      {floor !== false && (() => {
        const F = typeof floor === "number" ? floor : axes === false ? 4 : axes;
        return (
          <g>
            {Array.from({ length: 2 * F + 1 }, (_, i) => i - F).map((k) => (
              <g key={"fl" + k}>
                {api.line([k, -F, 0], [k, F, 0], "rgba(236,231,221,0.07)", 1)}
                {api.line([-F, k, 0], [F, k, 0], "rgba(236,231,221,0.07)", 1)}
              </g>
            ))}
          </g>
        );
      })()}
      {axes !== false && (
        <g opacity={0.8}>
          {([[1, 0, 0, "x"], [0, 1, 0, "y"], [0, 0, 1, "z"]] as const).map(([a, b, c, l]) => (
            <g key={l}>
              {api.line([-a * axes, -b * axes, -c * axes], [a * axes, b * axes, c * axes], "rgba(236,231,221,0.28)", 1)}
              {api.text([a * (axes + 0.3), b * (axes + 0.3), c * (axes + 0.3)], l, C.dim, -4, 4)}
            </g>
          ))}
        </g>
      )}
      {children(api)}
      {label && <text x={W - 10} y={H - 10} fill={C.dim} fontSize={11} textAnchor="end" fontFamily="var(--font-mono)">drag to rotate</text>}
    </svg>
  );
}

/* ---------- controls ---------- */
export function Slider({
  label, value, min, max, step = 0.01, onChange, color = C.blue, d = 2,
}: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; color?: string; d?: number }) {
  return (
    <label className="slider">
      <span className="slider-top">
        <span>{label}</span>
        <b style={{ color }}>{fmt(value, d)}</b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)}
        style={{ ["--c" as string]: color, ["--p" as string]: `${((value - min) / (max - min)) * 100}%` }} />
    </label>
  );
}

export function Pills<T extends string>({ options, value, onChange }: { options: readonly T[] | { v: T; l: string }[]; value: T; onChange: (v: T) => void }) {
  const opts = (options as (T | { v: T; l: string })[]).map((o) => (typeof o === "string" ? { v: o, l: o } : o));
  return (
    <div className="pills">
      {opts.map((o) => (
        <button key={o.v} className={o.v === value ? "on" : ""} onClick={() => onChange(o.v)}>{o.l}</button>
      ))}
    </div>
  );
}

export function Readout({ items }: { items: [string, string, string?][] }) {
  return (
    <div className="readout">
      {items.map(([k, v, c]) => (
        <div key={k}>
          <span>{k}</span>
          <b style={{ color: c ?? C.white }}>{v}</b>
        </div>
      ))}
    </div>
  );
}

export function Sim({ children, controls, readout, hint }: { children: ReactNode; controls?: ReactNode; readout?: ReactNode; hint?: string }) {
  return (
    <div className="sim">
      <div className="stage">
        {children}
        {hint && <div className="hint">{hint}</div>}
      </div>
      {(controls || readout) && (
        <div className="sim-bar">
          {readout}
          {controls && <div className="controls">{controls}</div>}
        </div>
      )}
    </div>
  );
}

export function DataTable({ head, rows, hi }: { head?: string[]; rows: (string | number)[][]; hi?: number }) {
  return (
    <table className="dtable">
      {head && <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>}
      <tbody>{rows.map((r, i) => <tr key={i} className={i === hi ? "hi" : ""}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

/** Number line with shaded solution intervals. iv: [from, to, closedFrom, closedTo] (±Infinity allowed) */
export function NumberLine({ lo, hi, iv, marks = [], color = C.pink }: { lo: number; hi: number; iv: [number, number, boolean, boolean][]; marks?: { x: number; label?: string; open?: boolean }[]; color?: string }) {
  const W = 640, H = 64, pad = 24;
  const X = (v: number) => pad + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (W - 2 * pad);
  const ticks: number[] = [];
  for (let v = Math.ceil(lo); v <= hi; v++) ticks.push(v);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="plot">
      <line x1={pad - 10} x2={W - pad + 10} y1={28} y2={28} stroke={C.dim} />
      {ticks.map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={23} y2={33} stroke={C.dim} /><text x={X(t)} y={52} fill={C.dim} fontSize={11} textAnchor="middle" fontFamily="var(--font-mono)">{t}</text></g>)}
      {iv.map(([a, b, ca, cb], i) => (
        <g key={i}>
          <line x1={isFinite(a) ? X(a) : pad - 10} x2={isFinite(b) ? X(b) : W - pad + 10} y1={28} y2={28} stroke={color} strokeWidth={5} />
          {isFinite(a) && <circle cx={X(a)} cy={28} r={6} fill={ca ? color : C.bg} stroke={color} strokeWidth={2} />}
          {isFinite(b) && <circle cx={X(b)} cy={28} r={6} fill={cb ? color : C.bg} stroke={color} strokeWidth={2} />}
        </g>
      ))}
      {marks.map((m, i) => <g key={"m" + i}>{m.label && <text x={X(m.x)} y={14} fill={C.text} fontSize={12} textAnchor="middle" fontFamily="var(--font-mono)">{m.label}</text>}</g>)}
    </svg>
  );
}

export function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return <button className="play" onClick={onClick}>{playing ? "Pause" : "Play"}</button>;
}

/** Animation loop: calls step(dt seconds) every frame while active. */
export function useLoop(active: boolean, step: (dt: number) => void) {
  const cb = useRef(step);
  cb.current = step;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      cb.current(Math.min(0.05, (now - last) / 1000));
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const deriv = (f: Fn, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);
export const integrate = (f: Fn, a: number, b: number, n = 400) => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
