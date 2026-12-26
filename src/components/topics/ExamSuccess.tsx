"use client";

import Link from "next/link";
import { ArrowUpRight, Gauge, Target } from "lucide-react";
import { accuracy, forecast, MAX_TEST_POINTS } from "@/lib/nmt-forecast";
import { nmtTopic } from "@/lib/nmt-topics";
import type { ProgressMap } from "@/lib/topic-progress";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Answers needed before the forecast means anything. */
const MIN_ANSWERS = 15;
const ANSWER_FORMS: [string, string, string] = ["відповідь", "відповіді", "відповідей"];
const TASK_FORMS: [string, string, string] = ["задачу", "задачі", "задач"];

const level = (k: number) => (k >= 0.8 ? "high" : k >= 0.5 ? "mid" : "low");
const BAR = { low: "bg-amber-500", mid: "bg-blue-500", high: "bg-green-500" } as const;
const TEXT = {
  low: "text-amber-700 dark:text-amber-300",
  mid: "text-blue-700 dark:text-blue-300",
  high: "text-green-700 dark:text-green-400",
} as const;

const pct = (c: number, a: number) => Math.round((c / a) * 100);
const num = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");

/**
 * "Success" on the НМТ prep page: a score forecast and accuracy by program section.
 * `ofStudent`: a tutor looking at a student's progress (the copy speaks about the student).
 */
export function ExamSuccess({ progress, ofStudent = false }: { progress: ProgressMap; ofStudent?: boolean }) {
  const f = forecast(progress);
  const acc = accuracy(progress);
  const enough = f.answered >= MIN_ANSWERS;
  const gains = f.gains.slice(0, 3);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="flex min-w-0 flex-col rounded-[18px] bg-card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Gauge size={16} /> Якби НМТ був сьогодні
        </h2>
        {enough ? (
          <>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="font-heading text-4xl font-bold tabular-nums">{f.score ?? "<100"}</span>
              <span className="text-sm text-muted-foreground">з 200</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {f.score === null
                ? "Поки нижче порогу: менше 5 тестових балів."
                : `Тестових балів ≈ ${num(f.testPoints)} з ${MAX_TEST_POINTS}`}{" "}
              · за {pluralize(f.answered, ANSWER_FORMS)}
            </p>
          </>
        ) : (
          <>
            <p className="mt-2 font-heading text-4xl font-bold text-muted-foreground/50">—</p>
            <p className="text-sm text-muted-foreground">
              {ofStudent ? "Учню треба розв'язати ще" : "Розв'яжіть ще"} {pluralize(MIN_ANSWERS - f.answered, TASK_FORMS)} — і тут
              з&apos;явиться прогноз балу.
            </p>
            <span className="mt-2 h-1.5 w-full max-w-60 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-foreground/60" style={{ width: `${(f.answered / MIN_ANSWERS) * 100}%` }} />
            </span>
          </>
        )}

        {gains.length > 0 && (
          <div className="mt-5 border-t border-border/60 pt-4">
            <p className="text-xs font-semibold text-muted-foreground">Найбільше балів додадуть</p>
            <ul className="mt-2 space-y-1">
              {gains.map((g) => {
                const t = nmtTopic(g.topicId);
                if (!t) return null;
                return (
                  <li key={g.topicId}>
                    <Link
                      href={`/dashboard/topics/${g.topicId}`}
                      className="group -mx-2 flex items-center gap-3 rounded-[8px] px-2 py-1.5 hover:bg-muted/50"
                    >
                      <Target size={14} className="shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.name}</span>
                      <span className="shrink-0 rounded-[6px] bg-green-500/10 px-1.5 py-0.5 text-xs font-semibold text-green-700 tabular-nums dark:text-green-400">
                        {enough && g.scoreGain > 0 ? `+${g.scoreGain}` : `+${num(g.points)} ${pointsWord(Math.round(g.points * 10) / 10)}`}
                      </span>
                      <ArrowUpRight size={14} className="shrink-0 text-muted-foreground/50 group-hover:text-foreground" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <p className="mt-auto pt-4 text-[11px] leading-snug text-muted-foreground">
          Оцінка за {ofStudent ? "точністю учня" : "вашою точністю"} в кожній темі та структурою НМТ-2026, переведена за офіційною таблицею 100–200.
        </p>
      </section>

      <section className="min-w-0 rounded-[18px] bg-card p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-muted-foreground">Успішність</h2>
        {acc.overall.answered ? (
          <p className="mt-2 flex items-baseline gap-2">
            <span className={cn("font-heading text-4xl font-bold tabular-nums", TEXT[level(acc.overall.correct / acc.overall.answered)])}>
              {pct(acc.overall.correct, acc.overall.answered)}%
            </span>
            <span className="text-sm text-muted-foreground">
              правильних з {pluralize(acc.overall.answered, ANSWER_FORMS)}
            </span>
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Тут буде частка правильних відповідей — загалом і по розділах.</p>
        )}
        <ul className="mt-4 space-y-2.5">
          {acc.sections.map((s) => {
            const k = s.answered ? s.correct / s.answered : 0;
            return (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_3rem] items-center gap-3 text-sm">
                <span className="truncate">{s.name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  {s.answered > 0 && <span className={cn("block h-full rounded-full", BAR[level(k)])} style={{ width: `${Math.max(4, k * 100)}%` }} />}
                </span>
                <span
                  className={cn("text-right text-xs font-semibold tabular-nums", s.answered ? TEXT[level(k)] : "text-muted-foreground")}
                  title={s.answered ? `${s.correct} з ${s.answered}` : "Ще не розв'язували"}
                >
                  {s.answered ? `${pct(s.correct, s.answered)}%` : "—"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** «бал» for test points: fractions take «бала» (2,5 бала), whole numbers the usual forms. */
function pointsWord(n: number): string {
  if (!Number.isInteger(n)) return "бала";
  const d = n % 10, dd = n % 100;
  if (d === 1 && dd !== 11) return "бал";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "бали";
  return "балів";
}
