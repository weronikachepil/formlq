"use client";

import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { collapseGroupLessons, groupMembersOf, lessonEndMs, type Lesson } from "@/lib/lessons";
import { computeBilling, type LessonPackage } from "@/lib/payments";
import type { StudentGroup } from "@/lib/groups";
import type { Homework } from "@/lib/tutor";
import {
  MONTHS,
  WEEKDAYS_FULL,
  addDays,
  addMonths,
  atMinutes,
  formatDayMonth,
  formatRangeTitle,
  startOfDay,
  startOfWeek,
  weekdayIndex,
} from "@/lib/calendar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CalendarToolbar } from "./CalendarToolbar";
import { StudentFilter } from "./StudentFilter";
import { TimeGridView } from "./TimeGridView";
import { AgendaView } from "./AgendaView";
import { MonthGridView } from "./MonthGridView";
import { LessonPopover } from "./LessonPopover";
import { LessonDialog, lessonDraft, newLessonDraft, type LessonDraft } from "./LessonDialog";
import { useScopePrompt } from "./ScopeDialog";
import { useLessonActions } from "./useLessonActions";
import { needsStatus } from "./lesson-utils";
import { useMediaQuery, useNow } from "./useNow";
import { makeColorOf } from "./colors";
import { StudentColorsProvider } from "./student-colors";
import { cn } from "@/lib/utils";
import { DEFAULT_DURATION_MIN, GRID_FIT, type CalendarStudent, type CalendarView } from "./types";

const VIEW_KEY = "tutor-calendar-view";
const NO_GROUPS: StudentGroup[] = [];
const NO_PACKAGES: LessonPackage[] = [];
const VIEWS: CalendarView[] = ["agenda", "week", "month"];
/** How far back unmarked lessons are still asked about. */
const BACKLOG_DAYS = 60;

/** One deadline per group homework (its members' copies share `assignId`), named after the group. */
function collapseGroupHomework(list: Homework[], groupNames: Map<string, string>): Homework[] {
  const seen = new Set<string>();
  const out: Homework[] = [];
  for (const h of list) {
    if (!h.groupId) {
      out.push(h);
      continue;
    }
    const key = h.assignId ?? h.id;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...h, groupName: groupNames.get(h.groupId) ?? h.groupName });
  }
  return out;
}

function initialView(): CalendarView {
  if (typeof window === "undefined") return "agenda";
  try {
    const saved = window.localStorage.getItem(VIEW_KEY);
    if (saved === "week" || saved === "month") return saved;
  } catch {
    // Storage unavailable (private mode) — fall through to the default.
  }
  // The list answers "what do I have today" best; the day grid it replaced is folded in.
  return "agenda";
}

export interface TutorCalendarViewProps {
  tutorId: string;
  tutorName?: string;
  lessons: Lesson[];
  homework: Homework[];
  students: CalendarStudent[];
  groups?: StudentGroup[];
  /** Prepaid packages: lessons they cover show «Абонемент» instead of a debt. */
  packages?: LessonPackage[];
  /** Preview/testing: start on this view instead of the remembered one. */
  defaultView?: CalendarView;
  /** Preview/testing: start on this date instead of today. */
  defaultDate?: Date;
}

