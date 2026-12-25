import { Lesson, groupLessonKey, lessonStatus } from "@/lib/lessons";

export interface RangeStats {
  count: number;
  hours: number;
  earned: number;
  unpaid: number;
  /** Lessons (not cancelled) with a price set — none means the money totals are meaningless. */
  priced: number;
  debtors: { studentId: string; studentName: string; amount: number; lessons: number }[];
}

/**
 * Totals for the lessons of the visible range (cancelled ones don't count). A group lesson
 * counts once for lessons and hours; its money is per member's copy (each pays separately).
 */
export function computeStats(lessons: Lesson[]): RangeStats {
  const s: RangeStats = { count: 0, hours: 0, earned: 0, unpaid: 0, priced: 0, debtors: [] };
  const debt = new Map<string, RangeStats["debtors"][number]>();
  const counted = new Set<string>();
  for (const l of lessons) {
    const status = lessonStatus(l);
    if (status === "canceled") continue;
    const key = groupLessonKey(l);
    if (!key || !counted.has(key)) {
      if (key) counted.add(key);
      s.count++;
      s.hours += l.durationMin / 60;
    }
    if (l.price) s.priced++;
    if (status !== "done") continue;
    const price = l.price ?? 0;
    s.earned += price;
    if (l.paid || !price) continue;
    s.unpaid += price;
    const d = debt.get(l.studentId) ?? {
      studentId: l.studentId,
      studentName: l.studentName ?? "Учень",
      amount: 0,
      lessons: 0,
    };
    d.amount += price;
    d.lessons++;
    debt.set(l.studentId, d);
  }
  s.debtors = [...debt.values()].sort((a, b) => b.amount - a.amount);
  return s;
}
