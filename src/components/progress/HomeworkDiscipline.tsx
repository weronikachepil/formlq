"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Clock, Hourglass, type LucideIcon } from "lucide-react";
import type { HomeworkDiscipline as Discipline } from "@/lib/progress";
import { pluralize } from "@/lib/format";
import { SectionLabel } from "@/components/ui/section-label";

const HW_FORMS: [string, string, string] = ["домашнє", "домашні", "домашніх"];

/**
 * Bar order: done parts first, then not done, so the two warm hues (late, overdue) never touch —
 * checked with the dataviz validator for both themes. Each part also has an icon and a number.
 */
const PARTS: { key: "onTime" | "late" | "active" | "overdue"; label: string; Icon: LucideIcon; fill: string; tone: string }[] = [
  { key: "onTime", label: "Вчасно", Icon: CheckCircle2, fill: "bg-[#16a34a]", tone: "text-green-600 dark:text-green-400 bg-green-500/10" },
  { key: "late", label: "Із запізненням", Icon: Clock, fill: "bg-[#d97706]", tone: "text-amber-600 dark:text-amber-400 bg-amber-500/10" },
  { key: "active", label: "В роботі", Icon: Hourglass, fill: "bg-[#2563eb] dark:bg-[#3b82f6]", tone: "text-blue-600 dark:text-blue-400 bg-blue-500/10" },
  { key: "overdue", label: "Прострочено", Icon: AlertCircle, fill: "bg-[#dc2626] dark:bg-[#ef4444]", tone: "text-red-600 dark:text-red-400 bg-red-500/10" },
];

/** How the student keeps up with homework: on time, late, in progress, overdue. */
export function HomeworkDiscipline({ d }: { d: Discipline }) {
  const finished = d.onTime + d.late;
  const parts = PARTS.filter((p) => d[p.key] > 0);

  return (
    <section className="rounded-[18px] bg-card p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionLabel>Домашні завдання</SectionLabel>
        <Link
          href="/dashboard/homework"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
        >
          Усі <ArrowRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-[12px] bg-muted/70 px-3 py-2.5 min-w-0">
          <p className="truncate text-xs text-muted-foreground">Здано вчасно</p>
          <p className="font-heading text-xl font-bold tabular-nums">
            {finished ? `${d.onTime} з ${finished}` : "—"}
          </p>
        </div>
        <div className="rounded-[12px] bg-muted/70 px-3 py-2.5 min-w-0">
          <p className="truncate text-xs text-muted-foreground">Середній результат</p>
          <p className="font-heading text-xl font-bold tabular-nums">{d.averagePct === null ? "—" : `${d.averagePct}%`}</p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs text-muted-foreground">Усього {pluralize(d.total, HW_FORMS)}</p>
        {/* 2px gaps between parts; the numbers are in the legend, so the bar itself needs no text. */}
        <div className="flex h-3 gap-0.5" aria-hidden>
          {parts.map((p) => (
            <div
              key={p.key}
              className={`${p.fill} h-full rounded-[4px] min-w-1.5`}
              style={{ flexGrow: d[p.key], flexBasis: 0 }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {parts.map(({ key, label, Icon, tone }) => (
            <li key={key} className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-xs font-semibold ${tone}`}>
              <Icon size={13} aria-hidden />
              {label}
              <span className="tabular-nums">{d[key]}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
