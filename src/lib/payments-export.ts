import { LESSON_STATUS_LABEL, lessonStatus, type Lesson } from "@/lib/lessons";
import { MONTHS } from "@/lib/calendar";
import { buildXlsx, type Cell } from "@/lib/xlsx";
import type { Billing, MonthMoney, PayState } from "@/lib/payments";

const pad = (n: number) => String(n).padStart(2, "0");
const day = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
};
const time = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const PAY_LABEL: Record<PayState, string> = {
  none: "",
  paid: "Оплачено",
  package: "Абонемент",
  debt: "Не оплачено",
  unpriced: "Без ціни",
};

const who = (l: Lesson) => (l.groupName ? `${l.studentName ?? "Учень"} (група «${l.groupName}»)` : (l.studentName ?? "Учень"));

/**
 * The month's money as a workbook: a summary with a row per student, the payments,
 * the month's lessons, and every unpaid lesson (debts don't end with the month).
 */
export function paymentsWorkbook(
  month: Date,
  lessons: Lesson[],
  billing: Billing,
  money: MonthMoney,
  students: { studentId: string; studentName: string }[],
  now: number,
): Blob {
  const from = month.getTime();
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 1).getTime();
  const title = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
  const inMonth = lessons
    .filter((l) => l.start.toMillis() >= from && l.start.toMillis() < to)
    .sort((a, b) => a.start.toMillis() - b.start.toMillis());
  const balances = [...billing.balances.values()];
  const totalDebt = balances.reduce((n, b) => n + b.debt, 0);

  // Per student: received this month, lessons held, what's open now.
  const linked = new Set(students.map((s) => s.studentId));
  const received = new Map<string, number>();
  for (const h of money.history) received.set(h.studentId, (received.get(h.studentId) ?? 0) + h.amount);
  const held = new Map<string, number>();
  for (const l of inMonth) if (lessonStatus(l) === "done") held.set(l.studentId, (held.get(l.studentId) ?? 0) + 1);
  const perStudent = balances
    .filter((b) => linked.has(b.studentId) || b.debt > 0 || received.has(b.studentId) || held.has(b.studentId))
    .sort((a, b) => a.studentName.localeCompare(b.studentName, "uk"));

  const summary: Cell[][] = [
    ["Оплати", title],
    ["Дата звіту", day(now)],
    ["", ""],
    ["Отримано за місяць, ₴", money.received],
    ["Очікується (заплановані уроки), ₴", money.expected],
    ["Борг на дату звіту, ₴", totalDebt],
    ["", ""],
    ["Учень", "Отримано за місяць, ₴", "Проведено уроків", "Борг зараз, ₴", "Неоплачених уроків", "Залишок абонемента, уроків"],
    ...perStudent.map((b) => [
      b.studentName,
      received.get(b.studentId) ?? 0,
      held.get(b.studentId) ?? 0,
      b.debt,
      b.debtLessons.length,
      b.packages.length ? b.packageLeft : "",
    ]),
  ];

  const payments: Cell[][] = [
    ["Дата", "Учень", "За що", "Сума, ₴"],
    ...[...money.history].reverse().map((h) => [day(h.ms), h.studentName, h.label, h.amount]),
  ];

  const lessonRows: Cell[][] = [
    ["Дата", "Час", "Учень", "Тема", "Хв", "Статус", "Ціна, ₴", "Оплата"],
    ...inMonth.map((l) => [
      day(l.start.toMillis()),
      time(l.start.toMillis()),
      who(l),
      l.title,
      l.durationMin,
      LESSON_STATUS_LABEL[lessonStatus(l)],
      l.price ?? "",
      PAY_LABEL[billing.stateOf.get(l.id) ?? "none"],
    ]),
  ];

  const debts = balances
    .flatMap((b) => b.debtLessons)
    .sort((a, b) => (a.studentName ?? "").localeCompare(b.studentName ?? "", "uk") || a.start.toMillis() - b.start.toMillis());
  const debtRows: Cell[][] = [
    ["Учень", "Дата уроку", "Тема", "Ціна, ₴"],
    ...debts.map((l) => [who(l), day(l.start.toMillis()), l.title, l.price ?? 0]),
  ];

  return buildXlsx([
    // Summary header is the first line, not a table header: the table starts lower (bold row 7).
    { name: "Підсумок", widths: [34, 22, 18, 16, 20, 26], rows: summary, noHeader: true, bold: [0, 7] },
    { name: "Оплати", widths: [12, 28, 30, 12], rows: payments },
    { name: "Уроки", widths: [12, 8, 34, 24, 6, 14, 10, 14], rows: lessonRows },
    { name: "Борги", widths: [34, 12, 24, 10], rows: debtRows },
  ]);
}

/** Latin file name: Cyrillic names still get mangled by some messengers and older Android. */
export function paymentsFileName(month: Date): string {
  return `oplaty-${month.getFullYear()}-${pad(month.getMonth() + 1)}.xlsx`;
}
