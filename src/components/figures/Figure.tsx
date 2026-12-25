"use client";

import { memo, useId, type ReactNode } from "react";
import type {
  BarsFigure,
  Figure as FigureData,
  LabelPos,
  LinesFigure,
  PieFigure,
  Pt2,
  PtRef,
  SceneFigure,
  SceneItem,
} from "@/lib/figures/types";
import { cn } from "@/lib/utils";

/**
 * Draws a figure from lib/figures (geometry, graphs, solids, charts) as an SVG that scales to
 * its container and follows the theme: lines in the text colour, the highlight in --fig-accent.
 */
export const Figure = memo(function Figure({ figure, className }: { figure: FigureData; className?: string }) {
  return (
    <div
      className={cn(
        "flex justify-center text-foreground [--fig-accent:#2563eb] dark:[--fig-accent:#60a5fa]",
        className,
      )}
    >
      {figure.kind === "scene" ? (
        <Scene f={figure} />
      ) : figure.kind === "bars" ? (
        <Bars f={figure} />
      ) : figure.kind === "lines" ? (
        <Lines f={figure} />
      ) : (
        <Pie f={figure} />
      )}
    </div>
  );
});

/* ───────────────────────── shared ───────────────────────── */

const MAX_W = 460;
const PAD = 26;
const ACCENT = "var(--fig-accent)";
const PALETTE = ["#3b82f6", "#f97316", "#10b981", "#a855f7", "#eab308", "#ef4444", "#64748b"];
const HALO = { paintOrder: "stroke" as const, stroke: "var(--card)", strokeWidth: 3.5, strokeLinejoin: "round" as const };

const DIRS: Record<LabelPos, Pt2> = {
  n: [0, -1],
  s: [0, 1],
  e: [1, 0],
  w: [-1, 0],
  ne: [0.75, -0.75],
  nw: [-0.75, -0.75],
  se: [0.75, 0.75],
  sw: [-0.75, 0.75],
};

