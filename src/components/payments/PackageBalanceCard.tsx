"use client";

import { useMemo } from "react";
import { Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Lesson } from "@/lib/lessons";
import { formatDayMonth } from "@/lib/calendar";
import { lessonsWord, studentPackageStatus, type LessonPackage, type PackageStatus } from "@/lib/payments";
import { tutorsOf } from "@/components/calendar/student/student-mode";

/** A used-up package stays on screen this long, so the student notices it ended. */
const ENDED_SHOWN_MS = 45 * 24 * 60 * 60 * 1000;
/** Past this many lessons a row of segments stops being readable: the number alone. */
const MAX_SEGMENTS = 16;

/**
 * The student's prepaid lessons: how many are left (per teacher), and when it was paid.
 * Nothing is shown to students without packages.
 */
export function PackageBalanceCard({
  lessons,
  packages,
  now,
  className,
}: {
  lessons: Lesson[];
  packages: LessonPackage[];
  now: number;
  className?: string;
}) {
  const list = useMemo(
    () =>
      studentPackageStatus(lessons, packages).filter(
        (s) => s.left > 0 || now - s.latest.paidAt.toMillis() < ENDED_SHOWN_MS,
      ),
    [lessons, packages, now],
  );
  const tutorName = useMemo(() => new Map(tutorsOf(lessons).map((t) => [t.id, t.name])), [lessons]);
  if (list.length === 0) return null;

  return (
    <section className={cn("rounded-[18px] border border-border/50 bg-card p-4 space-y-3", className)} aria-labelledby="package-title">
      <h2 id="package-title" className="flex items-center gap-2 px-0.5 font-heading text-base font-bold">
        <Ticket size={16} className="text-violet-600 dark:text-violet-300" />
        Абонемент
      </h2>
      {list.map((s) => (
        <PackageRow key={s.tutorId} s={s} tutor={list.length > 1 || packages.some((p) => p.tutorId !== s.tutorId) ? tutorName.get(s.tutorId) : undefined} />
      ))}
    </section>
  );
}

function PackageRow({ s, tutor }: { s: PackageStatus; tutor?: string }) {
  const used = s.total - s.left;
  const ended = s.left === 0;
  const low = s.left === 1;
  return (
    <div className="space-y-1.5 px-0.5">
      {tutor && <p className="text-xs font-semibold text-muted-foreground">{tutor}</p>}
      {ended ? (
        <>
          <p className="text-sm font-semibold">Уроки з абонемента закінчились</p>
          <p className="text-xs text-muted-foreground">Щоб продовжити, домовтеся з вчителем про новий.</p>
        </>
      ) : (
        <>
          <p className="flex items-baseline gap-1.5">
            <span className={cn("font-heading text-2xl font-bold tabular-nums", low && "text-amber-700 dark:text-amber-300")}>{s.left}</span>
            <span className="text-sm text-muted-foreground">
              {low ? "урок залишився" : `${lessonsWord(s.left)} залишилось`} з {s.total}
            </span>
          </p>
          {s.total <= MAX_SEGMENTS && (
            <div className="flex gap-1" role="img" aria-label={`Використано ${used} з ${s.total}`}>
              {Array.from({ length: s.total }, (_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 flex-1 rounded-full",
                    i < used ? "bg-foreground/10" : low ? "bg-amber-500" : "bg-violet-500",
                  )}
                />
              ))}
            </div>
          )}
        </>
      )}
      <p className="text-xs text-muted-foreground">Оплачено {formatDayMonth(s.latest.paidAt.toDate())}</p>
    </div>
  );
}
