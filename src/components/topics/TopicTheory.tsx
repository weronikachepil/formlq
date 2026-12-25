"use client";

import { BookOpen } from "lucide-react";
import { examSlots, NMT_2026_VARIANTS, type NmtTopic } from "@/lib/nmt-topics";
import { MathText } from "@/components/MathText";
import { cn } from "@/lib/utils";

/** What's in the official reference sheet vs what to know by heart, plus traps. */
export function TopicTheory({
  topic,
  collapsed,
  title = "Теорія",
  compact = false,
}: {
  topic: NmtTopic;
  collapsed: boolean;
  /** "Шпаргалка" when a full lesson is shown above it. */
  title?: string;
  /** One column, for the narrow side panel next to a practice series. */
  compact?: boolean;
}) {
  const body = (
    <div className={cn("grid gap-4 p-5 pt-0 sm:p-6 sm:pt-0", !compact && "sm:grid-cols-2")}>
      <Block title="Знати напам'ять" hint="Цього немає в довідці НМТ" items={topic.memo} strong />
      <Block
        title="Є в довідці НМТ"
        hint={topic.ref.length ? "Видадуть на іспиті — знайте, де шукати" : undefined}
        items={topic.ref.length ? topic.ref : ["До цієї теми в довідці формул немає — усе треба знати самому."]}
      />
      {topic.traps && topic.traps.length > 0 && (
        <div className={cn(!compact && "sm:col-span-2")}>
          <Block title="Типові пастки" items={topic.traps} tone="amber" />
        </div>
      )}
      {examSlots(topic.id).length > 0 && (
        <p className={cn("text-xs text-muted-foreground", !compact && "sm:col-span-2")}>
          На НМТ-2026:{" "}
          {examSlots(topic.id)
            .map((x) => `№${x.n} (${x.variants} з ${NMT_2026_VARIANTS} варіантів)`)
            .join(", ")}
        </p>
      )}
      {topic.seen && (
        <p className={cn("text-xs text-muted-foreground", !compact && "sm:col-span-2")} title="Д26 — демоваріант НМТ-2026, Н25 — НМТ-2025">
          Також траплялося: {topic.seen.replace(/Д26/g, "демо 2026").replace(/Н25/g, "НМТ-2025")}
        </p>
      )}
    </div>
  );
  return (
    <details open={!collapsed} className="group rounded-[18px] bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-5 sm:px-6">
        <BookOpen size={17} className="text-muted-foreground" />
        <span className="font-heading text-base font-bold">{title}</span>
        <span className="ml-auto text-xs text-muted-foreground group-open:hidden">Показати</span>
      </summary>
      {body}
    </details>
  );
}

function Block({
  title,
  hint,
  items,
  strong,
  tone,
}: {
  title: string;
  hint?: string;
  items: string[];
  strong?: boolean;
  tone?: "amber";
}) {
  return (
    <div
      className={
        tone === "amber"
          ? "rounded-[12px] bg-amber-500/[0.07] p-4"
          : strong
            ? "rounded-[12px] border border-foreground/15 p-4"
            : "rounded-[12px] bg-muted/50 p-4"
      }
    >
      <p className="text-sm font-bold">{title}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed">
        {items.map((x) => (
          <li key={x} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground/40" />
            <MathText text={x} />
          </li>
        ))}
      </ul>
    </div>
  );
}