/** A point label is italic when it looks like a point/variable name: A, B₁, M', x. */
const isName = (s: string) => /^[A-Za-zА-ЯІЇЄҐа-яіїєґ][₀-₉'′]*$/.test(s);

/** Label text placed in direction `d` (screen, unit-ish) from (x, y). */
function Label({
  x,
  y,
  d,
  text,
  gap = 11,
  accent,
  size = 13,
}: {
  x: number;
  y: number;
  d: Pt2;
  text: string;
  gap?: number;
  accent?: boolean;
  size?: number;
}) {
  const len = Math.hypot(d[0], d[1]) || 1;
  const ux = d[0] / len;
  const uy = d[1] / len;
  const anchor = ux > 0.35 ? "start" : ux < -0.35 ? "end" : "middle";
  // Vertical centring: text baseline sits ~0.35em below its middle.
  const ty = y + uy * gap + size * 0.35 + (uy > 0.35 ? size * 0.2 : uy < -0.35 ? -size * 0.15 : 0);
  return (
    <text
      x={x + ux * gap}
      y={ty}
      textAnchor={anchor}
      fontSize={size}
      fontStyle={isName(text) ? "italic" : undefined}
      fontWeight={500}
      fill={accent ? ACCENT : "currentColor"}
      style={HALO}
    >
      {text}
    </text>
  );
}

function niceStep(range: number, target = 5): number {
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

const fmt = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return (r < 0 ? "−" : "") + String(Math.abs(r)).replace(".", ",");
};

/* ───────────────────────── scene ───────────────────────── */

const C45 = Math.SQRT1_2;
const AZ = (30 * Math.PI) / 180;
const EL = (20 * Math.PI) / 180;

function Scene({ f }: { f: SceneFigure }) {
  const clip = useId().replace(/:/g, "");
  const ortho = f.space && f.projection === "ortho";

  /** Figure coordinates (3D projected) of a point. */
  const proj = (p: number[]): Pt2 => {
    if (!f.space) return [p[0], p[1]];
    const [x, y, z = 0] = p;
    if (ortho) {
      const d = y * Math.sin(AZ) + x * Math.cos(AZ);
      return [y * Math.cos(AZ) - x * Math.sin(AZ), z * Math.cos(EL) - d * Math.sin(EL)];
    }
    return [x + 0.5 * y * C45, z + 0.5 * y * C45];
  };
  const named = f.points ?? {};
  const P = (r: PtRef): Pt2 => {
    if (typeof r === "string") {
      const p = named[r];
      if (!p) throw new Error(`Figure: unknown point "${r}"`);
      return proj(p);
    }
    return proj(r);
  };
  const raw = (r: PtRef): number[] => {
    if (typeof r !== "string") return r;
    const p = named[r];
    if (!p) throw new Error(`Figure: unknown point "${r}"`);
    return p;
  };
  /** A horizontal circle in 3D, sampled and projected; `back` = on the far side from the viewer. */
  const ringPts = (c: number[], r: number): { p: Pt2; back: boolean }[] => {
    const res: { p: Pt2; back: boolean }[] = [];
    const N = 120;
    for (let j = 0; j <= N; j++) {
      const th = (2 * Math.PI * j) / N;
      const dx = r * Math.cos(th);
      const dy = r * Math.sin(th);
      const back = ortho ? dy * Math.sin(AZ) + dx * Math.cos(AZ) < -1e-9 : dy > 1e-9;
      res.push({ p: proj([c[0] + dx, c[1] + dy, c[2] ?? 0]), back });
    }
    return res;
  };
  const up = (c: number[], h: number) => [c[0], c[1], (c[2] ?? 0) + h];

  // ── fit ──
  let xmin = Infinity,
    xmax = -Infinity,
    ymin = Infinity,
    ymax = -Infinity;
  const add = ([x, y]: Pt2) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    xmin = Math.min(xmin, x);
    xmax = Math.max(xmax, x);
    ymin = Math.min(ymin, y);
    ymax = Math.max(ymax, y);
  };
  if (f.view) {
    [xmin, ymin, xmax, ymax] = f.view;
  } else if (f.axes) {
    xmin = f.axes.x[0];
    xmax = f.axes.x[1];
    ymin = f.axes.y[0];
    ymax = f.axes.y[1];
  } else {
    for (const p of Object.values(named)) add(proj(p));
    for (const it of f.items) {
      switch (it.t) {
        case "seg":
        case "vec":
          add(P(it.a));
          add(P(it.b));
          break;
        case "line":
        case "ray":
          add(P(it.a));
          add(P(it.b));
          break;
        case "poly":
        case "path":
          it.pts.forEach((p) => add(P(p)));
          break;
        case "circle":
        case "arc":
        case "sphere": {
          const [cx, cy] = P(it.c);
          add([cx - it.r, cy - it.r]);
          add([cx + it.r, cy + it.r]);
          break;
        }
        case "ring":
          ringPts(raw(it.c), it.r).forEach((q) => add(q.p));
          break;
        case "cylinder":
        case "cone":
          ringPts(raw(it.c), it.r).forEach((q) => add(q.p));
          if (it.t === "cylinder") ringPts(up(raw(it.c), it.h), it.r).forEach((q) => add(q.p));
          else add(proj(up(raw(it.c), it.h)));
          break;
        case "ball": {
          const [cx, cy] = P(it.c);
          add([cx - it.r, cy - (it.half ? it.r * 0.4 : it.r)]);
          add([cx + it.r, cy + it.r]);
          break;
        }
        case "dot":
        case "text":
          add(P(it.at));
          break;
        case "angle":
          add(P(it.at));
          break;
        default:
          break;
      }
    }
    if (f.axes3) {
      add(proj([0, 0, 0]));
      add(proj([f.axes3, 0, 0]));
      add(proj([0, f.axes3, 0]));
      add(proj([0, 0, f.axes3]));
    }
  }
  if (!Number.isFinite(xmin)) [xmin, ymin, xmax, ymax] = [0, 0, 1, 1];
  const w = Math.max(xmax - xmin, 1e-6);
  const h = Math.max(ymax - ymin, 1e-6);
  const H = f.height ?? 220;
  const s = Math.min(MAX_W / w, H / h);
  const W = w * s + 2 * PAD;
  const HH = h * s + 2 * PAD;
  const S = ([x, y]: Pt2): Pt2 => [(x - xmin) * s + PAD, (ymax - y) * s + PAD];
  const SP = (r: PtRef) => S(P(r));

  // Centre of the named points on screen: labels are pushed away from it.
  const namedScreen = Object.values(named).map((p) => S(proj(p)));
  const centre: Pt2 = namedScreen.length
    ? [
        namedScreen.reduce((a, p) => a + p[0], 0) / namedScreen.length,
        namedScreen.reduce((a, p) => a + p[1], 0) / namedScreen.length,
      ]
    : [W / 2, HH / 2];
  const away = (p: Pt2): Pt2 => {
    const d: Pt2 = [p[0] - centre[0], p[1] - centre[1]];
    return Math.hypot(d[0], d[1]) < 1 ? [0.7, -0.7] : d;
  };

  const strokeOf = (it: { accent?: boolean; dash?: boolean; bold?: boolean }) => ({
    stroke: it.accent ? ACCENT : "currentColor",
    strokeWidth: it.bold ? 2.6 : 1.6,
    strokeDasharray: it.dash ? "5 4" : undefined,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  });

  /** Clip a line through two screen points to the drawing area. */
  const extend = (a: Pt2, b: Pt2, ray: boolean): [Pt2, Pt2] => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const ts: number[] = [];
    const box = [PAD - 6, PAD - 6, W - PAD + 6, HH - PAD + 6];
    if (Math.abs(dx) > 1e-9) ts.push((box[0] - a[0]) / dx, (box[2] - a[0]) / dx);
    if (Math.abs(dy) > 1e-9) ts.push((box[1] - a[1]) / dy, (box[3] - a[1]) / dy);
    const inside = (t: number) => {
      const x = a[0] + dx * t;
      const y = a[1] + dy * t;
      return x >= box[0] - 0.5 && x <= box[2] + 0.5 && y >= box[1] - 0.5 && y <= box[3] + 0.5;
    };
    const ok = ts.filter(inside).sort((p, q) => p - q);
    const t0 = ray ? 0 : (ok[0] ?? 0);
    const t1 = ok[ok.length - 1] ?? 1;
    return [
      [a[0] + dx * t0, a[1] + dy * t0],
      [a[0] + dx * t1, a[1] + dy * t1],
    ];
  };

  const loop = (pts: Pt2[]) => pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + " Z";
  /** A sampled circle as paths: near side solid, far side dashed when `hidden`. */
  const ringRuns = (key: string, pts: { p: Pt2; back: boolean }[], hidden: boolean, st: ReturnType<typeof strokeOf>) => {
    const res: ReactNode[] = [];
    let run: Pt2[] = [];
    let back = pts[0]?.back ?? false;
    const flush = (n: number) => {
      if (run.length > 1)
        res.push(
          <path
            key={`${key}r${n}`}
            d={run.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")}
            {...st}
            strokeDasharray={back && hidden ? "5 4" : st.strokeDasharray}
          />,
        );
    };
    pts.forEach((q, j) => {
      const p = S(q.p);
      if (q.back !== back) {
        run.push(p);
        flush(j);
        run = [p];
        back = q.back;
      } else run.push(p);
    });
    flush(pts.length);
    return res;
  };
  const extremesX = (pts: Pt2[]): [number, number] => {
    let l = 0;
    let r = 0;
    pts.forEach((p, i) => {
      if (p[0] < pts[l][0]) l = i;
      if (p[0] > pts[r][0]) r = i;
    });
    return [l, r];
  };

  const out: ReactNode[] = [];
  const labels: ReactNode[] = [];
  const ax = f.axes;

  // ── axes and grid ──
  if (ax) {
    const step = ax.step ?? 1;
    const [ox, oy] = S([0, 0]);
    if (step > 0) {
      for (let v = Math.ceil(ax.x[0] / step) * step; v <= ax.x[1] + 1e-9; v += step) {
        const [x] = S([v, 0]);
        if (ax.grid) out.push(<line key={`gx${v}`} x1={x} x2={x} y1={PAD} y2={HH - PAD} stroke="currentColor" strokeOpacity={0.1} />);
        if (Math.abs(v) > 1e-9 && v < ax.x[1] - 1e-9) {
          out.push(<line key={`tx${v}`} x1={x} x2={x} y1={oy - 3} y2={oy + 3} stroke="currentColor" strokeWidth={1} />);
          if (ax.numbers !== false)
            labels.push(
              <text key={`nx${v}`} x={x} y={oy + 15} textAnchor="middle" fontSize={10.5} fill="currentColor" fillOpacity={0.7} style={HALO}>
                {fmt(v)}
              </text>,
            );
        }
      }
      for (let v = Math.ceil(ax.y[0] / step) * step; v <= ax.y[1] + 1e-9; v += step) {
        const [, y] = S([0, v]);
        if (ax.grid) out.push(<line key={`gy${v}`} x1={PAD} x2={W - PAD} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.1} />);
        if (Math.abs(v) > 1e-9 && v < ax.y[1] - 1e-9) {
          out.push(<line key={`ty${v}`} x1={ox - 3} x2={ox + 3} y1={y} y2={y} stroke="currentColor" strokeWidth={1} />);
          if (ax.numbers !== false)
            labels.push(
              <text key={`ny${v}`} x={ox - 6} y={y + 3.5} textAnchor="end" fontSize={10.5} fill="currentColor" fillOpacity={0.7} style={HALO}>
                {fmt(v)}
              </text>,
            );
        }
      }
    }
    const [nx, ny] = ax.names ?? ["x", "y"];
    if (ax.y[0] <= 0 && ax.y[1] >= 0)
      out.push(<Arrow key="axx" a={[PAD - 4, oy]} b={[W - PAD + 8, oy]} width={1.2} />);
    if (ax.x[0] <= 0 && ax.x[1] >= 0)
      out.push(<Arrow key="axy" a={[ox, HH - PAD + 4]} b={[ox, PAD - 8]} width={1.2} />);
    labels.push(
      <text key="axnx" x={W - PAD + 6} y={oy + 16} fontSize={13} fontStyle="italic" fill="currentColor" style={HALO}>
        {nx}
      </text>,
      <text key="axny" x={ox + 8} y={PAD - 4} fontSize={13} fontStyle="italic" fill="currentColor" style={HALO}>
        {ny}
      </text>,
    );
    if (ax.x[0] <= 0 && ax.y[0] <= 0)
      labels.push(
        <text key="axo" x={ox - 6} y={oy + 15} textAnchor="end" fontSize={11} fill="currentColor" style={HALO}>
          O
        </text>,
      );
  }
  if (f.axes3) {
    const o = S(proj([0, 0, 0]));
    const ends: [string, number[]][] = [
      ["x", [f.axes3, 0, 0]],
      ["y", [0, f.axes3, 0]],
      ["z", [0, 0, f.axes3]],
    ];
    for (const [n, e] of ends) {
      const b = S(proj(e));
      out.push(<Arrow key={`a3${n}`} a={o} b={b} width={1.2} />);
      labels.push(<Label key={`a3l${n}`} x={b[0]} y={b[1]} d={[b[0] - o[0], b[1] - o[1]]} text={n} gap={9} />);
    }
    labels.push(<Label key="a3o" x={o[0]} y={o[1]} d={[-1, 0.4]} text="O" gap={8} />);
  }

  // ── items ──
  f.items.forEach((it: SceneItem, k) => {
    const key = `i${k}`;
    switch (it.t) {
      case "seg": {
        const a = SP(it.a);
        const b = SP(it.b);
        out.push(<line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...strokeOf(it)} />);
        const m: Pt2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const u: Pt2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
        const nrm: Pt2 = [-u[1], u[0]];
        if (it.ticks) {
          for (let j = 0; j < it.ticks; j++) {
            const off = (j - (it.ticks - 1) / 2) * 4;
            const c: Pt2 = [m[0] + u[0] * off, m[1] + u[1] * off];
            out.push(
              <line
                key={`${key}t${j}`}
                x1={c[0] - nrm[0] * 5}
                y1={c[1] - nrm[1] * 5}
                x2={c[0] + nrm[0] * 5}
                y2={c[1] + nrm[1] * 5}
                stroke={it.accent ? ACCENT : "currentColor"}
                strokeWidth={1.4}
              />,
            );
          }
        }
        if (it.label) {
          const outward = away(m);
          const side = nrm[0] * outward[0] + nrm[1] * outward[1] >= 0 ? nrm : ([-nrm[0], -nrm[1]] as Pt2);
          labels.push(
            <Label key={`${key}l`} x={m[0]} y={m[1]} d={it.labelPos ? DIRS[it.labelPos] : side} text={it.label} gap={9} accent={it.accent} />,
          );
        }
        break;
      }
      case "line":
      case "ray": {
        const [a, b] = extend(SP(it.a), SP(it.b), it.t === "ray");
        out.push(<line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...strokeOf(it)} />);
        if (it.t === "line" && it.label) labels.push(<Label key={`${key}l`} x={b[0]} y={b[1]} d={[-0.6, -1]} text={it.label} gap={8} accent={it.accent} />);
        break;
      }
      case "poly":
      case "path": {
        const pts = it.pts.map(SP);
        const d = pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + (it.t === "poly" ? " Z" : "");
        out.push(
          <path
            key={key}
            d={d}
            {...strokeOf(it)}
            fill={it.t === "poly" && it.fill ? (it.accent ? ACCENT : "currentColor") : "none"}
            fillOpacity={it.t === "poly" && it.fill ? (it.accent ? 0.16 : 0.07) : undefined}
          />,
        );
        break;
      }
      case "circle": {
        const c = SP(it.c);
        out.push(
          <circle
            key={key}
            cx={c[0]}
            cy={c[1]}
            r={it.r * s}
            {...strokeOf(it)}
            fill={it.fill ? (it.accent ? ACCENT : "currentColor") : "none"}
            fillOpacity={it.fill ? (it.accent ? 0.16 : 0.07) : undefined}
          />,
        );
        break;
      }
      case "arc": {
        const c = SP(it.c);
        const r = it.r * s;
        const pt = (deg: number): Pt2 => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];
        const a = pt(it.from);
        const b = pt(it.to);
        const sweep = (((it.to - it.from) % 360) + 360) % 360;
        const large = sweep > 180 ? 1 : 0;
        const d = it.fill
          ? `M${c[0]} ${c[1]} L${a[0]} ${a[1]} A${r} ${r} 0 ${large} 0 ${b[0]} ${b[1]} Z`
          : `M${a[0]} ${a[1]} A${r} ${r} 0 ${large} 0 ${b[0]} ${b[1]}`;
        out.push(
          <path
            key={key}
            d={d}
            {...strokeOf(it)}
            fill={it.fill ? (it.accent ? ACCENT : "currentColor") : "none"}
            fillOpacity={it.fill ? (it.accent ? 0.16 : 0.07) : undefined}
          />,
        );
        break;
      }
      case "ring": {
        const st = strokeOf(it);
        const pts = ringPts(raw(it.c), it.r);
        if (it.fill) out.push(<path key={`${key}f`} d={loop(pts.map((q) => S(q.p)))} fill={it.accent ? ACCENT : "currentColor"} fillOpacity={it.accent ? 0.16 : 0.07} />);
        out.push(...ringRuns(`${key}`, pts, !!(it.hiddenBack || it.dash), st));
        break;
      }
      case "cylinder": {
        const st = strokeOf(it);
        const c = raw(it.c);
        const bottom = ringPts(c, it.r);
        const top = ringPts(up(c, it.h), it.r);
        out.push(...ringRuns(`${key}b`, bottom, true, st), ...ringRuns(`${key}t`, top, false, st));
        const [iL, iR] = extremesX(bottom.map((q) => q.p));
        for (const i of [iL, iR]) {
          const a = S(bottom[i].p);
          const b = S(top[i].p);
          out.push(<line key={`${key}s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...st} />);
        }
        break;
      }
      case "cone": {
        const st = strokeOf(it);
        const c = raw(it.c);
        const base = ringPts(c, it.r);
        const apex = S(proj(up(c, it.h)));
        out.push(...ringRuns(`${key}b`, base, true, st));
        // Tangent lines from the apex: the base points seen at the extreme angles from it.
        let lo = 0;
        let hi = 0;
        let aLo = Infinity;
        let aHi = -Infinity;
        base.forEach((q, i) => {
          const p = S(q.p);
          const ang = Math.atan2(p[1] - apex[1], p[0] - apex[0]);
          if (ang < aLo) [aLo, lo] = [ang, i];
          if (ang > aHi) [aHi, hi] = [ang, i];
        });
        for (const i of [lo, hi]) {
          const p = S(base[i].p);
          out.push(<line key={`${key}s${i}`} x1={apex[0]} y1={apex[1]} x2={p[0]} y2={p[1]} {...st} />);
        }
        break;
      }
      case "ball": {
        const st = strokeOf(it);
        const c = raw(it.c);
        const sc = SP(it.c);
        const R = it.r * s;
        const eq = ringPts(c, it.r);
        if (it.half) {
          out.push(<path key={`${key}o`} d={`M${sc[0] - R} ${sc[1]} A${R} ${R} 0 0 1 ${sc[0] + R} ${sc[1]}`} {...st} />);
          out.push(...ringRuns(`${key}e`, eq, false, st));
        } else {
          out.push(<circle key={`${key}o`} cx={sc[0]} cy={sc[1]} r={R} {...st} />);
          out.push(...ringRuns(`${key}e`, eq, true, st));
        }
        break;
      }
      case "sphere": {
        const c = SP(it.c);
        out.push(<circle key={key} cx={c[0]} cy={c[1]} r={it.r * s} {...strokeOf(it)} />);
        break;
      }
      case "angle": {
        const o = SP(it.at);
        const p1 = SP(it.from);
        const p2 = SP(it.to);
        const n1 = Math.hypot(p1[0] - o[0], p1[1] - o[1]) || 1;
        const n2 = Math.hypot(p2[0] - o[0], p2[1] - o[1]) || 1;
        const u: Pt2 = [(p1[0] - o[0]) / n1, (p1[1] - o[1]) / n1];
        const v: Pt2 = [(p2[0] - o[0]) / n2, (p2[1] - o[1]) / n2];
        const col = it.accent ? ACCENT : "currentColor";
        const bis: Pt2 = [u[0] + v[0], u[1] + v[1]];
        if (it.right) {
          const q = 10;
          const d = `M${o[0] + u[0] * q} ${o[1] + u[1] * q} L${o[0] + (u[0] + v[0]) * q} ${o[1] + (u[1] + v[1]) * q} L${o[0] + v[0] * q} ${o[1] + v[1] * q}`;
          out.push(<path key={key} d={d} fill="none" stroke={col} strokeWidth={1.3} />);
        } else {
          const cross = u[0] * v[1] - u[1] * v[0];
          const sweep = cross > 0 ? 1 : 0;
          const radii = it.arcs === 2 ? [15, 19] : [17];
          radii.forEach((r, j) =>
            out.push(
              <path
                key={`${key}${j}`}
                d={`M${o[0] + u[0] * r} ${o[1] + u[1] * r} A${r} ${r} 0 0 ${sweep} ${o[0] + v[0] * r} ${o[1] + v[1] * r}`}
                fill="none"
                stroke={col}
                strokeWidth={1.3}
              />,
            ),
          );
        }
        if (it.label) {
          const bl = Math.hypot(bis[0], bis[1]);
          // Nearly straight angle: put the label off the line.
          const dir: Pt2 = bl < 0.2 ? [-u[1], u[0]] : bis;
          labels.push(<Label key={`${key}l`} x={o[0]} y={o[1]} d={dir} text={it.label} gap={it.right ? 22 : 27} accent={it.accent} size={12} />);
        }
        break;
      }
      case "vec": {
        const a = SP(it.a);
        const b = SP(it.b);
        out.push(<Arrow key={key} a={a} b={b} width={it.bold ? 2.4 : 1.7} color={it.accent ? ACCENT : "currentColor"} dash={it.dash} />);
        if (it.label) {
          const m: Pt2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          const nrm: Pt2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
          labels.push(<Label key={`${key}l`} x={m[0]} y={m[1]} d={nrm} text={it.label} gap={10} accent={it.accent} />);
        }
        break;
      }
      case "dot": {
        const p = SP(it.at);
        const col = it.accent ? ACCENT : "currentColor";
        out.push(
          <circle
            key={key}
            cx={p[0]}
            cy={p[1]}
            r={3.2}
            fill={it.hollow ? "var(--card)" : col}
            stroke={col}
            strokeWidth={1.4}
          />,
        );
        if (it.label) labels.push(<Label key={`${key}l`} x={p[0]} y={p[1]} d={it.labelPos ? DIRS[it.labelPos] : away(p)} text={it.label} accent={it.accent} />);
        break;
      }
      case "text": {
        const p = SP(it.at);
        labels.push(
          it.pos ? (
            <Label key={key} x={p[0]} y={p[1]} d={DIRS[it.pos]} text={it.text} gap={6} accent={it.accent} />
          ) : (
            <text
              key={key}
              x={p[0]}
              y={p[1] + 4.5}
              textAnchor="middle"
              fontSize={13}
              fontStyle={isName(it.text) ? "italic" : undefined}
              fontWeight={500}
              fill={it.accent ? ACCENT : "currentColor"}
              style={HALO}
            >
              {it.text}
            </text>
          ),
        );
        break;
      }
      case "fn": {
        const x0 = Math.max(it.from ?? xmin, xmin);
        const x1 = Math.min(it.to ?? xmax, xmax);
        const N = 320;
        let d = "";
        let pen = false;
        let prev: number | null = null;
        const span = ymax - ymin;
        for (let j = 0; j <= N; j++) {
          const x = x0 + ((x1 - x0) * j) / N;
          const y = it.f(x);
          if (!Number.isFinite(y) || Math.abs(y - (prev ?? y)) > span * 1.5 || y > ymax + span * 2 || y < ymin - span * 2) {
            pen = false;
            prev = Number.isFinite(y) ? y : null;
            continue;
          }
          const [sx, sy] = S([x, y]);
          d += `${pen ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)} `;
          pen = true;
          prev = y;
        }
        out.push(<path key={key} d={d} {...strokeOf(it)} strokeWidth={it.bold ? 2.8 : 2} clipPath={`url(#${clip})`} />);
        if (it.label) {
          const lx = it.labelAt ?? x0 + (x1 - x0) * 0.85;
          const ly = it.f(lx);
          if (Number.isFinite(ly) && ly <= ymax && ly >= ymin) {
            const p = S([lx, ly]);
            // Off the curve: along its normal, on the upper side.
            const dx = (x1 - x0) / 200;
            const a = S([lx - dx, it.f(lx - dx)]);
            const b = S([lx + dx, it.f(lx + dx)]);
            let n: Pt2 = [b[1] - a[1], -(b[0] - a[0])];
            if (!Number.isFinite(n[0]) || !Number.isFinite(n[1]) || Math.hypot(n[0], n[1]) < 1e-9) n = [0.6, -1];
            if (n[1] > 0) n = [-n[0], -n[1]];
            labels.push(<Label key={`${key}l`} x={p[0]} y={p[1]} d={n} text={it.label} gap={13} accent={it.accent} />);
          }
        }
        break;
      }
      case "area": {
        const N = 160;
        const top: string[] = [];
        const bottom: string[] = [];
        const g = it.g ?? (() => 0);
        for (let j = 0; j <= N; j++) {
          const x = it.from + ((it.to - it.from) * j) / N;
          const a = S([x, it.f(x)]);
          const b = S([x, g(x)]);
          top.push(`${j ? "L" : "M"}${a[0].toFixed(1)} ${a[1].toFixed(1)}`);
          bottom.unshift(`L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
        }
        out.unshift(<path key={key} d={`${top.join(" ")} ${bottom.join(" ")} Z`} fill={ACCENT} fillOpacity={0.18} clipPath={`url(#${clip})`} />);
        break;
      }
    }
  });

  // ── point labels ──
  for (const [name, p] of Object.entries(named)) {
    if (name.startsWith("_")) continue;
    const sp = S(proj(p));
    const pos = f.labelPos?.[name];
    labels.push(<Label key={`pl${name}`} x={sp[0]} y={sp[1]} d={pos ? DIRS[pos] : away(sp)} text={name} />);
  }

  return (
    <svg
      viewBox={`0 0 ${W.toFixed(1)} ${HH.toFixed(1)}`}
      width={W}
      height={HH}
      className="h-auto max-w-full select-none overflow-visible"
      role="img"
      aria-label="Рисунок"
    >
      <defs>
        <clipPath id={clip}>
          <rect x={PAD - 2} y={PAD - 2} width={W - 2 * PAD + 4} height={HH - 2 * PAD + 4} />
        </clipPath>
      </defs>
      {out}
      {labels}
    </svg>
  );
}

function Arrow({ a, b, width, color = "currentColor", dash }: { a: Pt2; b: Pt2; width: number; color?: string; dash?: boolean }) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: Pt2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const hl = 8;
  const hw = 3.6;
  const base: Pt2 = [b[0] - u[0] * hl, b[1] - u[1] * hl];
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={base[0]} y2={base[1]} stroke={color} strokeWidth={width} strokeDasharray={dash ? "5 4" : undefined} />
      <path
        d={`M${b[0]} ${b[1]} L${base[0] - u[1] * hw} ${base[1] + u[0] * hw} L${base[0] + u[1] * hw} ${base[1] - u[0] * hw} Z`}
        fill={color}
      />
    </g>
  );
}

