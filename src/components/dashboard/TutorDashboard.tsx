"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Eye,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardPlus,
  FilePlus,
  Presentation,
  Ticket,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Lesson,
  LessonStatus,
  collapseGroupLessons,
  groupMembersOf,
  lessonEndMs,
  lessonStatus,
  setLessonsPaid,
  subscribeTutorLessons,
  updateLesson,
  updateLessonsFrom,
} from "@/lib/lessons";
import { Homework, TutorStudent, subscribeTutorHomework, subscribeTutorStudents } from "@/lib/tutor";
import { formatDueCountdown, isHomeworkOverdue, summarizeHomework, taskState } from "@/lib/homework-status";
import { addDays, addMonths, formatHm, formatRelativeDay, startOfDay, startOfWeek } from "@/lib/calendar";
import { pluralize } from "@/lib/format";
import { computeStats } from "@/components/calendar/tutor/StatsCard";
import {
  computeBilling,
  monthMoney,
  subscribeTutorPackages,
  uah,
  type LessonPackage,
  type StudentBalance,
} from "@/lib/payments";
import { needsStatus } from "@/components/calendar/tutor/lesson-utils";
import { useNow } from "@/components/calendar/tutor/useNow";
import { UpcomingLessonsCard } from "./CalendarWidget";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Unfinished homework due within this window is worth a look. */
const SOON_MS = 2 * DAY_MS;
/** How far back a lesson left unmarked is still asked about (as in the calendar). */
const BACKLOG_MS = 60 * DAY_MS;
/** To-dos shown before «Показати всі». */
const TODO_LIMIT = 6;

/** Live data for the tutor's home page (`null` = still loading). */
function useTutorData(tutorId: string) {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [homework, setHomework] = useState<Homework[] | null>(null);
  const [students, setStudents] = useState<TutorStudent[] | null>(null);
  useEffect(() => subscribeTutorLessons(tutorId, setLessons), [tutorId]);
  useEffect(() => subscribeTutorPackages(tutorId, setPackages), [tutorId]);
  useEffect(() => subscribeTutorHomework(tutorId, setHomework), [tutorId]);
  useEffect(() => subscribeTutorStudents(tutorId, setStudents), [tutorId]);
  return { lessons, homework, students, packages };
}

type Todo =
  | { kind: "lesson"; key: string; lesson: Lesson }
  | { kind: "debt"; key: string; b: StudentBalance }
  | { kind: "hw"; key: string; hw: Homework }
  | { kind: "check"; key: string; hw: Homework }
  | { kind: "package"; key: string; b: StudentBalance };

/** "сьогодні о 17:00", "вчора о 18:00", "22 груд. о 16:00". */
function whenLabel(ms: number, now: number): string {
  const d = new Date(ms);
  const rel = formatRelativeDay(d, now);
  const day = rel === "сьогодні" || rel === "завтра" || rel === "вчора" ? rel : d.toLocaleDateString("uk", { day: "numeric", month: "short" });
  return `${day} о ${formatHm(d)}`;
}

/**
 * Main column of the tutor's home: a to-do list for today (lessons to mark, debts, homework,
 * packages running out) with the action on each row, then a line of numbers.
 */
export function TutorOverview({
  tutorId,
  ownTests = false,
}: {
  tutorId: string;
  /** A teacher (not an editor): offer their own tests among the quick actions. */
  ownTests?: boolean;
}) {
  const data = useTutorData(tutorId);
  return <TutorOverviewView {...data} ownTests={ownTests} />;
}

export interface TutorOverviewViewProps {
  lessons: Lesson[] | null;
  homework: Homework[] | null;
  students: TutorStudent[] | null;
  packages: LessonPackage[];
  ownTests?: boolean;
}

