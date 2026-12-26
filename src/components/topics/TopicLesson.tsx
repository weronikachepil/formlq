"use client";

import { useState } from "react";
import { ChevronDown, GraduationCap, Lightbulb } from "lucide-react";
import type { TopicLesson as Lesson } from "@/lib/nmt-theory/types";
import { Figure } from "@/components/figures/Figure";
import { LessonText as Paragraph, Rich } from "@/components/topics/LessonText";
import { cn } from "@/lib/utils";

/** Long display formulas scroll sideways instead of widening the page on phones. */
const MATH_FIT =
  "min-w-0 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1";

/** The explanation: intro, then short titled blocks. */
export function TopicLesson({ lesson, collapsed }: { lesson: Lesson; collapsed: boolean }) {
  return (
    <details open={!collapsed} className="group rounded-[18px] bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-5 sm:px-6">
        <GraduationCap size={17} className="text-muted-foreground" />
        <span className="font-heading text-base font-bold">Теорія</span>
        <span className="ml-auto text-xs text-muted-foreground group-open:hidden">Показати</span>
      </summary>
      <div className={cn("space-y-6 px-5 pb-6 text-[15px] leading-relaxed sm:px-6", MATH_FIT)}>
        <p className="text-muted-foreground">
          <Rich text={lesson.intro} />
        </p>
        {lesson.blocks.map((b, i) => (
          <section key={b.title} className="space-y-2.5">
            <h3 className="font-heading text-base font-bold">
              <span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>
              {b.title}
            </h3>
            {b.body.map((t, j) => (
              <Paragraph key={j} text={t} />
            ))}
            {b.figure && <Figure figure={b.figure} className="py-1" />}
          </section>
        ))}
      </div>
    </details>
  );
}

/** Worked examples: the student tries first, the solution opens on demand. */
export function WorkedExamples({ examples, collapsed }: { examples: Lesson["examples"]; collapsed: boolean }) {
  return (
    <details open={!collapsed} className="group rounded-[18px] bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-5 sm:px-6">
        <Lightbulb size={17} className="text-muted-foreground" />
        <span className="font-heading text-base font-bold">Розібрані приклади</span>
        <span className="text-sm text-muted-foreground">· {examples.length}</span>
        <span className="ml-auto text-xs text-muted-foreground group-open:hidden">Показати</span>
      </summary>
      <div className={cn("space-y-3 px-5 pb-6 sm:px-6", MATH_FIT)}>
        <p className="text-sm text-muted-foreground">Спершу спробуйте розв’язати самостійно, потім звіртеся з розв’язанням.</p>
        {examples.map((ex, i) => (
          <Example key={i} n={i + 1} ex={ex} />
        ))}
      </div>
    </details>
  );
}

function Example({ n, ex }: { n: number; ex: Lesson["examples"][number] }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="rounded-[12px] border border-border p-4 text-[15px] leading-relaxed">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-bold">Приклад {n}</span>
        {ex.source && (
          <span className="rounded-[6px] bg-violet-500/10 px-1.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
            {ex.source}
          </span>
        )}
      </div>
      <div className="mt-2 space-y-2">
        <Paragraph text={ex.problem} />
      </div>
      {ex.figure && <Figure figure={ex.figure} className="mt-3" />}
      {ex.options && ex.options.length > 0 && (
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {ex.options.map((o) => (
            <li key={o} className="rounded-[8px] bg-muted/50 px-3 py-1.5">
              <Rich text={o} />
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-1 inline-flex items-center gap-1 py-2 text-sm font-semibold text-primary hover:underline"
      >
        {open ? "Сховати розв’язання" : "Показати розв’язання"}
        <ChevronDown size={15} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mt-3 space-y-3 border-t border-border pt-3">
          <ol className="space-y-2.5">
            {ex.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-muted text-xs font-bold tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <Paragraph text={s} />
                </div>
              </li>
            ))}
          </ol>
          <p className="rounded-[8px] bg-emerald-500/10 px-3 py-2 font-semibold text-emerald-800 dark:text-emerald-300">
            Відповідь: <Rich text={ex.answer} />
          </p>
        </div>
      )}
    </article>
  );
}
