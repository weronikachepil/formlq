"use client";

import { useLayoutEffect, useRef } from "react";
import { AlertCircle, Check, Plus, Presentation, Repeat, Users, Video, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Lesson, LessonStatus, groupMembersOf, lessonEndMs, lessonStatus } from "@/lib/lessons";
import { MINUTE_MS, WEEKDAYS_FULL, addDays, formatDayMonth, formatHm, sameDay, weekdayIndex } from "@/lib/calendar";
import { lessonsWord, uah, type PayState } from "@/lib/payments";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Spinner } from "@/components/ui/spinner";
import { useCalendarMode } from "./calendar-mode";
import { useStudentColor } from "./student-colors";
import { needsStatus } from "./lesson-utils";
import type { OpenLesson } from "./types";

export interface AgendaViewProps {
  /** The days shown (a week). */
  days: Date[];
  /** Shown lessons: group lessons collapsed to one entry. */
  lessons: Lesson[];
  /** Every lesson incl. each group member's copy (for group payment counts). */
  allLessons: Lesson[];
  /** Past lessons before `days[0]` whose status was never set. */
  backlog: Lesson[];
  /** Day to scroll to (a date picked or opened from the month); else today. */
  focusDay?: Date | null;
  stateOf: Map<string, PayState>;
  now: number;
  boardBusy: string | null;
  onOpenLesson: OpenLesson;
  onStatus: (l: Lesson, s: LessonStatus) => void;
  onMarkPaid: (l: Lesson) => void;
  onOpenBoard: (l: Lesson) => void;
  onCreateOn: (day: Date) => void;
}

/**
 * The tutor's week as a list: who, when, and the next thing to do with each lesson
 * (open the board, mark it held, take the payment) right on its row.
 */
