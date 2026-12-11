import { isExamFailed, type TestResult } from "@/lib/tests";
import type { Homework } from "@/lib/tutor";
import { isHomeworkOverdue } from "@/lib/homework-status";
import { homeworkDiscipline, scoreTrend, trendStats } from "@/lib/progress";
import { buildXlsx, type Cell, type Sheet } from "@/lib/xlsx";

const day = (ms: number | undefined) => (ms === undefined ? "" : new Date(ms).toLocaleDateString("uk-UA"));
const dayTime = (ms: number | undefined) =>
  ms === undefined
    ? ""
    : new Date(ms).toLocaleString("uk-UA", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const pct = (r: TestResult) => (r.maxRaw > 0 ? Math.round((r.rawScore / r.maxRaw) * 100) : null);
const minutes = (s: number) => (s ? Math.max(1, Math.round(s / 60)) : null);
const signed = (n: number | null) => (n === null ? "—" : n > 0 ? `+${n}` : String(n));

/** The НМТ score as parents should read it: a number, or why there isn't one. */
function nmtCell(r: TestResult): Cell {
  if ((r.scaleType ?? "nmt") !== "nmt") return "—";
  return isExamFailed(r.rawScore, "nmt") ? "не зараховано (менше 5 балів)" : r.nmtScore;
}

function homeworkState(hw: Homework, r: TestResult | undefined, now: number): string {
  if (hw.status === "completed") {
    const done = r?.completedAt?.toMillis();
    const due = hw.dueAt?.toMillis();
    return done !== undefined && due !== undefined && done > due ? "здано із запізненням" : "здано вчасно";
  }
  if (isHomeworkOverdue(hw, now)) return "прострочено";
  return hw.status === "in_progress" ? "розпочато" : "ще не розпочато";
}

/** Workbook for parents: a one-screen summary, then every attempt and every homework. */
export function progressWorkbook(studentName: string, results: TestResult[], homework: Homework[], now: number): Blob {
  const nmt = trendStats(scoreTrend(results, "nmt"));
  const d = homeworkDiscipline(homework, results, now);
  const byId = new Map(results.map((r) => [r.id, r]));

  const summary: Cell[][] = [
    ["Звіт про успішність", ""],
    ["Учень", studentName],
    ["Дата звіту", day(now)],
    ["", ""],
    ["ТЕСТИ", ""],
    ["Спроб", results.length],
    ["Різних тестів", new Set(results.map((r) => r.testId)).size],
    ["Останній бал НМТ", nmt.last ?? "—"],
    ["Найкращий бал НМТ", nmt.best ?? "—"],
    ["Середній бал НМТ", nmt.average ?? "—"],
    ["Зміна від першої спроби", signed(nmt.change)],
  ];
  if (homework.length) {
    summary.push(
      ["", ""],
      ["ДОМАШНІ ЗАВДАННЯ", ""],
      ["Усього", d.total],
      ["Здано вчасно", d.onTime],
      ["Здано із запізненням", d.late],
      ["В роботі", d.active],
      ["Прострочено", d.overdue],
      ["Середній результат, %", d.averagePct ?? "—"],
    );
  }
  summary.push(["", ""], ["Бал НМТ — за шкалою 100–200; спроби з менш ніж 5 тестовими балами не зараховуються.", ""]);
  // One reading column: as text, numbers line up on the left with the words above them.
  const summaryRows = summary.map(([k, v]) => [k, v === null || v === undefined ? "" : String(v)]);

  const tests: Cell[][] = [
    ["Дата", "Тест", "Бал НМТ", "Тестові бали", "Максимум", "% балів", "Час, хв", "Домашнє"],
    ...[...results]
      .sort((a, b) => (b.completedAt?.toMillis() ?? 0) - (a.completedAt?.toMillis() ?? 0))
      .map((r) => [
        dayTime(r.completedAt?.toMillis()),
        r.testTitle,
        nmtCell(r),
        r.rawScore,
        r.maxRaw,
        pct(r),
        minutes(r.timeSpent),
        r.homeworkId ? "так" : "",
      ]),
  ];

  const sheets: Sheet[] = [
    {
      name: "Підсумок",
      widths: [34, 40],
      rows: summaryRows,
      noHeader: true,
      bold: summaryRows.flatMap((row, i) => (i === 0 || row[0] === "ТЕСТИ" || row[0] === "ДОМАШНІ ЗАВДАННЯ" ? [i] : [])),
    },
    { name: "Тести", widths: [18, 40, 14, 13, 11, 10, 9, 10], rows: tests },
  ];

  if (homework.length) {
    const hw: Cell[][] = [
      ["Завдання", "Вчитель", "Задано", "Дедлайн", "Стан", "Здано", "% балів", "Коментар вчителя"],
      ...homework.map((h) => {
        const r = h.resultId ? byId.get(h.resultId) : undefined;
        return [
          h.title,
          h.tutorName ?? "",
          day(h.assignedAt?.toMillis()),
          h.dueAt ? dayTime(h.dueAt.toMillis()) : "без дедлайну",
          homeworkState(h, r, now),
          dayTime(r?.completedAt?.toMillis()),
          r ? pct(r) : null,
          r?.tutorNote ?? "",
        ];
      }),
    ];
    sheets.push({ name: "Домашні", widths: [36, 20, 12, 18, 20, 18, 10, 48], rows: hw });
  }

  return buildXlsx(sheets);
}

/** Latin file name: Cyrillic names still get mangled by some messengers and older Android. */
export function progressFileName(now: number): string {
  const d = new Date(now);
  const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `uspishnist-${ymd}.xlsx`;
}
