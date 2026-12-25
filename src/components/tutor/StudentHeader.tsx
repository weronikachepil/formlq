"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Presentation } from "lucide-react";
import { lessonEndMs, lessonStatus, type Lesson } from "@/lib/lessons";
import type { TutorStudent } from "@/lib/tutor";
import { calendarDaysBetween, formatHm } from "@/lib/calendar";
import { pluralize } from "@/lib/format";
import { computeStats } from "@/components/calendar/tutor/StatsCard";
import { computeBilling, lessonsWord, type LessonPackage } from "@/lib/payments";

const WEEKDAY_SHORT = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
const uah = (n: number) => `${n.toLocaleString("uk")} ₴`;

/** "сьогодні · 17:50", "завтра · 17:50", "пт, 26 груд. · 17:50". */
function lessonWhen(d: Date, now: number): string {
  const days = calendarDaysBetween(new Date(now), d);
  const day =
    days === 0
      ? "сьогодні"
      : days === 1
        ? "завтра"
        : `${WEEKDAY_SHORT[d.getDay()]}, ${d.toLocaleDateString("uk", { day: "numeric", month: "short" })}`;
  return `${day} · ${formatHm(d)}`;
}

/**
 * What a tutor looks for before a lesson: when the next one is (with its board one tap away)
 * and whether anything is unpaid. The name is the page title; email and «since» are footnotes.
 * (Homework counts are not repeated here: the tabs and sections below say them.)
 */
export function StudentHeader({
  name,
  link,
  lessons,
  packages = NO_PACKAGES,
  now,
}: {
  name: string;
  link?: TutorStudent;
  lessons: Lesson[];
  /** The student's packages (абонементи). */
  packages?: LessonPackage[];
  now: number;
}) {
  const next = lessons.find((l) => lessonStatus(l) !== "canceled" && lessonEndMs(l) > now);
  // One board per student: on the next lesson, or the latest lesson that has one.
  const boardId = next?.boardId ?? [...lessons].reverse().find((l) => l.boardId)?.boardId;
  const money = useMemo(() => computeStats(lessons), [lessons]);
  // Debt as on the payments page: lessons a package covers are paid.
  const balance = useMemo(() => [...computeBilling(lessons, packages).balances.values()][0], [lessons, packages]);
  const debt = balance?.debt ?? 0;
  const left = balance?.packageLeft ?? 0;

  return (
    <div className="grid gap-4 rounded-[18px] border border-border/50 bg-card p-5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
          {name[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="min-w-0">
          {link?.studentEmail && <p className="truncate text-sm">{link.studentEmail}</p>}
          {link?.createdAt && (
            <p className="truncate text-xs text-muted-foreground">
              Ваш учень з{" "}
              {link.createdAt.toDate().toLocaleDateString("uk", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0 sm:border-l sm:border-border/60 sm:pl-5">
        <p className="text-xs text-muted-foreground">Наступний урок</p>
        <div className="flex items-center gap-2">
          <p className="truncate font-heading text-base font-bold first-letter:uppercase">
            {next ? lessonWhen(next.start.toDate(), now) : "Не заплановано"}
          </p>
          {boardId && (
            <Link
              href={`/board/${boardId}`}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-muted px-3 text-xs font-semibold transition-colors hover:bg-muted/70 pointer-coarse:h-10"
            >
              <Presentation size={13} /> Дошка
            </Link>
          )}
        </div>
        {!next && (
          <Link href="/tutor/calendar" className="text-xs text-muted-foreground underline-offset-2 hover:underline">
            Запланувати в календарі
          </Link>
        )}
      </div>

      <div className="min-w-0 sm:border-l sm:border-border/60 sm:pl-5">
        <p className="text-xs text-muted-foreground">Оплата</p>
        {debt > 0 ? (
          <Link href="/tutor/payments" className="block font-heading text-base font-bold text-red-600 hover:underline underline-offset-4 dark:text-red-400">
            {uah(debt)}{" "}
            <span className="text-xs font-medium text-muted-foreground">
              не оплачено · {pluralize(balance?.debtLessons.length ?? 0, PLURAL_LESSON)}
            </span>
          </Link>
        ) : (balance?.packages.length ?? 0) > 0 ? (
          <p className={cn("font-heading text-base font-bold", left <= 1 && "text-amber-700 dark:text-amber-300")}>
            {left === 0 ? "Абонемент закінчився" : `Абонемент: ${left} ${lessonsWord(left)}`}
          </p>
        ) : money.priced === 0 ? (
          <p className="text-sm text-muted-foreground">Ціни уроків не вказані</p>
        ) : (
          <p className="font-heading text-base font-bold text-green-700 dark:text-green-400">Усе оплачено</p>
        )}
      </div>
    </div>
  );
}

const NO_PACKAGES: LessonPackage[] = [];
const PLURAL_LESSON: [string, string, string] = ["урок", "уроки", "уроків"];
