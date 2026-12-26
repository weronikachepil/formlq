"use client";

import { notify } from "@/lib/notify";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { ArrowLeft, ClipboardCheck, ClipboardList, Play } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { usePageHeader } from "@/context/HeaderContext";
import { inPool, nmtSection, nmtTopic, topicsOf } from "@/lib/nmt-topics";
import { mastery, masteryLabel, pickSession, recordTopicAnswer, type TopicProgress } from "@/lib/topic-progress";
import { getHomework, updateHomework, type Homework } from "@/lib/tutor";
import { pluralize, PLURAL } from "@/lib/format";
import type { BankQuestion } from "@/lib/tests";
import { Button } from "@/components/ui/button";
import { SpinnerPage } from "@/components/ui/spinner";
import { PracticeSession } from "@/components/topics/PracticeSession";
import { TopicTheory } from "@/components/topics/TopicTheory";
import { TopicLesson, WorkedExamples } from "@/components/topics/TopicLesson";
import { lessonFor } from "@/lib/nmt-theory";
import { useTopicData } from "@/components/topics/useTopicData";
import { canTutor } from "@/lib/roles";

const SESSION = 10;
const TASK_FORMS: [string, string, string] = ["завдання", "завдання", "завдань"];

/**
 * One НМТ topic (or a whole section, for mixed practice): short theory, then a series of
 * questions. With ?hw=<id> the series is homework from the tutor: its length is set by them and
 * the result is handed in when it ends.
 */