export function TutorOverviewView({ lessons, homework, students, packages, ownTests = false }: TutorOverviewViewProps) {
  const now = useNow();
  const [showAll, setShowAll] = useState(false);
  const loading = lessons === null || homework === null || students === null;
  const all = useMemo(() => lessons ?? [], [lessons]);
  // A group lesson is one entry (marking it marks every member's copy).
  const shown = useMemo(() => collapseGroupLessons(all), [all]);
  // With the students list, so every row has a name (a package alone may lack one).
  const billing = useMemo(
    () => computeBilling(all, packages, (students ?? []).map((s) => ({ studentId: s.studentId, studentName: s.studentName }))),
    [all, packages, students],
  );

  const week = useMemo(() => {
    const from = startOfWeek(new Date(now)).getTime();
    const to = addDays(new Date(from), 7).getTime();
    return computeStats(all.filter((l) => l.start.toMillis() >= from && l.start.toMillis() < to));
  }, [all, now]);
  const month = useMemo(() => {
    const d = new Date(now);
    const from = new Date(d.getFullYear(), d.getMonth(), 1);
    return { money: monthMoney(all, packages, from.getTime(), addMonths(from, 1).getTime(), now) };
  }, [all, packages, now]);
  const balances = useMemo(() => [...billing.balances.values()], [billing]);
  const debt = balances.reduce((n, b) => n + b.debt, 0);
  const hw = useMemo(() => summarizeHomework(homework ?? [], now), [homework, now]);

  // What's left today, and what comes next.
  const today = useMemo(() => {
    const end = addDays(startOfDay(new Date(now)), 1).getTime();
    const upcoming = shown
      .filter((l) => lessonStatus(l) === "planned" && lessonEndMs(l) > now)
      .sort((a, b) => a.start.toMillis() - b.start.toMillis());
    return { left: upcoming.filter((l) => l.start.toMillis() < end).length, next: upcoming[0] };
  }, [shown, now]);

  const todos = useMemo(() => {
    const out: Todo[] = [];
    // 1. Held lessons never marked: marking them is what makes the money right.
    for (const l of shown) {
      if (needsStatus(l, now) && l.start.toMillis() > now - BACKLOG_MS) out.push({ kind: "lesson", key: `l${l.id}`, lesson: l });
    }
    // 2. Debts, biggest first.
    for (const b of [...balances].filter((x) => x.debt > 0).sort((a, b) => b.debt - a.debt)) out.push({ kind: "debt", key: `d${b.studentId}`, b });
    // 3. Written work handed in and waiting for a check, oldest first.
    for (const h of (homework ?? [])
      .filter((h) => h.source === "task" && taskState(h) === "submitted")
      .sort((a, b) => (a.submission?.submittedAt?.toMillis() ?? 0) - (b.submission?.submittedAt?.toMillis() ?? 0))) {
      out.push({ kind: "check", key: `c${h.id}`, hw: h });
    }
    // 4. Homework overdue or due within two days.
    for (const h of (homework ?? [])
      .filter((h) => h.status !== "completed" && h.dueAt && h.dueAt.toMillis() - now < SOON_MS)
      .sort((a, b) => a.dueAt!.toMillis() - b.dueAt!.toMillis())) {
      out.push({ kind: "hw", key: `h${h.id}`, hw: h });
    }
    // 5. A package about to run out while lessons are still planned.
    for (const b of balances) {
      if (!b.packages.length || b.packageLeft > 1) continue;
      const planned = all.some((l) => l.studentId === b.studentId && lessonStatus(l) === "planned" && l.start.toMillis() > now);
      if (planned) out.push({ kind: "package", key: `p${b.studentId}`, b });
    }
    return out;
  }, [shown, balances, homework, all, now]);

  if (!loading && students!.length === 0) return <FirstStudentCard />;

  const visible = showAll ? todos : todos.slice(0, TODO_LIMIT);
  const next = today.next;
  const summary = loading
    ? "Завантаження…"
    : today.left > 0 && next
      ? `Сьогодні ще ${pluralize(today.left, ["урок", "уроки", "уроків"])} · наступний о ${formatHm(next.start.toDate())}, ${mode(next)}`
      : next
        ? `На сьогодні уроків більше немає · наступний ${whenLabel(next.start.toMillis(), now)}`
        : "Запланованих уроків немає";

  const setStatus = async (l: Lesson, status: LessonStatus) => {
    const members = groupMembersOf(all, l);
    try {
      if (members.length === 1) await updateLesson(l.id, { status });
      else await updateLessonsFrom(members, l, { status });
    } catch {
      toast.error("Не вдалося змінити статус");
    }
  };
  const payDebt = async (b: StudentBalance) => {
    const ids = b.debtLessons.map((l) => l.id);
    try {
      await setLessonsPaid(ids, true);
    } catch {
      toast.error("Не вдалося зберегти оплату");
      return;
    }
    toast(
      (t) => (
        <span className="flex items-center gap-3 text-sm">
          Записано {uah(b.debt)}
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => {
              toast.dismiss(t.id);
              void setLessonsPaid(ids, false).catch(() => toast.error("Не вдалося скасувати"));
            }}
          >
            Скасувати
          </button>
        </span>
      ),
      { duration: 6000 },
    );
  };

  const stats: { label: string; value: string; href: string; alert?: boolean }[] = [
    { label: "Уроків цього тижня", value: String(week.count), href: "/tutor/calendar" },
    { label: "Отримано за місяць", value: uah(month.money.received), href: "/tutor/payments" },
    { label: "Борг", value: uah(debt), href: "/tutor/payments", alert: debt > 0 },
    { label: "ДЗ у роботі", value: String(hw.active + hw.overdue), href: "/tutor/students" },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <ActionLink href="/tutor/homework/new" Icon={ClipboardPlus} label="Призначити ДЗ" />
        <ActionLink href="/tutor/calendar" Icon={CalendarPlus} label="Запланувати урок" />
        <ActionLink href="/tutor/boards" Icon={Presentation} label="Відкрити дошку" />
        {ownTests && <ActionLink href="/tutor/tests" Icon={FilePlus} label="Створити тест" />}
      </div>

      <section className="rounded-[18px] border border-border/50 bg-card p-5 space-y-3" aria-labelledby="today-title">
        <div>
          <h2 id="today-title" className="flex items-center gap-2 font-heading text-base font-bold">
            Сьогодні
            {todos.length > 0 && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                {todos.length} {todos.length === 1 ? "справа" : todos.length < 5 ? "справи" : "справ"}
              </span>
            )}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{summary}</p>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-12 rounded-[12px] bg-muted/60 animate-pulse" />
            ))}
          </div>
        ) : todos.length === 0 ? (
          // Nothing to do = one quiet line, not half a screen.
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 size={16} className="shrink-0 text-green-600 dark:text-green-400" />
            Усе під контролем: уроки позначені, боргів і термінових ДЗ немає
          </p>
        ) : (
          <>
            <ul className="-mx-2 divide-y divide-border/40">
              {visible.map((t) => (
                <TodoRow key={t.key} t={t} now={now} onStatus={setStatus} onPay={payDebt} />
              ))}
            </ul>
            {todos.length > TODO_LIMIT && (
              <button
                type="button"
                onClick={() => setShowAll(!showAll)}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {showAll ? "Згорнути" : `Показати всі (${todos.length})`}
              </button>
            )}
          </>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="rounded-[14px] border border-border/50 bg-card px-3.5 py-2.5 transition-colors hover:bg-muted/60"
          >
            <dt className="truncate text-xs text-muted-foreground">{t.label}</dt>
            <dd className={cn("font-heading text-lg font-bold leading-tight tabular-nums", t.alert && "text-red-600 dark:text-red-400")}>
              {loading ? <span className="inline-block h-5 w-10 rounded-md bg-muted animate-pulse align-middle" /> : t.value}
            </dd>
          </Link>
        ))}
      </dl>
    </>
  );
}

