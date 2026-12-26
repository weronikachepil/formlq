"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, ClipboardList, RotateCcw, Shuffle, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canTutor, isEditor } from "@/lib/roles";
import { subscribeTutorStudents, type TutorStudent } from "@/lib/tutor";
import { Select, SelectItem } from "@/components/ui/select";
import { usePageHeader } from "@/context/HeaderContext";
import { examSlots, NMT_SECTIONS, NMT_TOPICS, nmtTopic, topicsOf } from "@/lib/nmt-topics";
import { mastery, masteryLabel, type TopicProgress } from "@/lib/topic-progress";
import { pluralize, PLURAL } from "@/lib/format";
import { SpinnerPage } from "@/components/ui/spinner";
import { useTopicData } from "@/components/topics/useTopicData";
import { ExamMap } from "@/components/topics/ExamMap";
import { ExamSuccess } from "@/components/topics/ExamSuccess";
import { cn } from "@/lib/utils";

const TASK_FORMS: [string, string, string] = ["завдання", "завдання", "завдань"];
const TOPIC_FORMS: [string, string, string] = ["тема", "теми", "тем"];

const TONE = {
  none: "text-muted-foreground",
  low: "text-amber-700 dark:text-amber-300",
  mid: "text-blue-700 dark:text-blue-300",
  high: "text-green-700 dark:text-green-400",
} as const;
const BAR = { none: "bg-muted", low: "bg-amber-500", mid: "bg-blue-500", high: "bg-green-500" } as const;

/**
 * НМТ prep: the program's six sections, each topic with its progress; continue where you left off.
 * A tutor sees the same page with a student's progress (picked at the top) instead of their own.
 */
