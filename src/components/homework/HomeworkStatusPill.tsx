import { AlarmClock } from "lucide-react";
import type { Homework, HomeworkStatus } from "@/lib/tutor";
import { getHomeworkStatusMeta, homeworkStatusMeta, type HomeworkAudience } from "@/lib/homework-status";
import { cn } from "@/lib/utils";

interface HomeworkStatusPillProps {
  status: HomeworkStatus;
  audience: HomeworkAudience;
  className?: string;
  /** Overdue: says so (and by how long) instead of «Призначено», which would contradict it. */
  overdueLabel?: string;
  /** The homework itself: written tasks then show «Чекає перевірки» / their score. */
  hw?: Pick<Homework, "status" | "source" | "submission" | "review" | "maxScore" | "practiceResult">;
}

/** Colored status chip; the label collapses to icon-only on mobile. */
export function HomeworkStatusPill({ status, audience, className, overdueLabel, hw }: HomeworkStatusPillProps) {
  const meta = hw ? homeworkStatusMeta(hw, audience) : getHomeworkStatusMeta(status, audience);
  const { label, cls, Icon } = overdueLabel
    ? { label: overdueLabel, cls: "text-red-600 dark:text-red-400 bg-red-500/10", Icon: AlarmClock }
    : meta;
  return (
    <span
      title={label}
      className={cn(
        "shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full",
        cls,
        className,
      )}
    >
      <Icon size={12} />
      <span className="hidden sm:inline">{label}</span>
    </span>
  );
}
