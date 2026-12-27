"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { StudentTopicsCard } from "@/components/topics/StudentTopicsCard";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ClipboardPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePageHeader } from "@/context/HeaderContext";
import { queryKeys, STALE } from "@/lib/queryKeys";
import { countMistakes, getResult, type TestResult } from "@/lib/tests";
import { pluralize, PLURAL } from "@/lib/format";
import {
  getTutorStudents,
  subscribeTutorStudentHomework,
  type Homework,
} from "@/lib/tutor";
import { subscribeTutorLessons, type Lesson } from "@/lib/lessons";
import { StudentHeader } from "@/components/tutor/StudentHeader";
import { subscribeTutorPackages, type LessonPackage } from "@/lib/payments";
import { StudentLessons } from "@/components/tutor/StudentLessons";
import { groupHomework } from "@/lib/homework-status";
import { cn } from "@/lib/utils";
import { SpinnerPage } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { HomeworkListItem } from "@/components/homework/HomeworkListItem";
import { ResultsProgress } from "@/components/homework/ResultsProgress";

type Filter = "open" | "done" | "mistakes" | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "open", label: "Активні" },
  { id: "done", label: "Виконані" },
  { id: "mistakes", label: "Робота над помилками" },
  { id: "all", label: "Усі" },
];

/** A tutor's cabinet for one student: their homework grouped by state. */
export default function TutorStudentCabinetPage() {
  const { studentId } = useParams<{ studentId: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [homework, setHomework] = useState<Homework[] | null>(null);
  const [filter, setFilter] = useState<Filter>("open");
  const [now] = useState(() => Date.now());

  const { data: students = [] } = useQuery({
    queryKey: queryKeys.tutorStudents(user?.uid),
    queryFn: () => getTutorStudents(user!.uid),
    enabled: !!user,
  });
  const link = students.find((s) => s.studentId === studentId);
  const name = link?.studentName || homework?.[0]?.studentName || "Учень";

  usePageHeader(name, "Кабінет учня");

  useEffect(() => {
    if (!user) return;
    return subscribeTutorStudentHomework(user.uid, studentId, setHomework);
  }, [user, studentId]);

  // This student's lessons (for the next lesson, their board and what is unpaid).
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  useEffect(() => {
    if (!user) return;
    return subscribeTutorLessons(user.uid, setAllLessons);
  }, [user]);
  const lessons = useMemo(() => allLessons.filter((l) => l.studentId === studentId), [allLessons, studentId]);
  const [allPackages, setAllPackages] = useState<LessonPackage[]>([]);
  useEffect(() => {
    if (!user) return;
    return subscribeTutorPackages(user.uid, setAllPackages);
  }, [user]);
  const packages = useMemo(() => allPackages.filter((p) => p.studentId === studentId), [allPackages, studentId]);

  // Scores of completed homework, read one by one: a tutor may read only the
  // results of their own homework, so a query over the student's results is denied.
  const resultIds = useMemo(
    () =>
      (homework ?? [])
        .filter((h) => h.status === "completed" && h.resultId)
        .map((h) => h.resultId!)
        .sort(),
    [homework],
  );
  const { data: results } = useQuery({
    queryKey: queryKeys.homeworkResults(resultIds),
    queryFn: async () => {
      const list = await Promise.all(resultIds.map((id) => getResult(id).catch(() => null)));
      return new Map(
        list.filter((r): r is TestResult => !!r).map((r) => [r.id, r]),
      );
    },
    enabled: resultIds.length > 0,
    staleTime: STALE.medium,
  });

  const groups = useMemo(() => groupHomework(homework ?? [], now), [homework, now]);
  const mistakesOf = (hw: Homework) => {
    const r = hw.resultId ? results?.get(hw.resultId) : undefined;
    return r ? countMistakes(r) : 0;
  };
  const assign = () => router.push(`/tutor/homework/new?student=${studentId}`);

  const sections: {
    key: string;
    label: string;
    items: Homework[];
    overdue?: boolean;
  }[] = [];
  const effective: Filter = filter;
  if (effective === "mistakes") {
    sections.push({
      key: "mistakes",
      label: "Робота над помилками",
      items: groups.done.filter((hw) => mistakesOf(hw) > 0),
    });
  } else if (effective !== "done") {
    sections.push({
      key: "overdue",
      label: "Прострочені",
      items: groups.overdue,
      overdue: true,
    });
    sections.push({ key: "active", label: effective === "open" ? "У роботі" : "Активні", items: groups.active });
  }
  if (effective === "done" || effective === "all")
    sections.push({ key: "done", label: "Виконані", items: groups.done });
  const shown = sections.filter((s) => s.items.length);

  return (
    <div className="space-y-5">
      <Link
        href="/tutor/students"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={14} /> Усі учні
      </Link>

      <StudentHeader name={name} link={link} lessons={lessons} packages={packages} now={now} />

      {homework && results && (
        <ResultsProgress
          homework={homework}
          results={results}
          hrefOf={tutorHomeworkHref}
        />
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem] items-start">
        <div className="space-y-5 min-w-0">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex max-w-full self-start overflow-x-auto rounded-full bg-card p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "shrink-0 whitespace-nowrap px-4 h-9 rounded-full text-sm font-semibold transition-colors",
                    filter === f.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <Button className="gap-1.5 w-full sm:w-auto shrink-0" onClick={assign}>
              <ClipboardPlus size={14} /> Нове завдання
            </Button>
          </div>

          {!homework ? (
            <SpinnerPage />
          ) : homework.length === 0 ? (
            <EmptyState
              emoji="📚"
              title="Немає завдань"
              description="Призначте цьому учневі перше домашнє завдання."
            />
          ) : shown.length === 0 ? (
            <EmptyState
              emoji={
                filter === "open" ? "🎉" : filter === "mistakes" ? "💪" : "📭"
              }
              title={
                filter === "open"
                  ? "Усе виконано"
                  : filter === "mistakes"
                    ? "Помилок немає"
                    : "Виконаних ще немає"
              }
              description={
                filter === "open"
                  ? "Активних завдань немає — можна задати нове."
                  : filter === "mistakes"
                    ? "Тут зʼявляться виконані тести, у яких є помилки."
                    : undefined
              }
            />
          ) : (
            shown.map((s) => (
              <div key={s.key} className="space-y-2">
                {/* A lone list under its own tab needs no title repeating the tab. */}
                {(shown.length > 1 || s.overdue) && (
                  <h2
                    className={cn(
                      "px-1 font-heading text-lg font-bold",
                      s.overdue && "text-red-600 dark:text-red-400",
                    )}
                  >
                    {s.label}
                    <span className="ml-2 text-sm font-medium text-muted-foreground">{s.items.length}</span>
                  </h2>
                )}
                {s.items.map((hw) => (
                  <HomeworkListItem
                    key={hw.id}
                    hw={hw}
                    href={`/tutor/homework/${hw.id}`}
                    audience="tutor"
                    overdue={s.overdue}
                    now={now}
                    subtitle={
                      s.key === "mistakes" ? (
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          {pluralize(mistakesOf(hw), PLURAL.mistake)}
                        </span>
                      ) : undefined
                    }
                  />
                ))}
              </div>
            ))
          )}
        </div>

        <div className="space-y-5 lg:sticky lg:top-20">
          <StudentLessons lessons={lessons} now={now} />
          <StudentTopicsCard studentId={studentId} />
        </div>
      </div>
    </div>
  );
}

const tutorHomeworkHref = (hw: Homework) => `/tutor/homework/${hw.id}`;