export default function TopicsPage() {
  const { user, userProfile } = useAuth();
  usePageHeader("Підготовка до НМТ", "Теми за програмою НМТ з математики");
  const role = userProfile?.role;
  const staff = canTutor(role);

  const [students, setStudents] = useState<TutorStudent[] | null>(null);
  useEffect(() => {
    if (!staff || !user) return;
    return subscribeTutorStudents(user.uid, (list) =>
      setStudents([...list].sort((a, b) => a.studentName.localeCompare(b.studentName, "uk"))),
    );
  }, [staff, user]);
  const [picked, setPicked] = useState<string | null>(null);
  const me = user?.uid;
  // Editors may also look at their own practice (they check what students get).
  const selected = picked ?? students?.[0]?.studentId ?? (isEditor(role) && me ? me : null);
  const progressOf = !userProfile ? undefined : !staff ? me : students === null ? undefined : selected;

  const { progress, counts, loading } = useTopicData(user?.uid, progressOf);

  if (loading) return <SpinnerPage />;

  const touched = Object.values(progress).filter((p) => nmtTopic(p.topicId) && p.answered > 0);
  const last = [...touched].sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0))[0];
  const mastered = NMT_TOPICS.filter((t) => masteryLabel(progress[t.id]).tone === "high").length;
  const mistakes = Object.values(progress).reduce((n, p) => n + p.wrongIds.length, 0);

  return (
    <div className="space-y-6 pb-8">
      {staff ? (
        <StudentPicker
          students={students ?? []}
          selected={selected}
          me={isEditor(role) ? me : undefined}
          onPick={setPicked}
          summary={
            selected
              ? `Освоєно ${mastered} з ${pluralize(NMT_TOPICS.length, TOPIC_FORMS)}` +
                (touched.length ? ` · почато ${touched.length}` : " · ще не тренувався") +
                (mistakes ? ` · ${pluralize(mistakes, PLURAL.mistake)} на повторення` : "")
              : null
          }
        />
      ) : (
      /* Where you stand, and the one next step. */
      <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[18px] bg-card p-5">
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg font-bold">
            Освоєно {mastered} з {pluralize(NMT_TOPICS.length, TOPIC_FORMS)}
          </p>
          <p className="text-sm text-muted-foreground">
            {touched.length
              ? `Почато ${pluralize(touched.length, TOPIC_FORMS)}${mistakes ? ` · ${pluralize(mistakes, PLURAL.mistake)} чекають на повторення` : ""}`
              : "Оберіть тему: коротка теорія, потім серія задач із миттєвою перевіркою."}
          </p>
        </div>
        {last && nmtTopic(last.topicId) && (
          <Link
            href={`/dashboard/topics/${last.topicId}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-pill-dark"
          >
            {last.wrongIds.length ? <RotateCcw size={15} /> : <ArrowRight size={15} />}
            Продовжити: {nmtTopic(last.topicId)!.name}
          </Link>
        )}
      </section>
      )}

      {progressOf !== null && <ExamSuccess progress={progress} ofStudent={staff && selected !== me} />}

      <ExamMap progress={progress} />

      {NMT_SECTIONS.map((s) => {
        const topics = topicsOf(s.id);
        return (
          <section key={s.id} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 px-1">
              <h2 className="font-heading text-base font-bold">{s.name}</h2>
              {counts[s.id] > 0 && (
                <Link
                  href={`/dashboard/topics/${s.id}`}
                  className="-my-2 inline-flex shrink-0 items-center gap-1 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  <Shuffle size={13} /> Змішане тренування
                </Link>
              )}
            </div>
            <ul className="divide-y divide-border/50 overflow-hidden rounded-[18px] bg-card">
              {topics.map((t) => (
                <TopicRow key={t.id} id={t.id} name={t.name} count={counts[t.id] ?? 0} p={progress[t.id]} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** For a tutor: whose progress the page shows, and a quick way to give that student a topic. */
function StudentPicker({
  students,
  selected,
  me,
  onPick,
  summary,
}: {
  students: TutorStudent[];
  selected: string | null;
  /** Set for editors: their own progress is one of the options. */
  me?: string;
  onPick: (id: string) => void;
  summary: string | null;
}) {
  if (!students.length && !me) {
    return (
      <section className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[18px] bg-card p-5">
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg font-bold">Тут буде успішність ваших учнів</p>
          <p className="text-sm text-muted-foreground">
            Коли учні тренуються за темами, ви бачите їхній прогрес, прогноз балу й слабкі місця.
          </p>
        </div>
        <Link
          href="/tutor/students"
          className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-pill-dark"
        >
          <UserPlus size={15} /> Додати учнів
        </Link>
      </section>
    );
  }
  const student = selected && selected !== me;
  return (
    <section className="flex flex-wrap items-end gap-x-6 gap-y-3 rounded-[18px] bg-card p-5">
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-semibold text-muted-foreground">Успішність учня</p>
        <Select value={selected ?? ""} onValueChange={onPick} className="w-full max-w-sm font-semibold">
          {students.map((s) => (
            <SelectItem key={s.studentId} value={s.studentId}>
              {s.studentName || s.studentEmail}
            </SelectItem>
          ))}
          {me && (
            <>
              {students.length > 0 && <div className="mx-2 my-1 h-px bg-border" />}
              <SelectItem value={me}>Мій прогрес</SelectItem>
            </>
          )}
        </Select>
        {summary && <p className="text-sm text-muted-foreground">{summary}</p>}
      </div>
      {student && (
        <Link
          href={`/tutor/homework/new?student=${selected}&kind=topic`}
          className="inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-pill-dark"
        >
          <ClipboardList size={15} /> Задати тему
        </Link>
      )}
    </section>
  );
}

function TopicRow({ id, name, count, p }: { id: string; name: string; count: number; p?: TopicProgress }) {
  const { label, tone } = masteryLabel(p);
  const k = mastery(p);
  // Numbers this topic regularly owns on the exam (seen in at least 5 of 17 variants).
  const slots = examSlots(id).filter((x) => x.variants >= 5);
  return (
    <li>
      <Link href={`/dashboard/topics/${id}`} className="group flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold">{name}</span>
            {slots.map((x) => (
              <span
                key={x.n}
                title={`На НМТ-2026 — завдання №${x.n} у ${x.variants} з 17 варіантів`}
                className="shrink-0 rounded-[6px] bg-muted px-1.5 py-px text-[11px] font-semibold text-muted-foreground tabular-nums"
              >
                №{x.n}
              </span>
            ))}
          </span>
          <span className="mt-1.5 flex items-center gap-2">
            <span className="h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-muted">
              <span className={cn("block h-full rounded-full", BAR[tone])} style={{ width: `${Math.round(k * 100)}%` }} />
            </span>
            <span className={cn("shrink-0 text-xs font-medium", TONE[tone])}>{label}</span>
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {count ? pluralize(count, TASK_FORMS) : "теорія"}
        </span>
        <ChevronRight size={15} className="shrink-0 text-muted-foreground/50 group-hover:text-muted-foreground" />
      </Link>
    </li>
  );
}
