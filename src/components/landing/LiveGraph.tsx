"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

/*
 * The hero's live graph: a visitor types a function and sees it plotted with its
 * zeros, extrema and y-intercept, the way the board does it. Presets are plain JS so
 * the first paint needs no parser; anything typed by hand goes through the board's
 * own parser (mathjs), loaded only on the first edit so the landing stays light.
 */

type RealFn = (x: number) => number;

// Board coordinates: origin at (200, 260) in a 500×440 viewBox, 1 unit = 50px.
const W = 500;
const H = 440;
const O = { x: 200, y: 260 };
const U = 50;
const X0 = -O.x / U;
const X1 = (W - O.x) / U;
const Y_TOP = O.y / U;
const Y_BOT = -(H - O.y) / U;
const sx = (x: number) => O.x + x * U;
const sy = (y: number) => O.y - y * U;

const PRESETS: { label: string; f: RealFn }[] = [
  { label: "x² − 4x + 3", f: (x) => x * x - 4 * x + 3 },
  { label: "x³ − 3x", f: (x) => x ** 3 - 3 * x },
  { label: "2sin(x)", f: (x) => 2 * Math.sin(x) },
  { label: "|x − 2| − 1", f: (x) => Math.abs(x - 2) - 1 },
  { label: "1/x", f: (x) => 1 / x },
];

const BAD_FORMULA = "Не вдалося прочитати формулу. Спробуйте, наприклад, x^2 − 1";

interface Pt { x: number; y: number }
interface Analysis { path: string; zeros: number[]; maxima: Pt[]; minima: Pt[]; yInt: number | null }

const finite = (y: number) => Number.isFinite(y) && Math.abs(y) < 1e6;

function bisect(f: RealFn, a: number, b: number): number {
  let fa = f(a);
  for (let i = 0; i < 50; i++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (fa * fm <= 0) b = m;
    else { a = m; fa = fm; }
  }
  return (a + b) / 2;
}

/** Golden-section search for a local extremum inside [a, b]. */
function refine(f: RealFn, a: number, b: number, isMax: boolean): Pt {
  for (let i = 0; i < 60; i++) {
    const d = b - a;
    const x1 = a + 0.382 * d;
    const x2 = b - 0.382 * d;
    if (isMax ? f(x1) < f(x2) : f(x1) > f(x2)) a = x1;
    else b = x2;
  }
  const x = (a + b) / 2;
  return { x, y: f(x) };
}

function analyze(f: RealFn): Analysis {
  const N = 600;
  const xs = Array.from({ length: N + 1 }, (_, i) => X0 + ((X1 - X0) * i) / N);
  const ys = xs.map((x) => {
    const y = f(x);
    return finite(y) ? y : NaN;
  });

  // Curve: break at gaps and at asymptote-sized jumps; clamp far-off values so the
  // path stays small (the card clips it anyway).
  let path = "";
  let pen = false;
  for (let i = 0; i <= N; i++) {
    const y = ys[i];
    if (Number.isNaN(y) || (i > 0 && Math.abs(y - ys[i - 1]) > 4)) {
      pen = false;
      if (Number.isNaN(y)) continue;
    }
    const cy = Math.max(Y_BOT - 2, Math.min(Y_TOP + 2, y));
    path += `${pen ? "L" : "M"}${sx(xs[i]).toFixed(1)} ${sy(cy).toFixed(1)}`;
    pen = true;
  }

  const zeros: number[] = [];
  const addZero = (z: number) => {
    if (!zeros.some((q) => Math.abs(q - z) < 1e-3)) zeros.push(Math.abs(z) < 1e-9 ? 0 : z);
  };
  const maxima: Pt[] = [];
  const minima: Pt[] = [];

  for (let i = 0; i < N; i++) {
    const a = ys[i], b = ys[i + 1];
    if (Number.isNaN(a) || Number.isNaN(b) || Math.abs(b - a) > 2) continue;
    if (a === 0) addZero(xs[i]);
    else if (a * b < 0) addZero(bisect(f, xs[i], xs[i + 1]));
  }
  for (let i = 1; i < N; i++) {
    const a = ys[i - 1], m = ys[i], b = ys[i + 1];
    if ([a, m, b].some(Number.isNaN) || Math.abs(b - a) > 2) continue;
    if (m > a && m > b) maxima.push(refine(f, xs[i - 1], xs[i + 1], true));
    if (m < a && m < b) minima.push(refine(f, xs[i - 1], xs[i + 1], false));
  }
  // A curve that only touches the axis (x², |x|) has an extremum at y = 0 but no sign change.
  for (const p of [...maxima, ...minima]) if (Math.abs(p.y) < 1e-7) addZero(p.x);
  zeros.sort((p, q) => p - q);

  const y0 = f(0);
  const yInt = finite(y0) && y0 <= Y_TOP && y0 >= Y_BOT ? y0 : null;
  return { path, zeros, maxima, minima, yInt };
}