/** Google-Calendar-style tutor schedule: week/day/month views, drag & drop, stats. */
export function TutorCalendarView({
  tutorId,
  tutorName,
  lessons: serverLessons,
  homework,
  students,
  groups = NO_GROUPS,
  packages = NO_PACKAGES,
  defaultView,
  defaultDate,
}: TutorCalendarViewProps) {
  const now = useNow();
  const isPhone = useMediaQuery("(max-width: 639px)");
  const [view, setViewState] = useState<CalendarView>(() => defaultView ?? initialView());
  const [anchor, setAnchor] = useState(() => startOfDay(defaultDate ?? new Date()));
  // The list scrolls to this day (picked or opened from the month); null: today.
  const [focusDay, setFocusDay] = useState<Date | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [open, setOpen] = useState<{ id: string; rect: DOMRect } | null>(null);
  const [draft, setDraft] = useState<LessonDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Lesson | null>(null);

  const scope = useScopePrompt();
  const actions = useLessonActions({
    tutorId,
    tutorName,
    serverLessons,
    students,
    groups,
    askScope: scope.ask,
  });
  const lessons = actions.lessons;
  // Groups get their own colours alongside the students'.
  const colorOf = useMemo(
    () => makeColorOf([...students.map((s) => s.studentId), ...groups.map((g) => g.id)]),
    [students, groups],
  );
  const groupNames = useMemo(() => new Map(groups.map((g) => [g.id, g.name])), [groups]);

  const setView = (v: CalendarView) => {
    setViewState(v);
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Not critical: the view just won't be remembered.
    }
  };

  // Visible range [from, to) and its title.
  const { days, from, to, title } = useMemo(() => {
    if (view === "day") {
      return {
        days: [anchor],
        from: anchor,
        to: addDays(anchor, 1),
        title: `${WEEKDAYS_FULL[weekdayIndex(anchor)]}, ${formatDayMonth(anchor)} ${anchor.getFullYear()}`,
      };
    }
    if (view === "week" || view === "agenda") {
      const start = startOfWeek(anchor);
      const list = Array.from({ length: 7 }, (_, i) => addDays(start, i));
      return { days: list, from: start, to: addDays(start, 7), title: formatRangeTitle(start, list[6]) };
    }
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    return { days: [], from: start, to: addMonths(start, 1), title: `${MONTHS[anchor.getMonth()]} ${anchor.getFullYear()}` };
  }, [view, anchor]);

  const visibleLessons = useMemo(
    () => (hidden.size ? lessons.filter((l) => !hidden.has(l.studentId)) : lessons),
    [lessons, hidden],
  );
  const visibleHomework = useMemo(
    () => (hidden.size ? homework.filter((h) => !hidden.has(h.studentId)) : homework),
    [homework, hidden],
  );
  const billing = useMemo(() => computeBilling(lessons, packages), [lessons, packages]);
  // On the grids a group lesson is one block, and group homework one deadline chip.
  const displayLessons = useMemo(() => collapseGroupLessons(visibleLessons, groupNames), [visibleLessons, groupNames]);
  const displayHomework = useMemo(() => collapseGroupHomework(visibleHomework, groupNames), [visibleHomework, groupNames]);
  // The grids flag unpaid lessons: one a package covers is paid as far as they're concerned.
  const gridLessons = useMemo(
    () => displayLessons.map((l) => (billing.stateOf.get(l.id) === "package" ? { ...l, paid: true } : l)),
    [displayLessons, billing],
  );
  // Held lessons of earlier weeks still waiting for "проведено / не прийшов".
  const backlog = useMemo(() => {
    const since = from.getTime() - BACKLOG_DAYS * 86400000;
    return displayLessons.filter((l) => {
      const s = l.start.toMillis();
      return s >= since && s < from.getTime() && needsStatus(l, now);
    });
  }, [displayLessons, from, now]);

  const step = (dir: 1 | -1) => {
    setFocusDay(null);
    if (view === "day") setAnchor(addDays(anchor, dir));
    else if (view === "week" || view === "agenda") setAnchor(addDays(anchor, 7 * dir));
    else setAnchor(addMonths(anchor, dir));
  };

  const pickDate = (d: Date) => {
    setAnchor(startOfDay(d));
    setFocusDay(startOfDay(d));
  };

  /** A day from the month or the week header: that day in the list. */
  const openDay = (d: Date) => {
    pickDate(d);
    setView("agenda");
  };

  const create = (start: Date, durationMin: number) => {
    if (students.length === 0) {
      toast.error("Спершу додайте учнів, щоб планувати заняття");
      return;
    }
    setOpen(null);
    // With the filter narrowed to one student, new lessons default to them.
    const shown = students.filter((s) => !hidden.has(s.studentId));
    const studentId = (shown.length === 1 ? shown[0] : students[0]).studentId;
    setDraft(newLessonDraft(start, durationMin, studentId, lessons));
  };

  /** «+» of a day in the list: right after that day's last lesson, the next hour today, else 16:00. */
  const createOn = (day: Date) => {
    const dayEnd = addDays(day, 1).getTime();
    const dayLessons = displayLessons.filter((l) => l.start.toMillis() >= day.getTime() && l.start.toMillis() < dayEnd);
    let t = atMinutes(day, 16 * 60);
    const lastEnd = Math.max(0, ...dayLessons.map(lessonEndMs));
    if (lastEnd) t = new Date(lastEnd);
    if (t.getTime() < now && day.getTime() <= now && now < dayEnd) {
      t = new Date(now);
      t.setHours(t.getHours() + 1, 0, 0, 0);
    }
    create(t, DEFAULT_DURATION_MIN);
  };

  /** Marks paid at once; the toast offers to take it back (a mis-tap costs nothing). */
  const markPaid = (l: Lesson) => {
    void actions.togglePaid(l).then((ok) => {
      if (!ok) return;
      toast(
        (t) => (
          <span className="flex items-center gap-3 text-sm">
            Оплату записано
            <button
              type="button"
              className="font-semibold underline underline-offset-4"
              onClick={() => {
                toast.dismiss(t.id);
                void actions.togglePaid({ ...l, paid: true });
              }}
            >
              Скасувати
            </button>
          </span>
        ),
        { duration: 5000 },
      );
    });
  };

  const createFromToolbar = () => {
    const t = new Date(now);
    if (t >= from && t < to) {
      // Next full hour today.
      t.setHours(t.getHours() + 1, 0, 0, 0);
      create(t, DEFAULT_DURATION_MIN);
    } else {
      create(atMinutes(anchor, 16 * 60), DEFAULT_DURATION_MIN);
    }
  };

  const openLesson = useCallback((l: Lesson, rect: DOMRect) => setOpen({ id: l.id, rect }), []);
  const closePopover = useCallback(() => setOpen(null), []);
  const openedLesson = open ? lessons.find((l) => l.id === open.id) : undefined;
  const openedMembers = openedLesson?.groupId ? groupMembersOf(lessons, openedLesson) : undefined;
  const openedGroupName = openedLesson?.groupId ? (groupNames.get(openedLesson.groupId) ?? openedLesson.groupName) : undefined;

  const removeOpened = (l: Lesson) => {
    setOpen(null);
    if (l.seriesId) void actions.removeLesson(l);
    else setConfirmDelete(l);
  };


  return (
    <StudentColorsProvider value={colorOf}>
      <div className="flex flex-col gap-3">
          <CalendarToolbar
            title={title}
            view={view}
            views={VIEWS}
            onView={(v) => {
              setFocusDay(null);
              setView(v);
            }}
            onToday={() => {
              setAnchor(startOfDay(new Date()));
              setFocusDay(null);
            }}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onPickDate={pickDate}
            anchor={anchor}
            onAdd={createFromToolbar}
            canAdd={students.length > 0}
            todayInView={now >= from.getTime() && now < to.getTime()}
            filter={<StudentFilter students={students} hidden={hidden} onHiddenChange={setHidden} />}
          />
          {students.length === 0 && (
            <p className="text-sm text-muted-foreground">Додайте учнів, щоб планувати заняття.</p>
          )}

          <div className={cn("rounded-[18px] border border-border/50 bg-card overflow-hidden", GRID_FIT)}>
            {view === "agenda" ? (
              <AgendaView
                days={days}
                lessons={displayLessons}
                allLessons={lessons}
                backlog={backlog}
                focusDay={focusDay}
                stateOf={billing.stateOf}
                now={now}
                boardBusy={actions.boardBusy}
                onOpenLesson={openLesson}
                onStatus={(l, s) => void actions.setStatus(l, s)}
                onMarkPaid={markPaid}
                onOpenBoard={(l) => void actions.openBoard(l)}
                onCreateOn={createOn}
              />
            ) : view === "month" ? (
              <MonthGridView
                anchor={anchor}
                lessons={gridLessons}
                homework={displayHomework}
                now={now}
                onOpenLesson={openLesson}
                onDayClick={openDay}
                onCreateAt={(d) => create(atMinutes(d, 16 * 60), DEFAULT_DURATION_MIN)}
              />
            ) : (
              <TimeGridView
                days={days}
                lessons={gridLessons}
                homework={displayHomework}
                now={now}
                showSelection={!!draft && !draft.id}
                onOpenLesson={openLesson}
                onCreate={create}
                onMove={(l, start, dur) => void actions.moveLesson(l, start, dur)}
                onDayClick={openDay}
              />
            )}
          </div>

        {open && openedLesson && (
          <LessonPopover
            lesson={openedLesson}
            members={openedMembers}
            groupName={openedGroupName}
            anchor={open.rect}
            asDialog={isPhone}
            now={now}
            homework={homework}
            payState={billing.stateOf.get(openedLesson.id)}
            boardBusy={actions.boardBusy === openedLesson.id}
            onClose={closePopover}
            onStatus={(s) => void actions.setStatus(openedLesson, s)}
            onTogglePaid={(l) => void actions.togglePaid(l)}
            onEdit={() => {
              setOpen(null);
              setDraft(lessonDraft(openedLesson, lessons));
            }}
            onDelete={() => removeOpened(openedLesson)}
            onOpenBoard={() => void actions.openBoard(openedLesson)}
          />
        )}

        <LessonDialog
          draft={draft}
          students={students}
          groups={groups}
          lessons={lessons}
          onClose={() => setDraft(null)}
          onSave={actions.saveLesson}
        />

        <ConfirmDialog
          open={!!confirmDelete}
          title="Видалити урок?"
          description={confirmDelete?.groupId ? "Урок зникне з календаря у вас і в учнів групи." : "Урок зникне з календаря у вас і в учня."}
          onConfirm={() => {
            const l = confirmDelete;
            setConfirmDelete(null);
            if (l) void actions.removeLesson(l);
          }}
          onCancel={() => setConfirmDelete(null)}
        />

        {scope.dialog}
      </div>
    </StudentColorsProvider>
  );
}
