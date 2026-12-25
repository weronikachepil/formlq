import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { docsOf } from "@/lib/firestore-helpers";
import { Lesson, lessonStatus } from "@/lib/lessons";

/**
 * A prepaid package ("абонемент"): the student paid `amount` for `lessons` lessons.
 * It covers the student's held, not individually paid lessons from `paidAt` on,
 * oldest first (lessons before the payment date stay debts).
 */
export interface LessonPackage {
  id: string;
  tutorId: string;
  studentId: string;
  studentName?: string;
  lessons: number;
  /** UAH. */
  amount: number;
  paidAt: Timestamp;
  note?: string;
}

export type NewLessonPackage = Omit<LessonPackage, "id">;

export function subscribeTutorPackages(tutorId: string, cb: (list: LessonPackage[]) => void): () => void {
  return onSnapshot(
    query(collection(db, "lessonPackages"), where("tutorId", "==", tutorId)),
    (snap) => cb(docsOf<LessonPackage>(snap).sort((a, b) => a.paidAt.toMillis() - b.paidAt.toMillis())),
    // E.g. rules not deployed yet: work as if there were no packages.
    () => cb([]),
  );
}

/** The student's own packages, from all their tutors. */
export function subscribeStudentPackages(studentId: string, cb: (list: LessonPackage[]) => void): () => void {
  return onSnapshot(
    query(collection(db, "lessonPackages"), where("studentId", "==", studentId)),
    (snap) => cb(docsOf<LessonPackage>(snap).sort((a, b) => a.paidAt.toMillis() - b.paidAt.toMillis())),
    () => cb([]),
  );
}

export interface PackageStatus {
  tutorId: string;
  /** Lessons left over all open packages. */
  left: number;
  /** Lessons those open packages had (0 once all are used up). */
  total: number;
  /** The latest package (for «оплачено …» and an ended package). */
  latest: LessonPackage;
}

/**
 * A student's view of their packages: per tutor, how many prepaid lessons are left.
 * `lessons` are the student's lessons (from every tutor); each tutor is counted apart.
 */
export function studentPackageStatus(lessons: Lesson[], packages: LessonPackage[]): PackageStatus[] {
  const tutors = [...new Set(packages.map((p) => p.tutorId))];
  return tutors.map((tutorId) => {
    const own = packages.filter((p) => p.tutorId === tutorId);
    const b = [...computeBilling(lessons.filter((l) => l.tutorId === tutorId), own).balances.values()][0];
    const open = b?.openPackages ?? [];
    return {
      tutorId,
      left: open.reduce((n, x) => n + x.left, 0),
      total: open.reduce((n, x) => n + x.pkg.lessons, 0),
      latest: own[own.length - 1],
    };
  });
}

export async function createPackage(data: NewLessonPackage): Promise<string> {
  const ref = await addDoc(collection(db, "lessonPackages"), data);
  return ref.id;
}

export async function deletePackage(id: string): Promise<void> {
  await deleteDoc(doc(db, "lessonPackages", id));
}

/**
 * How a lesson stands money-wise:
 * - `none`: nothing is owed (not held yet, cancelled or missed);
 * - `paid`: marked paid on its own;
 * - `package`: taken from a package;
 * - `debt`: held, priced, unpaid;
 * - `unpriced`: held, unpaid, but no price was set.
 */
export type PayState = "none" | "paid" | "package" | "debt" | "unpriced";

export interface StudentBalance {
  studentId: string;
  studentName: string;
  /** Sum of `debt` lessons. */
  debt: number;
  debtLessons: Lesson[];
  unpricedLessons: Lesson[];
  /** Lessons still left on the student's packages. */
  packageLeft: number;
  packages: LessonPackage[];
  /** Packages with lessons left, oldest first. */
  openPackages: { pkg: LessonPackage; left: number }[];
  /** Latest payment (package or lesson marked paid), ms. */
  lastPaidMs?: number;
}

export interface Billing {
  stateOf: Map<string, PayState>;
  /** Per student, including students without any lessons yet when listed in `students`. */
  balances: Map<string, StudentBalance>;
}

/** When a lesson's payment was recorded (older lessons have no `paidAt`: their date then). */
export const lessonPaidMs = (l: Lesson): number => (l.paidAt ? l.paidAt.toMillis() : l.start.toMillis());