/* ───────────────────────── charts ───────────────────────── */

function ChartFrame({
  categories,
  yMin,
  yMax,
  yStep,
  yLabel,
  xLabel,
  height,
  legend,
  children,
}: {
  categories: string[];
  yMin: number;
  yMax: number;
  yStep: number;
  yLabel?: string;
  xLabel?: string;
  height?: number;
  legend?: string[];
  children: (geom: { x0: number; x1: number; y: (v: number) => number; band: number; cx: (i: number) => number }) => ReactNode;
}) {
  const H = height ?? 230;
  const top = (yLabel ? 26 : 12) + (legend?.length ? 22 : 0);
  const left = 44;
  const longest = Math.max(...categories.map((c) => c.length));
  // Turn labels sideways only when one doesn't fit its column (empty labels don't count).
  const rotate = longest * 6.2 > (MAX_W - left - 10) / categories.length - 4;
  const bottom = (rotate ? Math.min(70, 12 + longest * 5.5) : 28) + (xLabel ? 18 : 0);
  const W = MAX_W;
  const x0 = left;
  const x1 = W - 10;
  const y = (v: number) => top + (H - top - bottom) * (1 - (v - yMin) / (yMax - yMin));
  const band = (x1 - x0) / categories.length;
  const cx = (i: number) => x0 + band * (i + 0.5);
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax + 1e-9; v += yStep) ticks.push(Math.round(v * 1e6) / 1e6);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="h-auto max-w-full select-none" role="img" aria-label="Діаграма">
      {legend && legend.length > 0 && (
        <g>
          {legend.map((name, i) => {
            const lx = x0 + i * 150;
            return (
              <g key={name}>
                <rect x={lx} y={6} width={11} height={11} rx={2} fill={PALETTE[i % PALETTE.length]} />
                <text x={lx + 16} y={15.5} fontSize={12} fill="currentColor">
                  {name}
                </text>
              </g>
            );
          })}
        </g>
      )}
      {yLabel && (
        <text x={6} y={top - 10} fontSize={11.5} fill="currentColor" fillOpacity={0.75}>
          {yLabel}
        </text>
      )}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={v === yMin ? 0.5 : 0.12} />
          <text x={x0 - 6} y={y(v) + 3.5} textAnchor="end" fontSize={10.5} fill="currentColor" fillOpacity={0.75}>
            {fmt(v)}
          </text>
        </g>
      ))}
      {children({ x0, x1, y, band, cx })}
      {categories.map((c, i) =>
        rotate ? (
          <text
            key={i}
            x={cx(i)}
            y={y(yMin) + 12}
            fontSize={10.5}
            fill="currentColor"
            textAnchor="end"
            transform={`rotate(-40 ${cx(i)} ${y(yMin) + 12})`}
          >
            {c}
          </text>
        ) : (
          <text key={i} x={cx(i)} y={y(yMin) + 16} fontSize={11} fill="currentColor" textAnchor="middle">
            {c}
          </text>
        ),
      )}
      {xLabel && (
        <text x={(x0 + x1) / 2} y={H - 4} fontSize={11.5} fill="currentColor" fillOpacity={0.75} textAnchor="middle">
          {xLabel}
        </text>
      )}
    </svg>
  );
}