export default function TopicPage() {
  const { id } = useParams<{ id: string }>();
  const hwId = useSearchParams().get("hw");
  const { user, userProfile } = useAuth();
  // A tutor reads the lesson and may try a series, but their own progress isn't the point:
  // the start card offers to give the topic to students instead.
  const staff = canTutor(userProfile?.role);
  const topic = nmtTopic(id);
  const section = nmtSection(id) ?? nmtSection(topic?.section);
  const isSection = !topic && !!nmtSection(id);
  const lesson = topic ? lessonFor(topic.id) : undefined;
  usePageHeader(topic?.name ?? (isSection ? `${section!.name}: змішане тренування` : "Тема"), section && topic ? section.name : "Підготовка до НМТ");

  const { bank, progress, counts, loading } = useTopicData(user?.uid);
  const [hw, setHw] = useState<Homework | null>(null);
  const [session, setSession] = useState<BankQuestion[] | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!hwId || !user) return;
    getHomework(hwId).then((h) => {
      if (h && h.studentId === user.uid && h.source === "topic" && h.topic?.id === id) setHw(h);
    });
  }, [hwId, user, id]);

  const pool = useMemo(() => bank.filter((q) => inPool(q, id)), [bank, id]);
  // A section's progress = its topics' (plus its own, for untagged questions).
  const sectionProgress = useMemo((): TopicProgress | undefined => {
    if (!isSection) return progress[id];
    const parts = [progress[id], ...topicsOf(section!.id).map((t) => progress[t.id])].filter(Boolean) as TopicProgress[];
    if (!parts.length) return undefined;
    return {
      topicId: id,
      correctIds: parts.flatMap((p) => p.correctIds),
      wrongIds: parts.flatMap((p) => p.wrongIds),
      answered: parts.reduce((n, p) => n + p.answered, 0),
      correct: parts.reduce((n, p) => n + p.correct, 0),
      total: pool.length,
    };
  }, [isSection, progress, id, section, pool.length]);

  if (!topic && !isSection) {
    return (
      <div className="space-y-3 py-10 text-center">
        <p className="font-semibold">Такої теми немає</p>
        <Link href="/dashboard/topics" className="text-sm text-primary hover:underline">
          До списку тем
        </Link>
      </div>
    );
  }
  if (loading) return <SpinnerPage />;

  const length = hw?.topic?.count ?? SESSION;
  const hwDone = hw?.status === "completed";

  function start() {
    setSession(pickSession(pool, sectionProgress, length));
    setRound((r) => r + 1);
    if (hw && hw.status === "assigned") void updateHomework(hw.id, { status: "in_progress" }).catch(() => {});
  }

  function onAnswer(q: BankQuestion, ok: boolean) {
    if (!user) return;
    // Mixed practice still counts towards each question's own topic.
    const key = isSection ? (q.subtopicId ?? id) : id;
    void recordTopicAnswer(user.uid, key, q.id, ok, counts[key] ?? pool.length).catch(() => {});
  }

  async function onFinish(r: { correct: number; total: number }) {
    if (!hw || hwDone) return;
    try {
      await updateHomework(hw.id, {
        status: "completed",
        practiceResult: { correct: r.correct, total: r.total, finishedAt: Timestamp.now() },
      });
      setHw({ ...hw, status: "completed" });
      notify({ type: "homework-submitted", homeworkId: hw.id });
      toast.success("Домашнє завдання здано");
    } catch {
      toast.error("Не вдалося зберегти результат домашнього");
    }
  }

  const p = sectionProgress;
  const { label } = masteryLabel(p);

  return (
    <div className="space-y-4 pb-10">
      <Link
        href={hw ? "/dashboard/homework" : "/dashboard/topics"}
        className="-my-2 inline-flex items-center gap-1.5 py-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={15} /> {hw ? "До домашніх" : "Усі теми"}
      </Link>

      {hw && (
        <div className="flex items-start gap-3 rounded-[18px] border border-violet-500/25 bg-violet-500/[0.06] p-4 text-sm">
          <ClipboardCheck size={18} className="mt-0.5 shrink-0 text-violet-700 dark:text-violet-300" />
          <div>
            <p className="font-semibold">Домашнє завдання{hw.tutorName ? ` від ${hw.tutorName}` : ""}</p>
            <p className="text-muted-foreground">
              {hwDone && hw.practiceResult
                ? `Здано: ${hw.practiceResult.correct} з ${hw.practiceResult.total} правильно. Можна тренуватися далі.`
                : `Розв'яжіть серію з ${pluralize(length, TASK_FORMS)} — результат одразу отримає вчитель.`}
            </p>
            {hw.note && <p className="mt-1 border-l-2 border-border pl-2 text-muted-foreground">{hw.note}</p>}
          </div>
        </div>
      )}

      {/* Two columns on wide screens: the lesson (or the series) reads at a comfortable width,
          practice and the cheat sheet stay at hand on the right. One column on phones:
          the practice card first, the cheat sheet last. */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,360px)] lg:items-start lg:gap-6">
        <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1">
          {session && (
            <PracticeSession
              key={round}
              questions={session}
              onAnswer={onAnswer}
              onFinish={hw && !hwDone ? onFinish : undefined}
              onRestart={start}
            />
          )}
          {lesson && <TopicLesson lesson={lesson} collapsed={!!session} />}
          {/* While reading, the cheat sheet sits in the wide column; during a series it moves to the side. */}
          {topic && !session && <TopicTheory topic={topic} collapsed={false} title={lesson ? "Шпаргалка" : "Теорія"} />}
          {lesson && lesson.examples.length > 0 && <WorkedExamples examples={lesson.examples} collapsed={!!session} />}
        </div>

        <aside className="contents lg:col-start-2 lg:row-start-1 lg:block lg:max-h-[calc(100dvh-var(--app-header-h)-2rem)] lg:space-y-4 lg:overflow-y-auto lg:sticky lg:top-[calc(var(--app-header-h)+1rem)]">
          {!session && (
            <section className="order-first flex flex-col gap-4 rounded-[18px] bg-card p-5 sm:flex-row sm:items-center lg:flex-col lg:items-stretch lg:p-6">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {pool.length ? `${pluralize(pool.length, TASK_FORMS)} для тренування` : "Завдань із цієї теми ще немає"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {pool.length
                    ? staff
                      ? "Задайте тему учням як домашнє або спробуйте серію самі."
                      : p?.answered
                      ? `${label} · розв'язано ${Math.round(mastery(p) * 100)}% · ${p.wrongIds.length ? `${pluralize(p.wrongIds.length, PLURAL.mistake)} повернуться першими` : "помилок немає"}`
                      : `Спершу помилки, потім нові задачі — у серії до ${length} штук.`
                    : topic
                      ? "Ми їх саме додаємо. Поки повторіть теорію або спробуйте змішане тренування розділу."
                      : "Ми їх саме додаємо."}
                </p>
              </div>
              {pool.length > 0 && staff ? (
                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <Link
                    href={`/tutor/homework/new?kind=topic&topic=${id}`}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[12px] bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-pill-dark"
                  >
                    <ClipboardList size={15} /> Задати учням
                  </Link>
                  <Button size="lg" variant="outline" onClick={start} className="gap-1.5">
                    <Play size={15} /> Спробувати
                  </Button>
                </div>
              ) : pool.length > 0 ? (
                <Button size="lg" onClick={start} className="w-full gap-1.5 sm:w-auto lg:w-full">
                  <Play size={15} /> {hw && !hwDone ? "Почати домашнє" : "Тренуватися"}
                </Button>
              ) : (
                topic && (
                  <Link href={`/dashboard/topics/${topic.section}`} className="text-sm font-semibold text-primary hover:underline">
                    Змішане тренування
                  </Link>
                )
              )}
            </section>
          )}
          {/* Next to the series the cheat sheet stays at hand, in one column. */}
          {topic && session && (
            <div className="order-last">
              <TopicTheory topic={topic} collapsed={false} compact title={lesson ? "Шпаргалка" : "Теорія"} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