/** Who a lesson is with: the group's or the student's name. */
const mode = (l: Lesson) => (l.groupId ? (l.groupName ?? "група") : (l.studentName ?? "учень"));

function ActionLink({ href, Icon, label }: { href: string; Icon: typeof Users; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-glass-edge bg-glass px-3.5 text-sm font-semibold shadow-pill transition-colors hover:bg-glass-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <Icon size={15} className="text-muted-foreground" />
      {label}
    </Link>
  );
}

const rowBtn = "inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[10px] px-2.5 text-xs font-semibold transition-colors pointer-coarse:h-10";

function TodoRow({
  t,
  now,
  onStatus,
  onPay,
}: {
  t: Todo;
  now: number;
  onStatus: (l: Lesson, s: LessonStatus) => void;
  onPay: (b: StudentBalance) => void;
}) {
  let icon: React.ReactNode;
  let tone: string;
  let title: React.ReactNode;
  let sub: React.ReactNode;
  let href: string | undefined;
  let actions: React.ReactNode = null;

  if (t.kind === "lesson") {
    const l = t.lesson;
    icon = <CalendarCheck size={16} />;
    tone = "bg-amber-500/10 text-amber-700 dark:text-amber-300";
    title = mode(l);
    sub = <>Урок {whenLabel(l.start.toMillis(), now)} · як пройшов?</>;
    href = l.groupId ? `/tutor/groups/${l.groupId}` : `/tutor/students/${l.studentId}`;
    actions = (
      <>
        <button
          type="button"
          onClick={() => onStatus(l, "done")}
          className={cn(rowBtn, "border border-green-600/30 bg-green-600/10 text-green-800 hover:bg-green-600/20 dark:text-green-300")}
        >
          <Check size={13} strokeWidth={2.5} /> Проведено
        </button>
        <button type="button" onClick={() => onStatus(l, "missed")} className={cn(rowBtn, "text-muted-foreground hover:bg-muted hover:text-foreground")}>
          Не прийшов
        </button>
      </>
    );
  } else if (t.kind === "debt") {
    const { b } = t;
    icon = <Wallet size={16} />;
    tone = "bg-red-500/10 text-red-600 dark:text-red-400";
    title = b.studentName;
    sub = (
      <span className="text-red-600 dark:text-red-400">
        Не оплачено {uah(b.debt)} · {pluralize(b.debtLessons.length, ["урок", "уроки", "уроків"])}
      </span>
    );
    href = "/tutor/payments";
    actions = (
      <button type="button" onClick={() => onPay(b)} className={cn(rowBtn, "border border-glass-edge bg-glass shadow-pill hover:bg-glass-strong")}>
        Оплачено
      </button>
    );
  } else if (t.kind === "check") {
    const h = t.hw;
    icon = <Eye size={16} />;
    tone = "bg-violet-500/10 text-violet-700 dark:text-violet-300";
    title = h.title;
    sub = (
      <>
        {h.studentName ?? "Учень"} · здав роботу на перевірку
      </>
    );
    href = `/tutor/homework/${h.id}`;
    actions = (
      <Link href={href} className={cn(rowBtn, "border border-glass-edge bg-glass shadow-pill hover:bg-glass-strong")}>
        Перевірити
      </Link>
    );
  } else if (t.kind === "hw") {
    const h = t.hw;
    const overdue = isHomeworkOverdue(h, now);
    icon = overdue ? <AlertTriangle size={16} /> : <CalendarClock size={16} />;
    tone = overdue ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-amber-500/10 text-amber-600 dark:text-amber-400";
    title = h.title;
    sub = (
      <>
        {h.studentName ?? "Учень"} ·{" "}
        <span className={cn(overdue && "text-red-600 dark:text-red-400 font-medium")}>{formatDueCountdown(h.dueAt!.toMillis(), now)}</span>
        {h.status === "in_progress" && " · виконується"}
      </>
    );
    href = `/tutor/students/${h.studentId}`;
  } else {
    const { b } = t;
    icon = <Ticket size={16} />;
    tone = "bg-violet-500/10 text-violet-700 dark:text-violet-300";
    title = b.studentName;
    sub = b.packageLeft === 1 ? "В абонементі лишився 1 урок" : "Абонемент закінчився, а уроки заплановані";
    href = "/tutor/payments";
  }

  return (
    <li className="relative flex flex-wrap items-center gap-x-3 gap-y-2 px-2 py-2.5">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone)}>{icon}</span>
      <span className="min-w-0 flex-1">
        {/* The title's link covers the row; the buttons sit above it. */}
        <Link href={href} className="block truncate text-sm font-semibold after:absolute after:inset-0 after:rounded-[12px] hover:underline underline-offset-4">
          {title}
        </Link>
        <span className="block truncate text-xs text-muted-foreground">{sub}</span>
      </span>
      {actions ? (
        <span className="relative z-10 flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:pl-12">{actions}</span>
      ) : (
        <ArrowRight size={14} className="shrink-0 text-muted-foreground" />
      )}
    </li>
  );
}

/** Right column of the tutor's home: the next lessons. */
export function TutorLessonsWidget({ tutorId }: { tutorId: string }) {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  useEffect(() => subscribeTutorLessons(tutorId, setLessons), [tutorId]);
  // A group lesson is one entry, not one per member.
  const shown = useMemo(() => (lessons ? collapseGroupLessons(lessons) : null), [lessons]);
  return <UpcomingLessonsCard lessons={shown} viewer="tutor" />;
}

/** A brand-new tutor: point at the one thing that unlocks everything else. */
function FirstStudentCard() {
  return (
    <section className="rounded-[18px] border border-border/50 bg-card p-6 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
        <UserPlus size={22} />
      </div>
      <div className="flex-1">
        <h2 className="font-semibold text-base">Додайте першого учня</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Після цього тут з’являться ваші уроки, домашні завдання та статистика.
        </p>
      </div>
      <Link
        href="/tutor/students"
        className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full text-sm font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
      >
        До учнів <ArrowRight size={15} />
      </Link>
    </section>
  );
}
