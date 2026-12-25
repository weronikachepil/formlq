import { isExamFailed, type TestResult } from "@/lib/tests";
import type { Homework } from "@/lib/tutor";
import { isHomeworkOverdue, taskScorePct } from "@/lib/homework-status";

/** How the score trend is measured: the НМТ 100–200 scale, or the share of points earned. */
export type TrendMode = "nmt" | "pct";

export interface TrendPoint {
  resultId: string;
  title: string;
  ms: number;
  value: number;
}

/**
 * The student's attempts, oldest first, as one number each. НМТ: counted attempts only (below the
 * threshold the scale's 100 means nothing). Percent: every attempt, points earned of the maximum.
 */
export function scoreTrend(results: TestResult[], mode: TrendMode): TrendPoint[] {
  return results
    .filter((r) => r.completedAt)
    .filter((r) =>
      mode === "nmt" ? (r.scaleType ?? "nmt") === "nmt" && !isExamFailed(r.rawScore, "nmt") : r.maxRaw > 0,
    )
    .map((r) => ({
      resultId: r.id,
      title: r.testTitle,
      ms: r.completedAt!.toMillis(),
      value: mode === "nmt" ? r.nmtScore : Math.round((r.rawScore / r.maxRaw) * 100),
    }))
    .sort((a, b) => a.ms - b.ms);
}

/** A trend needs two points; НМТ is the default when it has them. */
export function trendModes(results: TestResult[]): TrendMode[] {
  return (["nmt", "pct"] as const).filter((m) => scoreTrend(results, m).length >= 2);
}

const mean = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);

export function trendStats(points: TrendPoint[]) {
  const values = points.map((p) => p.value);
  return {
    last: values.at(-1) ?? null,
    best: values.length ? Math.max(...values) : null,
    average: values.length ? mean(values) : null,
    /** Last attempt against the first one. */
    change: values.length >= 2 ? values.at(-1)! - values[0] : null,
  };
}

/** Homework split for the discipline bar, in the bar's order: done parts first, then not done. */
export interface HomeworkDiscipline {
  onTime: number;
  late: number;
  active: number;
  overdue: number;
  total: number;
  /** Average share of points on finished homework, %; null when none is scored yet. */
  averagePct: number | null;
}

/**
 * On time = finished no later than the deadline (or no deadline). The finish time is the result's
 * `completedAt`; homework whose result can't be read counts as on time rather than blaming the student.
 */
export function homeworkDiscipline(list: Homework[], results: TestResult[], now: number): HomeworkDiscipline {
  const byId = new Map(results.map((r) => [r.id, r]));
  const d: HomeworkDiscipline = { onTime: 0, late: 0, active: 0, overdue: 0, total: list.length, averagePct: null };
  const pcts: number[] = [];
  for (const hw of list) {
    if (hw.status !== "completed") {
      if (isHomeworkOverdue(hw, now)) d.overdue++;
      else d.active++;
      continue;
    }
    const r = hw.resultId ? byId.get(hw.resultId) : undefined;
    // A written task is handed in on «Здати»; a test when its attempt is saved.
    const done =
      hw.submission?.submittedAt?.toMillis() ?? hw.practiceResult?.finishedAt?.toMillis() ?? r?.completedAt?.toMillis();
    const due = hw.dueAt?.toMillis();
    if (done !== undefined && due !== undefined && done > due) d.late++;
    else d.onTime++;
    if (r && r.maxRaw > 0) pcts.push((r.rawScore / r.maxRaw) * 100);
    if (hw.practiceResult?.total) pcts.push((hw.practiceResult.correct / hw.practiceResult.total) * 100);
    const taskPct = taskScorePct(hw);
    if (taskPct !== null) pcts.push(taskPct);
  }
  d.averagePct = pcts.length ? mean(pcts) : null;
  return d;
}
