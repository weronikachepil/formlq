"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Map as MapIcon } from "lucide-react";
import { EXAM_FORMATS, NMT_2026_MAP, NMT_2026_VARIANTS, nmtTopic } from "@/lib/nmt-topics";
import { masteryLabel, type TopicProgress } from "@/lib/topic-progress";
import { cn } from "@/lib/utils";

const DOT = { none: "bg-muted-foreground/25", low: "bg-amber-500", mid: "bg-blue-500", high: "bg-green-500" } as const;

/**
 * The exam as 22 numbered cells: what each task number tested on НМТ-2026, linked to the topic,
 * with the student's mastery of it as a dot. Answers "what will №N be and am I ready for it".
 */
const noop = () => () => {};

export function ExamMap({ progress }: { progress: Record<string, TopicProgress> }) {
  // On phones the 22 cells are a long column: start folded, the topics list matters more there.
  const wide = useSyncExternalStore(noop, () => window.matchMedia("(min-width: 640px)").matches, () => true);
  return (
    <details className="group rounded-[18px] bg-card" open={wide}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-0.5 p-5 sm:px-6">
        <MapIcon size={17} className="text-muted-foreground" />
        <span className="font-heading text-base font-bold">Що під яким номером на НМТ</span>
        <span className="w-full text-xs text-muted-foreground sm:ml-auto sm:w-auto">
          За {NMT_2026_VARIANTS} варіантами НМТ-2026
          <span className="group-open:hidden"> · Показати</span>
        </span>
      </summary>
      <div className="space-y-4 px-5 pb-5 sm:px-6">
        {EXAM_FORMATS.map((f) => (
          <div key={f.id}>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              №{f.from}–{f.to} · {f.label} · {f.points}
            </p>
            <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {NMT_2026_MAP.filter((s) => s.n >= f.from && s.n <= f.to).map((s) => {
                const [mainId, variants] = s.topics[0];
                const main = nmtTopic(mainId);
                if (!main) return null;
                const others = s.topics.slice(1).map(([id]) => nmtTopic(id)?.name).filter(Boolean);
                const { tone, label } = masteryLabel(progress[mainId]);
                // A number is "stable" when one topic owns most variants.
                const stable = variants / NMT_2026_VARIANTS >= 0.8;
                return (
                  <li key={s.n}>
                    <Link
                      href={`/dashboard/topics/${mainId}`}
                      title={others.length ? `Також траплялося: ${others.join(", ")}` : undefined}
                      className="flex h-full gap-2.5 rounded-[12px] border border-border px-3 py-2.5 hover:bg-muted/40"
                    >
                      <span className="w-7 shrink-0 font-heading text-base font-bold tabular-nums">{s.n}</span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 break-words text-[13px] font-semibold leading-snug">{main.name}</span>
                        <span className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} aria-label={label} />
                          {stable ? "щоразу" : `у ${variants} з ${NMT_2026_VARIANTS}`}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className={cn("size-1.5 rounded-full", DOT.none)} /> не почато</span>
          <span className="flex items-center gap-1.5"><span className={cn("size-1.5 rounded-full", DOT.low)} /> почато</span>
          <span className="flex items-center gap-1.5"><span className={cn("size-1.5 rounded-full", DOT.mid)} /> добре</span>
          <span className="flex items-center gap-1.5"><span className={cn("size-1.5 rounded-full", DOT.high)} /> освоєно</span>
        </p>
      </div>
    </details>
  );
}