function range(series: { values: number[] }[], yMin?: number, yMax?: number, yStep?: number, zero = true) {
  const all = series.flatMap((s) => s.values);
  const lo = yMin ?? (zero ? Math.min(0, ...all) : Math.min(...all));
  const hiRaw = yMax ?? Math.max(...all);
  const step = yStep ?? niceStep(hiRaw - lo || 1);
  const hi = yMax ?? Math.ceil(hiRaw / step) * step;
  const loN = yMin ?? Math.floor(lo / step) * step;
  return { yMin: loN, yMax: hi === loN ? loN + step : hi, yStep: step };
}

function Bars({ f }: { f: BarsFigure }) {
  if (f.horizontal) return <HBars f={f} />;
  const r = range(f.series, f.yMin, f.yMax, f.yStep);
  const names = f.series.map((s) => s.name).filter(Boolean) as string[];
  return (
    <ChartFrame categories={f.categories} {...r} yLabel={f.yLabel} xLabel={f.xLabel} height={f.height} legend={names.length > 1 ? names : undefined}>
      {({ y, band, cx }) => {
        const n = f.series.length;
        const bw = Math.min(34, (band * 0.7) / n);
        return f.series.map((s, si) =>
          s.values.map((v, i) => {
            const x = cx(i) - (bw * n) / 2 + si * bw;
            const y0 = y(Math.max(r.yMin, 0));
            const yv = y(v);
            return (
              <g key={`${si}-${i}`}>
                <rect x={x + 1} y={Math.min(yv, y0)} width={bw - 2} height={Math.abs(y0 - yv)} rx={2} fill={PALETTE[si % PALETTE.length]} />
                {f.values && (
                  <text x={x + bw / 2} y={Math.min(yv, y0) - 4} fontSize={10.5} textAnchor="middle" fill="currentColor">
                    {fmt(v)}
                  </text>
                )}
              </g>
            );
          }),
        );
      }}
    </ChartFrame>
  );
}