/** 1.5 → «1,5», −2 → «−2»: Ukrainian decimal comma and a real minus sign. */
function fmt(n: number): string {
  const r = Math.round(n * 100) / 100;
  return (Object.is(r, -0) ? "0" : String(r)).replace("-", "−").replace(".", ",");
}
const pt = (p: Pt) => `(${fmt(p.x)}; ${fmt(p.y)})`;

function listUk(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} і ${items[items.length - 1]}`;
}

function summarize({ zeros, maxima, minima }: Analysis): string {
  const parts: string[] = [];
  if (!zeros.length) parts.push("Нулів немає");
  else if (zeros.length > 4) parts.push(`Нулів на екрані: ${zeros.length}`);
  else parts.push(`${zeros.length === 1 ? "Нуль" : "Нулі"}: ${listUk(zeros.map(fmt))}`);
  const ext = [...maxima.map((p) => `макс ${pt(p)}`), ...minima.map((p) => `мін ${pt(p)}`)];
  if (ext.length > 2) parts.push(`екстремумів: ${ext.length}`);
  else parts.push(...ext);
  return parts.join(" · ");
}

interface Marker { key: string; x: number; y: number; label: string; below: boolean }

function markers(a: Analysis): Marker[] {
  const inView = (p: Pt) => p.x > X0 + 0.1 && p.x < X1 - 0.1 && p.y < Y_TOP - 0.1 && p.y > Y_BOT + 0.1;
  const out: Marker[] = [];
  const push = (m: Marker) => {
    if (inView(m) && !out.some((o) => Math.hypot(o.x - m.x, o.y - m.y) < 0.15)) out.push(m);
  };
  a.maxima.forEach((p, i) => push({ key: `max${i}`, ...p, label: pt(p), below: false }));
  a.minima.forEach((p, i) => push({ key: `min${i}`, ...p, label: pt(p), below: true }));
  a.zeros.forEach((z, i) => push({ key: `z${i}`, x: z, y: 0, label: fmt(z), below: true }));
  if (a.yInt !== null) push({ key: "y0", x: 0, y: a.yInt, label: pt({ x: 0, y: a.yInt }), below: false });
  return out.slice(0, 8);
}

type Parser = typeof import("@/lib/board/engine/graph").parseLine;
let parserPromise: Promise<Parser> | null = null;
const loadParser = () => (parserPromise ??= import("@/lib/board/engine/graph").then((m) => m.parseLine));

async function compileTyped(text: string): Promise<RealFn | string> {
  const parseLine = await loadParser();
  const res = parseLine(text);
  if (res.kind !== "fn") return BAD_FORMULA;
  if (res.params.length) return `Тут працює лише змінна x. Параметри (${res.params.join(", ")}) — на справжній дошці`;
  const fn = res.f;
  const f: RealFn = (x) => {
    try {
      const r: unknown = fn.evaluate({ x });
      return typeof r === "number" ? r : NaN;
    } catch {
      return NaN;
    }
  };
  // Reject input that is undefined everywhere on screen (e.g. a typo that parses as a symbol).
  return [-3, -1, 0.5, 2, 4.5].some((x) => Number.isFinite(f(x))) ? f : BAD_FORMULA;
}

export function LiveGraph() {
  const inputId = useId();
  const clipId = `${useId()}-clip`;
  const gridId = `${useId()}-grid`;
  const [text, setText] = useState(PRESETS[0].label);
  const [fn, setFn] = useState<{ f: RealFn; key: string }>({ f: PRESETS[0].f, key: PRESETS[0].label });
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(next: string) {
    setText(next);
    clearTimeout(timer.current);
    const id = ++request.current;
    const preset = PRESETS.find((p) => p.label === next);
    if (preset) {
      setFn({ f: preset.f, key: preset.label });
      setError(null);
      return;
    }
    if (!next.trim()) {
      setError("Введіть формулу, наприклад x^2 − 1");
      return;
    }
    // Wait for a pause in typing so half-typed input doesn't flash an error.
    timer.current = setTimeout(() => {
      compileTyped(next).then(
        (res) => {
          if (id !== request.current) return;
          if (typeof res === "string") setError(res);
          else { setFn({ f: res, key: next }); setError(null); }
        },
        () => { if (id === request.current) setError("Не вдалося завантажити. Перевірте з'єднання"); },
      );
    }, 300);
  }

  const analysis = useMemo(() => analyze(fn.f), [fn]);
  const summary = summarize(analysis);
  const marks = markers(analysis);

  return (
    <div className="lg-shell">
      <div className="card live-graph">
        <div className="lg-presets" role="group" aria-label="Приклади функцій">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="lg-chip"
              aria-pressed={text === p.label}
              onClick={() => update(p.label)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <svg
          className={error ? "paper stale" : "paper"}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={`Графік функції y = ${fn.key}. ${summary}`}
        >
          <defs>
            <pattern id={gridId} width="25" height="25" patternUnits="userSpaceOnUse" x={O.x} y={O.y}>
              <path d="M25 0H0V25" fill="none" stroke="#14262a" strokeOpacity=".07" strokeWidth="1" />
            </pattern>
            <clipPath id={clipId}><rect width={W} height={H} /></clipPath>
          </defs>
          <rect width={W} height={H} fill={`url(#${gridId})`} />

          <g stroke="#14262a" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <path d={`M8 ${O.y}H492M486 ${O.y - 5}l6 5-6 5`} />
            <path d={`M${O.x} ${H - 8}V12M${O.x - 5} 18l5-6 5 6`} />
          </g>
          <g className="lg-axis">
            <text x="488" y={O.y + 20} textAnchor="end">x</text>
            <text x={O.x + 10} y="22">y</text>
            {/* Skip ticks where a marker label already names the point on the axis. */}
            {[-3, -2, -1, 1, 2, 3, 4, 5].filter((n) => !marks.some((m) => Math.abs(m.x - n) < 0.4 && Math.abs(m.y) < 0.6)).map((n) => (
              <text key={n} className="tick" x={sx(n)} y={O.y + 16} textAnchor="middle">{fmt(n)}</text>
            ))}
          </g>

          <g clipPath={`url(#${clipId})`}>
            <path
              key={fn.key}
              className="lg-curve"
              d={analysis.path}
              pathLength={1}
              fill="none"
              stroke="#e0457b"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {marks.map((m) => (
              <g key={`${fn.key}-${m.key}`} className="lg-mark">
                <circle cx={sx(m.x)} cy={sy(m.y)} r="5" fill="#fff" stroke="#e0457b" strokeWidth="2.5" />
                <text
                  className="lg-label"
                  x={sx(m.x) + (sx(m.x) > 420 ? -8 : 8)}
                  y={sy(m.y) + (m.below ? 22 : -12)}
                  textAnchor={sx(m.x) > 420 ? "end" : "start"}
                >
                  {m.label}
                </text>
              </g>
            ))}
          </g>
        </svg>

        <div className="lg-panel">
          <label className="lg-field" htmlFor={inputId}>
            <i className="swatch" aria-hidden="true" />
            <span className="lg-y">y =</span>
            <input
              id={inputId}
              value={text}
              onChange={(e) => update(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              inputMode="text"
              aria-invalid={!!error}
              aria-describedby={`${inputId}-out`}
            />
          </label>
          <p id={`${inputId}-out`} className={error ? "lg-out err" : "lg-out"} role="status">
            {error ?? summary}
          </p>
        </div>
      </div>
    </div>
  );
}