/** Charges every held lesson to its own payment, a package, or a debt. Lessons must be one tutor's. */
export function computeBilling(
  lessons: Lesson[],
  packages: LessonPackage[],
  students: { studentId: string; studentName: string }[] = [],
): Billing {
  const stateOf = new Map<string, PayState>();
  const balances = new Map<string, StudentBalance>();
  const balanceOf = (id: string, name?: string): StudentBalance => {
    let b = balances.get(id);
    if (!b) {
      b = { studentId: id, studentName: name ?? "Учень", debt: 0, debtLessons: [], unpricedLessons: [], packageLeft: 0, packages: [], openPackages: [] };
      balances.set(id, b);
    } else if (name && !b.studentName.trim() || (name && b.studentName === "Учень")) {
      // First seen without a name (e.g. via a package): take one from a later record.
      b.studentName = name;
    }
    return b;
  };
  for (const s of students) balanceOf(s.studentId, s.studentName);

  // Remaining lessons per package, by student, oldest package first.
  const left = new Map<string, { pkg: LessonPackage; left: number }[]>();
  for (const p of [...packages].sort((a, b) => a.paidAt.toMillis() - b.paidAt.toMillis())) {
    const b = balanceOf(p.studentId, p.studentName);
    b.packages.push(p);
    b.lastPaidMs = Math.max(b.lastPaidMs ?? 0, p.paidAt.toMillis());
    const list = left.get(p.studentId) ?? [];
    list.push({ pkg: p, left: p.lessons });
    left.set(p.studentId, list);
  }

  const sorted = [...lessons].sort((a, b) => a.start.toMillis() - b.start.toMillis());
  for (const l of sorted) {
    const b = balanceOf(l.studentId, l.studentName);
    if (l.paid) {
      stateOf.set(l.id, "paid");
      b.lastPaidMs = Math.max(b.lastPaidMs ?? 0, lessonPaidMs(l));
      continue;
    }
    if (lessonStatus(l) !== "done") {
      stateOf.set(l.id, "none");
      continue;
    }
    const t = l.start.toMillis();
    // The package paid on the lesson's day counts too: compare with the start of that day.
    const slot = left.get(l.studentId)?.find((x) => x.left > 0 && startOfDayMs(x.pkg.paidAt.toMillis()) <= t);
    if (slot) {
      slot.left--;
      stateOf.set(l.id, "package");
      continue;
    }
    if (l.price) {
      stateOf.set(l.id, "debt");
      b.debt += l.price;
      b.debtLessons.push(l);
    } else {
      stateOf.set(l.id, "unpriced");
      b.unpricedLessons.push(l);
    }
  }
  for (const [id, list] of left) {
    const b = balanceOf(id);
    b.packageLeft = list.reduce((n, x) => n + x.left, 0);
    b.openPackages = list.filter((x) => x.left > 0);
  }
  return { stateOf, balances };
}

function startOfDayMs(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export interface MonthMoney {
  /** Lessons marked paid + packages bought in the month. */
  received: number;
  /** Planned lessons of the rest of the month that are priced (packages aside). */
  expected: number;
  /** Every payment of the month, newest first. */
  history: { key: string; ms: number; studentId: string; studentName: string; amount: number; label: string; packageId?: string }[];
}

/**
 * Money of the month [fromMs, toMs). `packageLeft` (from `computeBilling`): lessons still
 * prepaid per student, so their next planned lessons aren't expected to be paid again.
 */
export function monthMoney(
  lessons: Lesson[],
  packages: LessonPackage[],
  fromMs: number,
  toMs: number,
  now: number,
  packageLeft: Map<string, number> = new Map(),
): MonthMoney {
  const m: MonthMoney = { received: 0, expected: 0, history: [] };
  const credits = new Map(packageLeft);
  for (const l of [...lessons].sort((a, b) => a.start.toMillis() - b.start.toMillis())) {
    if (l.paid) {
      const ms = lessonPaidMs(l);
      if (ms >= fromMs && ms < toMs && l.price) {
        m.received += l.price;
        m.history.push({
          key: l.id,
          ms,
          studentId: l.studentId,
          studentName: l.studentName ?? "Учень",
          amount: l.price,
          label: `Урок ${new Date(l.start.toMillis()).toLocaleDateString("uk", { day: "numeric", month: "short" })}`,
        });
      }
      continue;
    }
    const s = l.start.toMillis();
    if (lessonStatus(l) !== "planned" || s < now) continue;
    const left = credits.get(l.studentId) ?? 0;
    if (left > 0) {
      credits.set(l.studentId, left - 1);
      continue;
    }
    if (s >= fromMs && s < toMs && l.price) m.expected += l.price;
  }
  for (const p of packages) {
    const ms = p.paidAt.toMillis();
    if (ms < fromMs || ms >= toMs) continue;
    m.received += p.amount;
    m.history.push({
      key: p.id,
      ms,
      studentId: p.studentId,
      studentName: p.studentName ?? "Учень",
      amount: p.amount,
      label: `Абонемент на ${p.lessons} ${lessonsWord(p.lessons)}`,
      packageId: p.id,
    });
  }
  m.history.sort((a, b) => b.ms - a.ms);
  return m;
}

export const uah = (n: number) => `${n.toLocaleString("uk")} ₴`;

/** "1 урок", "3 уроки", "5 уроків". */
export function lessonsWord(n: number): string {
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return "урок";
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "уроки";
  return "уроків";
}