function HBars({ f }: { f: BarsFigure }) {
  const r = range(f.series, f.yMin, f.yMax, f.yStep);
  const H = f.height ?? Math.max(140, f.categories.length * 30 + 40);
  const left = Math.min(170, 14 + Math.max(...f.categories.map((c) => c.length)) * 6.4);
  const W = MAX_W;
  const x = (v: number) => left + (W - left - 16) * ((v - r.yMin) / (r.yMax - r.yMin));
  const top = f.yLabel ? 22 : 8;
  const band = (H - top - 24) / f.categories.length;
  const ticks: number[] = [];
  for (let v = r.yMin; v <= r.yMax + 1e-9; v += r.yStep) ticks.push(Math.round(v * 1e6) / 1e6);
  const s = f.series[0];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="h-auto max-w-full select-none" role="img" aria-label="Діаграма">
      {f.yLabel && (
        <text x={left} y={13} fontSize={11.5} fill="currentColor" fillOpacity={0.75}>
          {f.yLabel}
        </text>
      )}
      {ticks.map((v) => (
        <g key={v}>
          <line x1={x(v)} x2={x(v)} y1={top} y2={H - 24} stroke="currentColor" strokeOpacity={v === r.yMin ? 0.5 : 0.12} />
          <text x={x(v)} y={H - 10} fontSize={10.5} textAnchor="middle" fill="currentColor" fillOpacity={0.75}>
            {fmt(v)}
          </text>
        </g>
      ))}
      {f.categories.map((c, i) => {
        const cy = top + band * (i + 0.5);
        const v = s.values[i];
        return (
          <g key={i}>
            <text x={left - 6} y={cy + 4} fontSize={11} textAnchor="end" fill="currentColor">
              {c}
            </text>
            <rect x={x(r.yMin)} y={cy - band * 0.32} width={x(v) - x(r.yMin)} height={band * 0.64} rx={2} fill={PALETTE[0]} />
            {f.values && (
              <text x={x(v) + 4} y={cy + 4} fontSize={10.5} fill="currentColor">
                {fmt(v)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Lines({ f }: { f: LinesFigure }) {
  const r = range(f.series, f.yMin, f.yMax, f.yStep, false);
  const names = f.series.map((s) => s.name).filter(Boolean) as string[];
  return (
    <ChartFrame categories={f.categories} {...r} yLabel={f.yLabel} xLabel={f.xLabel} height={f.height} legend={names.length ? names : undefined}>
      {({ y, cx }) =>
        f.series.map((s, si) => {
          const col = PALETTE[si % PALETTE.length];
          const d = s.values.map((v, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
          return (
            <g key={si}>
              <path d={d} fill="none" stroke={col} strokeWidth={2.2} strokeLinejoin="round" />
              {s.values.map((v, i) => (
                <g key={i}>
                  <circle cx={cx(i)} cy={y(v)} r={3.2} fill={col} />
                  {f.values && (
                    <text x={cx(i)} y={y(v) - 7} fontSize={10.5} textAnchor="middle" fill="currentColor" style={HALO}>
                      {fmt(v)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })
      }
    </ChartFrame>
  );
}

function Pie({ f }: { f: PieFigure }) {
  const H = f.height ?? 200;
  const R = H / 2 - 12;
  const cx = R + 12;
  const cy = H / 2;
  const total = f.parts.reduce((a, p) => a + p.value, 0) || 1;
  const W = Math.min(MAX_W, cx + R + 24 + Math.max(...f.parts.map((p) => p.label.length)) * 7 + 60);
  // Start angle of each slice: clockwise from 12 o'clock.
  const starts = f.parts.map((_, i) => -Math.PI / 2 + (f.parts.slice(0, i).reduce((a, p) => a + p.value, 0) / total) * Math.PI * 2);
  const slices = f.parts.map((p, i) => {
    const a0 = starts[i];
    const a1 = a0 + (p.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const d =
      f.parts.length === 1
        ? `M${cx} ${cy - R} A${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R} Z`
        : `M${cx} ${cy} L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`;
    return <path key={i} d={d} fill={PALETTE[i % PALETTE.length]} stroke="var(--card)" strokeWidth={1.5} />;
  });
  const lx = cx + R + 22;
  const rowH = Math.min(22, (H - 16) / f.parts.length);
  const ly0 = cy - (rowH * f.parts.length) / 2 + rowH / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="h-auto max-w-full select-none" role="img" aria-label="Кругова діаграма">
      {slices}
      {f.parts.map((p, i) => (
        <g key={i}>
          <rect x={lx} y={ly0 + i * rowH - 6} width={11} height={11} rx={2} fill={PALETTE[i % PALETTE.length]} />
          <text x={lx + 17} y={ly0 + i * rowH + 3.5} fontSize={12} fill="currentColor">
            {p.label}
            {f.percent ? ` — ${fmt((p.value / total) * 100)} %` : ""}
          </text>
        </g>
      ))}
    </svg>
  );
}
