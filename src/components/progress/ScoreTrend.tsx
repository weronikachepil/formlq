"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { TestResult } from "@/lib/tests";
import { scoreTrend, trendModes, trendStats, type TrendMode } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { SectionLabel } from "@/components/ui/section-label";

const MODE_LABEL: Record<TrendMode, string> = { nmt: "Бал НМТ", pct: "% балів" };
/** Whole scale, so a small step doesn't look like a leap. */
const DOMAIN: Record<TrendMode, [number, number]> = { nmt: [100, 200], pct: [0, 100] };
const TICKS: Record<TrendMode, number[]> = { nmt: [100, 150, 200], pct: [0, 50, 100] };

const H = 200;
const PAD = { top: 16, right: 36, bottom: 26, left: 34 };
/** Past this many attempts the dots crowd the line: only the hovered and the last one are drawn. */
const MAX_DOTS = 40;

const fmtDay = (ms: number) => new Date(ms).toLocaleDateString("uk", { day: "numeric", month: "short" });
const fmtValue = (v: number, mode: TrendMode) => (mode === "pct" ? `${v}%` : String(v));

/** Score over the attempts, oldest → newest; NMT by default, percent when NMT has under two. */
export function ScoreTrend({ results }: { results: TestResult[] }) {
  const router = useRouter();
  const modes = useMemo(() => trendModes(results), [results]);
  const [picked, setPicked] = useState<TrendMode | null>(null);
  const mode = picked && modes.includes(picked) ? picked : modes[0];
  const points = useMemo(() => (mode ? scoreTrend(results, mode) : []), [results, mode]);
  const stats = useMemo(() => trendStats(points), [points]);

  const boxRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);
  const [hover, setHover] = useState<number | null>(null);
  /** Touch: the first tap shows an attempt, a second tap on the same one opens it. */
  const tap = useRef<{ touch: boolean; shown: number | null }>({ touch: false, shown: null });

  if (!mode) {
    return (
      <section className="rounded-[18px] bg-card p-5 sm:p-6 space-y-2">
        <SectionLabel>Динаміка балу</SectionLabel>
        <p className="text-sm text-muted-foreground">Графік зʼявиться після двох пройдених тестів.</p>
      </section>
    );
  }

  const [lo, hi] = DOMAIN[mode];
  const innerW = Math.max(0, w - PAD.left - PAD.right);
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => PAD.top + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * innerH;
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join("");
  const last = points.length - 1;
  const active = hover === null ? null : points[hover];

  function nearest(clientX: number, svg: SVGSVGElement) {
    const left = svg.getBoundingClientRect().left;
    const t = (clientX - left - PAD.left) / (innerW || 1);
    return Math.max(0, Math.min(last, Math.round(t * last)));
  }

  function onKey(e: React.KeyboardEvent) {
    const cur = hover ?? last;
    if (e.key === "ArrowLeft") setHover(Math.max(0, cur - 1));
    else if (e.key === "ArrowRight") setHover(Math.min(last, cur + 1));
    else if (e.key === "Home") setHover(0);
    else if (e.key === "End") setHover(last);
    else if (e.key === "Enter" && hover !== null) router.push(`/dashboard/results/${points[hover].resultId}`);
    else return;
    e.preventDefault();
  }

  const change = stats.change;
  const ChangeIcon = change === null || change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <section className="rounded-[18px] bg-card p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionLabel>Динаміка балу</SectionLabel>
        {modes.length > 1 && (
          <div role="radiogroup" aria-label="Що показати" className="inline-flex rounded-[12px] bg-muted p-0.5">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={m === mode}
                onClick={() => {
                  setPicked(m);
                  setHover(null);
                }}
                className={cn(
                  "h-8 px-3 rounded-[10px] text-xs font-semibold transition-colors",
                  m === mode ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Tile label="Остання" value={fmtValue(stats.last!, mode)} />
        <Tile label="Найкраща" value={fmtValue(stats.best!, mode)} />
        <Tile label="Середня" value={fmtValue(stats.average!, mode)} />
        <div className="rounded-[12px] bg-muted/70 px-3 py-2.5 min-w-0">
          <p className="truncate text-xs text-muted-foreground">Від першої спроби</p>
          <p
            className={cn(
              "font-heading text-xl font-bold flex items-center gap-1 tabular-nums",
              change !== null && change > 0 && "text-green-600 dark:text-green-400",
              change !== null && change < 0 && "text-red-600 dark:text-red-400",
            )}
          >
            <ChangeIcon size={18} aria-hidden />
            {change === null ? "—" : `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change)}${mode === "pct" ? " п.п." : ""}`}
          </p>
        </div>
      </div>

      <div ref={boxRef} className="relative">
        {w > 0 && (
          <svg
            width={w}
            height={H}
            className="block touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[12px]"
            tabIndex={0}
            role="group"
            aria-label={`${MODE_LABEL[mode]} за ${points.length} спроб: від ${fmtValue(points[0].value, mode)} до ${fmtValue(points[last].value, mode)}. Стрілки — переглянути спроби, Enter — відкрити.`}
            onPointerMove={(e) => setHover(nearest(e.clientX, e.currentTarget))}
            onPointerDown={(e) => {
              tap.current = { touch: e.pointerType !== "mouse", shown: hover };
              setHover(nearest(e.clientX, e.currentTarget));
            }}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
            onClick={(e) => {
              if (e.detail === 0) return; // keyboard «click» is handled by Enter
              const i = nearest(e.clientX, e.currentTarget);
              if (tap.current.touch && tap.current.shown !== i) return;
              router.push(`/dashboard/results/${points[i].resultId}`);
            }}
            onFocus={() => setHover((h) => h ?? last)}
            onBlur={() => setHover(null)}
            onKeyDown={onKey}
            style={{ cursor: "pointer" }}
          >
            {TICKS[mode].map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={w - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                  {fmtValue(t, mode)}
                </text>
              </g>
            ))}
            <text x={x(0)} y={H - 6} textAnchor="start" className="fill-muted-foreground text-[11px]">
              {fmtDay(points[0].ms)}
            </text>
            {last > 0 && (
              <text x={x(last)} y={H - 6} textAnchor="end" className="fill-muted-foreground text-[11px]">
                {fmtDay(points[last].ms)}
              </text>
            )}

            {active && hover !== null && (
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--muted-foreground)" strokeWidth={1} />
            )}
            <path d={path} fill="none" stroke="var(--foreground)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) =>
              points.length <= MAX_DOTS || i === last || i === hover ? (
                <circle
                  key={p.resultId}
                  cx={x(i)}
                  cy={y(p.value)}
                  r={i === hover ? 6 : 4}
                  fill="var(--foreground)"
                  stroke="var(--card)"
                  strokeWidth={2}
                />
              ) : null,
            )}
            {/* Direct label on the newest point: the one number the trend is about. */}
            {hover !== last && (
              <text
                x={x(last) + 9}
                y={y(points[last].value)}
                dy="0.32em"
                className="fill-foreground text-[12px] font-semibold tabular-nums"
              >
                {fmtValue(points[last].value, mode)}
              </text>
            )}
          </svg>
        )}

        {active && hover !== null && (
          <div
            className="pointer-events-none absolute z-10 rounded-[12px] border border-border bg-popover px-3 py-2 text-xs shadow-lg"
            style={{
              left: Math.min(Math.max(x(hover), 80), w - 80),
              top: Math.max(0, y(active.value) - 64),
              transform: "translateX(-50%)",
            }}
          >
            <p className="font-heading text-base font-bold tabular-nums leading-tight">{fmtValue(active.value, mode)}</p>
            <p className="max-w-[180px] truncate text-muted-foreground">{active.title}</p>
            <p className="text-muted-foreground">{fmtDay(active.ms)}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[12px] bg-muted/70 px-3 py-2.5 min-w-0">
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className="font-heading text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}
