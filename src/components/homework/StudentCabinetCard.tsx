import Link from "next/link";
import { AlarmClock, CalendarClock, ChevronRight, ClipboardPlus } from "lucide-react";
import { plural } from "@/lib/format";
import { formatDueCountdown, type HomeworkSummary } from "@/lib/homework-status";
import type { Homework } from "@/lib/tutor";
import { formatHm } from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface StudentCabinetCardProps {
  studentId: string;
  name: string;
  /** Shown under the name, e.g. the email when two students share a name. */
  subtitle?: string;
  summary: HomeworkSummary;
  /** The student's colour from the calendar (a `bg-*` class), so they're recognised across pages. */
  color?: string;
  /** The oldest overdue homework: named on the card, (needs `now`). */
  overdueHw?: Homework;
  /** Start of the next lesson (ms); null = none planned; undefined = lessons not shown here. */
  nextLessonMs?: number | null;
  /** Unpaid sum for lessons held, UAH. */
  unpaid?: number;
  now?: number;
}

const WEEKDAY_SHORT = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
const lessonWhen = (ms: number) => {
  const d = new Date(ms);
  return `${WEEKDAY_SHORT[d.getDay()]}, ${d.toLocaleDateString("uk", { day: "numeric", month: "short" })} · ${formatHm(d)}`;
};

/**
 * A tutor's entry into one student's cabinet, about today rather than history: what is
 * overdue (with a reminder one tap away), the next lesson and what is unpaid. Totals of
 * finished homework are a quiet footnote. The name is the link; buttons sit above it.
 */
export function StudentCabinetCard({
  studentId,
  name,
  subtitle,
  summary,
  color,
  overdueHw,
  nextLessonMs,
  unpaid = 0,
  now,
}: StudentCabinetCardProps) {
  const { total, active, overdue, done, nextDueMs } = summary;
  const href = `/tutor/students/${studentId}`;
  const late = overdueHw?.dueAt && now !== undefined ? formatDueCountdown(overdueHw.dueAt.toMillis(), now) : null;

  return (
    <div
      className={cn(
        "group relative rounded-[18px] border bg-card p-5 flex flex-col gap-3 transition-shadow hover:shadow-[0_8px_28px_rgba(20,38,42,0.08)] focus-within:ring-2 focus-within:ring-ring/50",
        overdue ? "border-red-500/30" : "border-transparent",
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 text-white",
            color ?? "bg-primary text-primary-foreground",
          )}
        >
          {name[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="block truncate text-[15px] font-semibold outline-none after:absolute after:inset-0 after:rounded-[18px] after:content-['']"
          >
            {name}
          </Link>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <ChevronRight
          size={16}
          className="shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      </div>

      {/* What needs doing: the overdue homework by name. */}
      {overdueHw && (
        <div className="flex items-center gap-2 rounded-[12px] bg-red-500/[0.07] px-3 py-2">
          <AlarmClock size={15} className="shrink-0 text-red-600 dark:text-red-400" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{overdueHw.title}</p>
            <p className="text-xs text-red-600 dark:text-red-400">
              {late}
              {overdue > 1 && <span className="text-muted-foreground"> · ще {overdue - 1}</span>}
            </p>
          </div>
        </div>
      )}

      {(nextLessonMs !== undefined || unpaid > 0) && (
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {nextLessonMs !== undefined && (
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Наступний урок</dt>
              <dd className={cn("truncate first-letter:uppercase", nextLessonMs === null ? "text-muted-foreground" : "font-medium")}>
                {nextLessonMs === null ? "не заплановано" : lessonWhen(nextLessonMs)}
              </dd>
            </div>
          )}
          {unpaid > 0 && (
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Оплата</dt>
              <dd className="truncate font-semibold text-red-600 dark:text-red-400">
                {unpaid.toLocaleString("uk")} ₴ не оплачено
              </dd>
            </div>
          )}
        </dl>
      )}

      {/* History is a footnote; an empty cabinet offers the first step instead. */}
      <div className="mt-auto flex items-center justify-between gap-2 text-xs text-muted-foreground">
        {total > 0 ? (
          <>
            <span>
              {active > 0 && `${active} в роботі · `}
              {done} {plural(done, ["виконане", "виконані", "виконаних"])}
            </span>
            {nextDueMs !== null && !overdueHw && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock size={11} />
                до {new Date(nextDueMs).toLocaleDateString("uk", { day: "numeric", month: "short" })}
              </span>
            )}
          </>
        ) : (
          <Link
            href={`/tutor/homework/new?student=${studentId}`}
            className="relative z-10 inline-flex items-center gap-1.5 font-semibold text-foreground underline-offset-2 hover:underline"
          >
            <ClipboardPlus size={13} /> Задати перше завдання
          </Link>
        )}
      </div>
    </div>
  );
}
