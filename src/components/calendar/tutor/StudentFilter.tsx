"use client";

import { Popover } from "@base-ui/react/popover";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { menuPopupCls } from "@/components/ui/menu-styles";
import { useStudentColor } from "./student-colors";
import type { CalendarStudent } from "./types";

function Checkbox({ checked, className }: { checked: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "w-4 h-4 rounded-[5px] border flex items-center justify-center shrink-0 transition-colors",
        checked ? "border-transparent text-white" : "border-foreground/25 bg-glass",
        className,
      )}
    >
      {checked && <Check size={11} strokeWidth={3} />}
    </span>
  );
}

interface StudentFilterProps {
  students: CalendarStudent[];
  hidden: Set<string>;
  onHiddenChange: (next: Set<string>) => void;
}

/** «Учні: Усі ▾» next to the view switch — which students' lessons the grid shows. */
export function StudentFilter({ students, hidden, onHiddenChange }: StudentFilterProps) {
  const studentColor = useStudentColor();
  if (students.length === 0) return null;

  const allShown = hidden.size === 0;
  const shown = students.filter((s) => !hidden.has(s.studentId));
  const summary = allShown
    ? "Усі учні"
    : shown.length === 0
      ? "Нікого"
      : shown.length === 1
        ? shown[0].studentName
        : `${shown.length} з ${students.length}`;

  const toggle = (id: string) => {
    const next = new Set(hidden);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onHiddenChange(next);
  };

  return (
    <Popover.Root>
      <Popover.Trigger
        className={cn(
          "inline-flex h-8 max-w-48 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          allShown
            ? "border-glass-edge bg-glass text-foreground hover:bg-muted"
            : "border-transparent bg-primary/10 text-foreground",
        )}
        aria-label={`Учні в календарі: ${summary}`}
      >
        <span className="flex -space-x-1 shrink-0">
          {shown.slice(0, 4).map((st) => (
            <span key={st.studentId} className={cn("w-2.5 h-2.5 rounded-full ring-2 ring-card", studentColor(st.studentId).dot)} />
          ))}
        </span>
        <span className={cn("truncate", allShown && "max-xl:hidden")}>{summary}</span>
        <ChevronDown size={14} className="shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end" className="z-50 outline-none">
          <Popover.Popup className={menuPopupCls} aria-label="Чиї уроки показувати">
            <button
              type="button"
              role="checkbox"
              aria-checked={allShown}
              onClick={() => onHiddenChange(allShown ? new Set(students.map((s) => s.studentId)) : new Set())}
              className="w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm font-semibold hover:bg-muted transition-colors"
            >
              <Checkbox checked={allShown} className={allShown ? "bg-primary text-primary-foreground" : undefined} />
              Усі
            </button>
            <div className="my-1 h-px bg-border/60" />
            {students.map((s) => {
              const on = !hidden.has(s.studentId);
              return (
                <button
                  key={s.studentId}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(s.studentId)}
                  className="w-full flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-sm text-left hover:bg-muted transition-colors"
                >
                  <Checkbox checked={on} className={on ? studentColor(s.studentId).dot : undefined} />
                  <span className="truncate">{s.studentName}</span>
                </button>
              );
            })}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
