"use client";

import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { ChevronDown, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { MiniCalendar } from "@/components/calendar/MiniCalendar";
import { VIEW_LABEL, type CalendarView } from "./types";

const DEFAULT_VIEWS: CalendarView[] = ["day", "week", "month"];
const NO_MARKS = new Map();

/** The title as a button: opens a month to jump to any date. */
function DateJump({ title, className, anchor, onPick }: { title: string; className: string; anchor?: Date; onPick: (d: Date) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className="group inline-flex max-w-full items-center gap-1 rounded-[10px] px-1.5 py-1 -mx-1.5 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 data-[popup-open]:bg-muted"
        aria-label={`${title}. Обрати дату`}
      >
        <h2 className={className}>{title}</h2>
        <ChevronDown size={16} className="shrink-0 text-muted-foreground transition-transform group-data-[popup-open]:rotate-180" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-50 outline-none">
          <Popover.Popup className="w-72 rounded-[18px] shadow-glass-lg outline-none" aria-label="Перейти до дати">
            <MiniCalendar
              key={anchor ? `${anchor.getFullYear()}-${anchor.getMonth()}` : "now"}
              initialMonth={anchor}
              marks={NO_MARKS}
              dots={false}
              selected={anchor ?? null}
              onSelect={(d) => {
                // Clicking the selected day again gives null: just close.
                if (d) onPick(d);
                setOpen(false);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

interface CalendarToolbarProps {
  title: string;
  view: CalendarView;
  onView: (v: CalendarView) => void;
  /** Which views the switch offers (default: day, week, month). */
  views?: CalendarView[];
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  /** Given: the title opens a month picker to jump to any date. */
  onPickDate?: (d: Date) => void;
  /** The date the picker highlights. */
  anchor?: Date;
  /** "+ Урок" button; omitted on read-only calendars. */
  onAdd?: () => void;
  canAdd?: boolean;
  /** Today is already on screen: «Сьогодні» would do nothing. */
  todayInView?: boolean;
  /** Extra control before the view switch (the students filter). */
  filter?: React.ReactNode;
}

export function CalendarToolbar({
  title,
  view,
  onView,
  views = DEFAULT_VIEWS,
  onToday,
  onPrev,
  onNext,
  onPickDate,
  anchor,
  onAdd,
  canAdd,
  todayInView,
  filter,
}: CalendarToolbarProps) {
  const titleCls = "font-heading font-bold text-sm sm:text-lg leading-tight truncate first-letter:uppercase";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={onToday}
        disabled={todayInView}
        title={todayInView ? "Сьогоднішній день уже на екрані" : "Перейти до сьогодні"}
      >
        Сьогодні
      </Button>
      <div className="flex items-center">
        <IconButton size="md" label="Назад" onClick={onPrev}>
          <ChevronLeft size={18} />
        </IconButton>
        <IconButton size="md" label="Вперед" onClick={onNext}>
          <ChevronRight size={18} />
        </IconButton>
      </div>
      <div className="min-w-0 flex-1">
        {onPickDate ? (
          <DateJump title={title} className={titleCls} anchor={anchor} onPick={onPickDate} />
        ) : (
          <h2 className={titleCls}>{title}</h2>
        )}
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        {filter}
        <div
          role="tablist"
          aria-label="Вигляд календаря"
          className="flex flex-1 sm:flex-none rounded-full border border-glass-edge bg-glass p-0.5 shadow-pill"
        >
          {views.map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => onView(v)}
              className={cn(
                "flex-1 sm:flex-none h-9 sm:h-7 px-3.5 rounded-full text-[13px] sm:text-xs font-semibold transition-all",
                view === v
                  ? "bg-primary text-primary-foreground shadow-pill-dark"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {VIEW_LABEL[v]}
            </button>
          ))}
        </div>
        {onAdd && (
          <Button size="sm" onClick={onAdd} disabled={!canAdd} className="gap-1 max-sm:px-2.5" aria-label="Новий урок">
            <Plus size={15} /> <span className="max-sm:hidden">Урок</span>
          </Button>
        )}
      </div>
    </div>
  );
}
