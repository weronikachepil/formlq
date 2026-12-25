"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Target } from "lucide-react";
import { NMT_TOPICS } from "@/lib/nmt-topics";
import { mastery, masteryLabel, subscribeTopicProgress, type ProgressMap } from "@/lib/topic-progress";
import { cn } from "@/lib/utils";

const BAR = { none: "bg-muted", low: "bg-amber-500", mid: "bg-blue-500", high: "bg-green-500" } as const;

/**
 * For the tutor: the student's НМТ topic practice — topics they've started, weakest first, so it's
 * clear what to give next. Each row offers to set that topic as homework.
 */
export function StudentTopicsCard({ studentId }: { studentId: string }) {
  const [progress, setProgress] = useState<ProgressMap | null>(null);
  useEffect(() => subscribeTopicProgress(studentId, setProgress), [studentId]);

  if (!progress) return null;
  const started = NMT_TOPICS.filter((t) => (progress[t.id]?.answered ?? 0) > 0).sort(
    (a, b) => mastery(progress[a.id]) - mastery(progress[b.id]),
  );

  return (
    <section className="space-y-3 rounded-[18px] bg-card p-4">
      <div className="flex items-center gap-2">
        <Target size={16} className="text-muted-foreground" />
        <h2 className="text-sm font-bold">Підготовка до НМТ</h2>
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
          {started.length} / {NMT_TOPICS.length} тем
        </span>
      </div>
      {started.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          Учень ще не тренувався за темами.{" "}
          <Link href={`/tutor/homework/new?student=${studentId}&kind=topic`} className="font-semibold text-foreground hover:underline">
            Задати тему
          </Link>
        </p>
      ) : (
        <ul className="space-y-2.5">
          {started.slice(0, 8).map((t) => {
            const p = progress[t.id];
            const { label, tone } = masteryLabel(p);
            return (
              <li key={t.id} className="group">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate font-medium">{t.name}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {p.correct}/{p.answered} · {label}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <span className={cn("block h-full rounded-full", BAR[tone])} style={{ width: `${Math.round(mastery(p) * 100)}%` }} />
                  </span>
                  <Link
                    href={`/tutor/homework/new?student=${studentId}&kind=topic&topic=${t.id}`}
                    className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                  >
                    Задати
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