export function AgendaView({
  days,
  lessons,
  allLessons,
  backlog,
  focusDay,
  stateOf,
  now,
  boardBusy,
  onOpenLesson,
  onStatus,
  onMarkPaid,
  onOpenBoard,
  onCreateOn,
}: AgendaViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLElement>(null);
  const weekKey = days[0]?.getTime();
  const today = new Date(now);
  const focusKey = focusDay?.getTime();
  const focusIdx = (() => {
    const picked = focusDay ? days.findIndex((d) => sameDay(d, focusDay)) : -1;
    return picked >= 0 ? picked : days.findIndex((d) => sameDay(d, today));
  })();
  const byDay = days.map((d) => {
    const from = d.getTime();
    const to = addDays(d, 1).getTime();
    return lessons.filter((l) => l.start.toMillis() >= from && l.start.toMillis() < to);
  });
  const weekEmpty = byDay.every((list) => list.length === 0);
  const hasBacklog = backlog.length > 0;

  // Open on the picked day or today. Unmarked older lessons come first, so then a
  // week opened on today keeps them in view at the top.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const el = focusRef.current;
    box.scrollTop = el && (focusKey !== undefined || !hasBacklog) ? el.offsetTop - 4 : 0;
    // Only when the week or the picked day changes, not on every snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekKey, focusKey]);

  const rowProps = { allLessons, stateOf, now, boardBusy, onOpenLesson, onStatus, onMarkPaid, onOpenBoard };

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto overscroll-contain">
      {hasBacklog && (
        <section className="m-2 rounded-[14px] bg-amber-500/10 p-1.5" aria-label="Минулі уроки без позначки">
          <p className="flex items-center gap-1.5 px-2 pt-1 pb-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <AlertCircle size={13} />
            Не позначено {backlog.length} {lessonsWord(backlog.length)} з минулих тижнів
          </p>
          <ul className="space-y-0.5">
            {backlog.map((l) => (
              <LessonRow key={l.id} lesson={l} showDate {...rowProps} />
            ))}
          </ul>
        </section>
      )}

      {weekEmpty ? (
        <div className="grid place-items-center px-6 py-20 text-center">
          <p className="font-heading text-base font-bold">На цьому тижні уроків немає</p>
          <p className="mt-1 text-sm text-muted-foreground">Додайте урок, і він зʼявиться тут разом з учнем, дошкою й оплатою.</p>
          <Button size="sm" className="mt-4 gap-1" onClick={() => onCreateOn(days.find((d) => sameDay(d, today)) ?? days[0])}>
            <Plus size={15} /> Урок
          </Button>
        </div>
      ) : (
        days.map((day, i) => {
          const list = byDay[i];
          const isToday = sameDay(day, today);
          const past = !isToday && day.getTime() < today.getTime();
          // The "now" line goes before today's first lesson that hasn't ended.
          const nextIdx = isToday ? list.findIndex((l) => lessonEndMs(l) > now) : -1;
          return (
            <section key={day.getTime()} ref={i === focusIdx ? focusRef : undefined} aria-label={dayTitle(day, today)}>
              <header
                className={cn(
                  "sticky top-0 z-10 flex items-center gap-2 border-b border-border/40 bg-card/95 px-4 py-2 backdrop-blur",
                  i > 0 && "border-t",
                )}
              >
                <p className={cn("text-sm font-semibold first-letter:uppercase", past && "text-muted-foreground")}>
                  {isToday ? (
                    <span className="mr-1.5 rounded-[6px] bg-primary px-1.5 py-0.5 text-[11px] font-bold text-primary-foreground">
                      Сьогодні
                    </span>
                  ) : null}
                  {dayTitle(day, today, isToday)}
                </p>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                  {list.length > 0 && `${list.length} ${lessonsWord(list.length)}`}
                </span>
                <IconButton label="Додати урок на цей день" onClick={() => onCreateOn(day)}>
                  <Plus size={15} />
                </IconButton>
              </header>
              {list.length === 0 ? (
                <p className="px-4 py-2.5 text-xs text-muted-foreground">Уроків немає</p>
              ) : (
                <ul className="space-y-0.5 p-1.5">
                  {list.map((l, j) => (
                    <LessonRowWithNow key={l.id} showNow={j === nextIdx && l.start.toMillis() > now} now={now}>
                      <LessonRow lesson={l} {...rowProps} />
                    </LessonRowWithNow>
                  ))}
                  {isToday && nextIdx === -1 && <NowLine now={now} />}
                </ul>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}

function dayTitle(day: Date, today: Date, isToday = false): string {
  const date = `${formatDayMonth(day)}`;
  if (isToday) return `${WEEKDAYS_FULL[weekdayIndex(day)]}, ${date}`;
  if (sameDay(day, addDays(today, 1))) return `Завтра, ${date}`;
  return `${WEEKDAYS_FULL[weekdayIndex(day)]}, ${date}`;
}

function LessonRowWithNow({ showNow, now, children }: { showNow: boolean; now: number; children: React.ReactNode }) {
  return (
    <>
      {showNow && <NowLine now={now} />}
      {children}
    </>
  );
}

function NowLine({ now }: { now: number }) {
  return (
    <li aria-hidden className="flex items-center gap-2 px-3 py-0.5">
      <span className="rounded-[6px] bg-[#e07a55] px-1.5 text-[10px] font-bold leading-4 text-white tabular-nums">
        {formatHm(new Date(now))}
      </span>
      <span className="h-px flex-1 bg-[#e07a55]/60" />
    </li>
  );
}

interface LessonRowProps extends Omit<AgendaViewProps, "days" | "lessons" | "backlog" | "focusDay" | "onCreateOn"> {
  lesson: Lesson;
  /** Backlog rows: lessons of other weeks show their date. */
  showDate?: boolean;
}

function LessonRow({ lesson: l, showDate, allLessons, stateOf, now, boardBusy, onOpenLesson, onStatus, onMarkPaid, onOpenBoard }: LessonRowProps) {
  const mode = useCalendarMode();
  const colorOf = useStudentColor();
  const color = colorOf(mode.colorKey(l));
  const status = lessonStatus(l);
  const start = l.start.toDate();
  const end = new Date(lessonEndMs(l));
  const off = status === "canceled" || status === "missed";
  const live = status === "planned" && now >= start.getTime() - 10 * MINUTE_MS && now <= end.getTime();
  const isToday = sameDay(start, new Date(now));
  const open = (el: HTMLElement) => onOpenLesson(l, el.getBoundingClientRect());

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        onClick={(e) => open(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open(e.currentTarget);
          }
        }}
        className={cn(
          "group flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] px-2.5 py-2 cursor-pointer outline-none transition-colors",
          "hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/40",
          live && "bg-primary/[0.04]",
        )}
      >
        <div className="min-w-12 shrink-0 whitespace-nowrap tabular-nums leading-tight">
          <p className={cn("text-sm font-semibold", off && "text-muted-foreground line-through")}>{formatHm(start)}</p>
          <p className="text-[11px] text-muted-foreground">{showDate ? formatDayMonth(start) : formatHm(end)}</p>
        </div>
        <span className={cn("w-1 self-stretch rounded-full", color.dot, off && "opacity-40")} />
        <div className="min-w-0 flex-1">
          <p className={cn("flex items-center gap-1.5 text-sm font-semibold", off && "text-muted-foreground")}>
            {l.groupId && <Users size={13} className="shrink-0" />}
            <span className="truncate">{mode.lessonTitle(l)}</span>
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="truncate">{l.title}</span>
            <span className="shrink-0">· {l.durationMin} хв</span>
            {l.price !== undefined && <span className="shrink-0 tabular-nums">· {uah(l.price)}</span>}
            {l.seriesId && <Repeat size={11} className="shrink-0" aria-label="Щотижня" />}
          </p>
        </div>
        {/* Actions: their own clicks don't open the lesson card. */}
        <div
          className="flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:pl-[4.25rem]"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <RowActions
            lesson={l}
            status={status}
            live={live}
            isToday={isToday}
            allLessons={allLessons}
            stateOf={stateOf}
            now={now}
            busy={boardBusy === l.id}
            onStatus={onStatus}
            onMarkPaid={onMarkPaid}
            onOpenBoard={onOpenBoard}
          />
        </div>
      </div>
    </li>
  );
}

const chip = "inline-flex h-7 items-center gap-1 rounded-[8px] px-2 text-xs font-semibold";

function RowActions({
  lesson: l,
  status,
  live,
  isToday,
  allLessons,
  stateOf,
  now,
  busy,
  onStatus,
  onMarkPaid,
  onOpenBoard,
}: {
  lesson: Lesson;
  status: LessonStatus;
  live: boolean;
  isToday: boolean;
  allLessons: Lesson[];
  stateOf: Map<string, PayState>;
  now: number;
  busy: boolean;
  onStatus: (l: Lesson, s: LessonStatus) => void;
  onMarkPaid: (l: Lesson) => void;
  onOpenBoard: (l: Lesson) => void;
}) {
  if (status === "canceled") return <span className={cn(chip, "bg-muted text-muted-foreground")}>Скасовано</span>;
  if (status === "missed") return <span className={cn(chip, "bg-red-500/10 text-red-700 dark:text-red-300")}>Пропущено</span>;

  // Past and never marked: the one question to answer.
  if (needsStatus(l, now)) {
    return (
      <>
        <span className="text-xs text-muted-foreground max-lg:hidden">Як пройшов?</span>
        <button
          type="button"
          onClick={() => onStatus(l, "done")}
          className={cn(chip, "border border-green-600/30 bg-green-600/10 text-green-800 hover:bg-green-600/20 dark:text-green-300 pointer-coarse:h-9")}
        >
          <Check size={13} strokeWidth={2.5} /> Проведено
        </button>
        <button
          type="button"
          onClick={() => onStatus(l, "missed")}
          className={cn(chip, "text-muted-foreground hover:bg-muted hover:text-foreground pointer-coarse:h-9")}
          title="Учень не прийшов"
        >
          <X size={13} /> Не прийшов
        </button>
      </>
    );
  }

  if (status === "planned") {
    // Upcoming: the board (and the call link) when it's about to start.
    if (!isToday && !live) return null;
    return (
      <>
        {live && <span className={cn(chip, "bg-green-600/10 text-green-800 dark:text-green-300")}>Зараз</span>}
        {l.meetingUrl && live && (
          <a href={l.meetingUrl} target="_blank" rel="noopener noreferrer" className={cn(chip, "bg-primary text-primary-foreground hover:opacity-90 pointer-coarse:h-9")}>
            <Video size={13} /> Приєднатися
          </a>
        )}
        <button
          type="button"
          onClick={() => onOpenBoard(l)}
          disabled={busy}
          className={cn(
            chip,
            "pointer-coarse:h-9",
            live && !l.meetingUrl ? "bg-primary text-primary-foreground hover:opacity-90" : "border border-glass-edge bg-glass shadow-pill hover:bg-glass-strong",
          )}
        >
          {busy ? <Spinner size="sm" /> : <Presentation size={13} />} Дошка
        </button>
      </>
    );
  }

  // Held: what about the money.
  if (l.groupId) {
    const members = groupMembersOf(allLessons, l);
    const settled = members.filter((m) => {
      const s = stateOf.get(m.id);
      return s === "paid" || s === "package";
    }).length;
    const owing = members.some((m) => stateOf.get(m.id) === "debt");
    return (
      <span
        className={cn(chip, owing ? "bg-red-500/10 text-red-700 dark:text-red-300" : "bg-green-600/10 text-green-800 dark:text-green-300")}
        title="Оплата кожного учня — у картці уроку"
      >
        Оплатили {settled}/{members.length}
      </span>
    );
  }
  const pay = stateOf.get(l.id);
  if (pay === "paid") {
    return (
      <span className={cn(chip, "bg-green-600/10 text-green-800 dark:text-green-300")}>
        <Check size={13} strokeWidth={2.5} /> Оплачено
      </span>
    );
  }
  if (pay === "package") return <span className={cn(chip, "bg-violet-500/10 text-violet-800 dark:text-violet-300")}>Абонемент</span>;
  if (pay === "debt") {
    return (
      <>
        <span className="text-xs font-semibold text-red-600 tabular-nums dark:text-red-400">{uah(l.price ?? 0)} борг</span>
        <button
          type="button"
          onClick={() => onMarkPaid(l)}
          className={cn(chip, "border border-glass-edge bg-glass shadow-pill hover:bg-glass-strong pointer-coarse:h-9")}
        >
          <span className="text-[11px] font-bold">₴</span> Оплачено
        </button>
      </>
    );
  }
  return <span className={cn(chip, "bg-muted text-muted-foreground")}>Проведено</span>;
}
