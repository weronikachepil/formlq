import Link from "next/link";
import { CalendarClock, ChevronRight } from "lucide-react";
import type { Homework } from "@/lib/tutor";
import { formatDueCountdown, isHomeworkOverdue, type HomeworkAudience } from "@/lib/homework-status";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { HomeworkStatusPill } from "./HomeworkStatusPill";

interface HomeworkListItemProps {
  hw: Homework;
  href: string;
  audience: HomeworkAudience;
  /** Second line under the title. Defaults to the due date (if any). */
  subtitle?: React.ReactNode;
  /** Red border for overdue homework. */
  overdue?: boolean;
  /** Compact nested variant (inside a section card): smaller radius, no chevron. */
  compact?: boolean;
  /** Current time: overdue homework then says «Прострочено на 2 дні» instead of its status. */
  now?: number;
  /** A button beside the status (e.g. a quick action); sits above the row's link. */
  action?: React.ReactNode;
}

/** Homework row used in student/tutor/admin homework lists. */
export function HomeworkListItem({
  hw,
  href,
  audience,
  subtitle,
  overdue,
  compact,
  now,
  action,
}: HomeworkListItemProps) {
  const line =
    subtitle ?? (hw.dueAt ? <HomeworkDue hw={hw} /> : hw.status !== "completed" && !compact ? "без терміну" : null);
  const late = now !== undefined && hw.dueAt && isHomeworkOverdue(hw, now) ? formatDueCountdown(hw.dueAt.toMillis(), now) : null;
  const overdueLabel = late ? late[0].toUpperCase() + late.slice(1) : undefined;

  return (
    <div
      className={cn(
        "relative w-full text-left border flex items-center group transition-all",
        compact
          ? "rounded-xl bg-background px-3 py-2 gap-2.5"
          : "rounded-2xl bg-card px-4 py-3 gap-3",
        overdue
          ? "border-red-500/30 hover:border-red-500/50"
          : cn(
              "border-border/50 hover:border-border/80",
              compact ? "hover:bg-muted/40" : "hover:bg-muted/30",
            ),
      )}
    >
      <div className="flex-1 min-w-0">
        {/* The title is the link; it stretches over the whole row. */}
        <Link
          href={href}
          className={cn(
            "block text-sm truncate outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] focus-visible:underline",
            compact ? "font-medium" : "font-semibold",
          )}
        >
          {hw.title}
        </Link>
        {line && <p className="text-xs text-muted-foreground truncate">{line}</p>}
      </div>
      {action && <div className="relative z-10 shrink-0">{action}</div>}
      <HomeworkStatusPill status={hw.status} audience={audience} overdueLabel={overdueLabel} hw={hw} />
      {!compact && (
        <ChevronRight
          size={14}
          className="text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0"
        />
      )}
    </div>
  );
}

/** "до 12 жовт." with a calendar icon; pass `withTime` for the hour too. */
export function HomeworkDue({
  hw,
  withTime,
  className,
}: {
  hw: Pick<Homework, "dueAt">;
  withTime?: boolean;
  className?: string;
}) {
  if (!hw.dueAt) return null;
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <CalendarClock size={11} /> до{" "}
      {formatDate(
        hw.dueAt,
        withTime
          ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
          : { day: "numeric", month: "short" },
      )}
    </span>
  );
}
