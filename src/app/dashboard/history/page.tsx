"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { Share2, Download, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";
import { queryKeys, STALE } from "@/lib/queryKeys";
import { useAuth } from "@/context/AuthContext";
import { getUserResults, type TestResult } from "@/lib/tests";
import { getStudentHomework } from "@/lib/tutor";
import { homeworkDiscipline } from "@/lib/progress";
import { progressFileName, progressWorkbook } from "@/lib/progress-export";
import { pluralize, PLURAL } from "@/lib/format";
import { useNow } from "@/components/calendar/tutor/useNow";
import { ScoreTrend } from "@/components/progress/ScoreTrend";
import { HomeworkDiscipline } from "@/components/progress/HomeworkDiscipline";
import { addDays, startOfDay, startOfWeek } from "@/lib/calendar";
import { SpinnerPage } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ResultListItem } from "@/components/exam/ResultListItem";

/** «Сьогодні», «Вчора», «Цього тижня», then the month: «Жовтень 2026». */
function groupName(ms: number, now: Date): string {
  const today = startOfDay(now).getTime();
  if (ms >= today) return "Сьогодні";
  if (ms >= addDays(new Date(today), -1).getTime()) return "Вчора";
  if (ms >= startOfWeek(now).getTime()) return "Цього тижня";
  const month = new Date(ms).toLocaleDateString("uk", { month: "long", year: "numeric" }).replace(" р.", "");
  return month.charAt(0).toUpperCase() + month.slice(1);
}

/** Attempts (newest first) split into date groups, in order. */
function groupByDate(results: TestResult[]): { name: string; items: TestResult[] }[] {
  const now = new Date();
  const map = new Map<string, TestResult[]>();
  for (const r of results) {
    const name = groupName(r.completedAt?.toMillis() ?? 0, now);
    if (!map.has(name)) map.set(name, []);
    map.get(name)!.push(r);
  }
  return [...map].map(([name, items]) => ({ name, items }));
}

/** Phones and tablets that can hand a file to a messenger: share sheet instead of a download. */
function canShareFile(file: File): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.canShare?.({ files: [file] }) &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

const noSubscribe = () => () => {};

/** Spreadsheet for parents: shared straight to a messenger on a phone, downloaded on a computer. */
function ExportButton({ build, name }: { build: () => Blob; name: string }) {
  const [busy, setBusy] = useState(false);
  // The server can't know the device: it renders «download», the client then reads the real one.
  const share = useSyncExternalStore(
    noSubscribe,
    () => window.matchMedia("(pointer: coarse)").matches && !!navigator.canShare,
    () => false,
  );
  const Icon = share ? Share2 : Download;

  async function run() {
    setBusy(true);
    try {
      const file = new File([build()], name, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      if (canShareFile(file)) {
        try {
          await navigator.share({ files: [file], title: "Успішність" });
          return;
        } catch (e) {
          if (e instanceof DOMException && e.name === "AbortError") return; // closed the share sheet
        }
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    } catch {
      toast.error("Не вдалося створити таблицю");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={run}
      disabled={busy}
      title="Таблиця Excel: підсумок, усі тести й домашні — щоб надіслати батькам"
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
    >
      <Icon size={16} aria-hidden />
      {share ? "Надіслати таблицю" : "Завантажити таблицю"}
    </button>
  );
}

const ATTEMPT_FORMS: [string, string, string] = ["спроба", "спроби", "спроб"];

export default function HistoryPage() {
  const { user, userProfile } = useAuth();
  const now = useNow();

  const { data: results = [], isLoading } = useQuery({
    queryKey: queryKeys.results(user?.uid),
    queryFn: () => getUserResults(user!.uid),
    enabled: !!user,
    staleTime: STALE.short,
  });
  // Same query as the homework page, so it is usually cached already. Empty for students on their own.
  const { data: homework = [], isLoading: hwLoading } = useQuery({
    queryKey: queryKeys.studentHomework(user?.uid),
    queryFn: () => getStudentHomework(user!.uid),
    enabled: !!user,
    staleTime: STALE.short,
  });

  const groups = useMemo(() => groupByDate(results), [results]);
  const discipline = useMemo(() => homeworkDiscipline(homework, results, now), [homework, results, now]);
  const testCount = useMemo(() => new Set(results.map((r) => r.testId)).size, [results]);

  if (isLoading || hwLoading) return <SpinnerPage />;
  if (results.length === 0 && homework.length === 0) {
    return (
      <EmptyState emoji="📋" title="Ще немає результатів" description="Пройдіть перший тест і він з'явиться тут" />
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-[18px] bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-mint text-[#14262a]">
            <TrendingUp size={24} />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-bold sm:text-2xl">Моя успішність</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {results.length
                ? `${pluralize(results.length, ATTEMPT_FORMS)} · ${pluralize(testCount, PLURAL.test)}`
                : "Тут зʼявляться бали після першого тесту"}
            </p>
          </div>
          <div className="w-full sm:ml-auto sm:w-auto">
            <ExportButton
              name={progressFileName(now)}
              build={() =>
                progressWorkbook(userProfile?.displayName || user?.displayName || "Учень", results, homework, Date.now())
              }
            />
          </div>
        </div>
      </section>

      {results.length > 0 && <ScoreTrend results={results} />}
      {homework.length > 0 && <HomeworkDiscipline d={discipline} />}

      {groups.map((g) => (
        <section key={g.name} className="space-y-3 rounded-[18px] bg-card p-4 sm:p-6">
          <h2 className="px-1 font-heading text-lg font-bold">
            {g.name}
            <span className="ml-2 text-sm font-medium text-muted-foreground">{g.items.length}</span>
          </h2>
          <div className="space-y-2">
            {g.items.map((r) => (
              <ResultListItem key={r.id} result={r} href={`/dashboard/results/${r.id}`} inset />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
