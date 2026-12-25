"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Timestamp } from "firebase/firestore";
import { ArrowRight, Check } from "lucide-react";
import { lessonEndMs, lessonStatus, updateLesson, type Lesson, type LessonStatus } from "@/lib/lessons";
import { formatHm } from "@/lib/calendar";
import { cn } from "@/lib/utils";

const SHOW = 3;
const WEEKDAY_SHORT = ["нд", "пн", "вт", "ср", "чт", "пт", "сб"];
const when = (d: Date) =>
  `${WEEKDAY_SHORT[d.getDay()]}, ${d.toLocaleDateString("uk", { day: "numeric", month: "short" })} · ${formatHm(d)}`;

const PAST_LABEL: Record<LessonStatus, { text: string; cls: string }> = {
  done: { text: "Проведено", cls: "text-muted-foreground" },
  missed: { text: "Пропущено", cls: "text-amber-700 dark:text-amber-400" },
  canceled: { text: "Скасовано", cls: "text-muted-foreground line-through" },
  // Its time has passed but nobody marked it.
  planned: { text: "Не позначено", cls: "text-muted-foreground" },
};

/**
 * Side block of a student's cabinet: the next lessons, and the last ones with whether they
 * were paid (marked paid in one tap). Replaces a month grid that was mostly empty.
 */
export function StudentLessons({ lessons, now }: { lessons: Lesson[]; now: number }) {
  const upcoming = lessons.filter((l) => lessonStatus(l) !== "canceled" && lessonEndMs(l) > now).slice(0, SHOW);
  const past = lessons.filter((l) => lessonEndMs(l) <= now).slice(-SHOW).reverse();

  return (
    <div className="rounded-[18px] border border-border/50 bg-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-bold">Уроки</h2>
        <Link
          href="/tutor/calendar"
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          Календар <ArrowRight size={12} />
        </Link>
      </div>

      {lessons.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Уроків ще немає.{" "}
          <Link href="/tutor/calendar" className="font-semibold text-foreground underline-offset-2 hover:underline">
            Запланувати
          </Link>
        </p>
      ) : (
        <>
          <section className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Найближчі</p>
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">Не заплановано</p>
            ) : (
              <ul className="space-y-1">
                {upcoming.map((l) => (
                  <li key={l.id} className="text-sm font-medium tabular-nums first-letter:uppercase">
                    {when(l.start.toDate())}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {past.length > 0 && (
            <section className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Минулі</p>
              <ul className="divide-y divide-border/50">
                {past.map((l) => (
                  <PastLesson key={l.id} lesson={l} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function PastLesson({ lesson: l }: { lesson: Lesson }) {
  const [busy, setBusy] = useState(false);
  const status = lessonStatus(l);
  const label = PAST_LABEL[status];
  const owes = status === "done" && !!l.price && !l.paid;

  const markPaid = async () => {
    setBusy(true);
    try {
      await updateLesson(l.id, { paid: true, paidAt: Timestamp.now() });
      toast.success("Позначено як оплачений");
    } catch {
      toast.error("Не вдалося зберегти");
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex items-center gap-2 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm tabular-nums first-letter:uppercase">{when(l.start.toDate())}</p>
        <p className={cn("text-xs", owes ? "font-medium text-red-600 dark:text-red-400" : label.cls)}>
          {owes ? `${l.price} ₴ не оплачено` : label.text}
          {status === "done" && l.price && l.paid ? (
            <span className="text-green-700 dark:text-green-400"> · оплачено</span>
          ) : null}
        </p>
      </div>
      {owes && (
        <button
          type="button"
          onClick={markPaid}
          disabled={busy}
          title="Позначити урок оплаченим"
          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-muted px-2.5 text-xs font-semibold transition-colors hover:bg-muted/70 disabled:opacity-50 pointer-coarse:h-10"
        >
          <Check size={12} /> Оплачено
        </button>
      )}
    </li>
  );
}
