"use client";

import { notify } from "@/lib/notify";
import { queryKeys } from "@/lib/queryKeys";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import {
  getTest,
  markTestTaken,
  saveTestResult,
  getResult,
  updateResult,
  TestResult,
} from "@/lib/tests";
import { getHomework, subscribeHomework, updateHomework, Homework } from "@/lib/tutor";
import { TaskHomework } from "@/components/homework/TaskHomework";
import { uploadQuestionImage } from "@/lib/storage";
import { useReferenceDrawer } from "@/context/ReferenceDrawerContext";
import { formatDate } from "@/lib/format";
import { CalendarClock, FileText } from "lucide-react";
import { SpinnerScreen } from "@/components/ui/spinner";
import {
  ExamRunner,
  RunnerConfig,
  SubmitPayload,
} from "@/components/exam/ExamRunner";

export default function HomeworkRunnerPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { openDrawer } = useReferenceDrawer();

  const [homework, setHomework] = useState<Homework | null>(null);
  const [config, setConfig] = useState<RunnerConfig | null>(null);
  const [completedResult, setCompletedResult] = useState<TestResult | null>(
    null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const hw = await getHomework(id);
      if (!hw || hw.studentId !== user.uid) {
        router.replace("/dashboard/homework");
        return;
      }
      // A topic series runs on the topic's own page.
      if (hw.source === "topic" && hw.topic) {
        router.replace(`/dashboard/topics/${hw.topic.id}?hw=${hw.id}`);
        return;
      }
      setHomework(hw);
      // A written task has no runner: the page below shows it (kept live).
      if (hw.source === "task") {
        setLoading(false);
        return;
      }

      // Referenced test and (if completed) the saved result are independent → fetch together.
      const [test, res] = await Promise.all([
        // Homework carries a copy of the test's questions; only old homework reads the test.
        hw.source === "test" && hw.testId && !hw.questions?.length ? getTest(hw.testId).catch(() => null) : null,
        hw.status === "completed" && hw.resultId ? getResult(hw.resultId) : null,
      ]);

      // Build the runner config from a referenced test or the custom snapshot.
      let cfg: RunnerConfig;
      if (hw.source === "test" && hw.testId && hw.questions?.length) {
        cfg = {
          id: hw.id,
          title: hw.title,
          subtitle: hw.subtitle,
          questions: hw.questions,
          scoreTable: hw.scoreTable ?? [],
          scaleType: hw.scaleType ?? "nmt",
          durationMinutes: hw.durationMinutes ?? 150,
        };
      } else if (hw.source === "test" && hw.testId) {
        if (!test) {
          router.replace("/dashboard/homework");
          return;
        }
        cfg = {
          id: hw.id,
          title: hw.title,
          subtitle: test.subtitle,
          questions: test.questions ?? [],
          scoreTable: test.scoreTable ?? [],
          scaleType: test.scaleType ?? "nmt",
          durationMinutes: test.durationMinutes ?? 150,
        };
      } else {
        cfg = {
          id: hw.id,
          title: hw.title,
          questions: hw.questions ?? [],
          scoreTable: hw.scoreTable ?? [],
          scaleType: hw.scaleType ?? "custom",
          durationMinutes: hw.durationMinutes ?? 30,
        };
      }
      setConfig(cfg);

      // Completed → review mode.
      if (res) setCompletedResult(res);
      setLoading(false);
    })();
  }, [id, user, router]);

  const isTask = homework?.source === "task";
  useEffect(() => {
    if (!isTask) return;
    return subscribeHomework(id, (hw) => {
      if (hw) setHomework(hw);
    });
  }, [isTask, id]);
  // "now" for deadline wording; refreshed each minute.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!isTask) return;
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, [isTask]);

  async function uploadImage(questionId: string, file: File): Promise<string> {
    return uploadQuestionImage(id, questionId, file);
  }

  async function handleSubmit(payload: SubmitPayload): Promise<string> {
    if (!homework || !user || !config) return "";
    const resultId = await saveTestResult({
      userId: user.uid,
      testId: homework.testId ?? homework.id,
      testTitle: homework.title,
      testSubtitle: config.subtitle ?? "",
      timeSpent: payload.timeSpent,
      rawScore: payload.rawScore,
      nmtScore: payload.nmtScore,
      maxRaw: payload.maxRaw,
      answers: payload.answers,
      questions: payload.questions,
      scoreTable: config.scoreTable,
      scaleType: config.scaleType ?? "custom",
      homeworkId: homework.id,
      answerImages: payload.answerImages,
      flaggedQuestions: payload.flaggedQuestions,
    });
    await updateHomework(homework.id, { status: "completed", resultId });
    notify({ type: "homework-submitted", homeworkId: homework.id });
    // homework made from a test counts towards that test's «N людей пройшли»
    if (homework.testId) void markTestTaken(homework.testId, user.uid);
    queryClient.invalidateQueries({ queryKey: queryKeys.results(user.uid) });
    queryClient.invalidateQueries({ queryKey: queryKeys.studentHomework(user.uid) });
    return resultId;
  }

  async function handleToggleFlag(
    resultId: string,
    flagged: string[],
  ): Promise<void> {
    await updateResult(resultId, { flaggedQuestions: flagged });
  }

  async function handleProgress(
    answers: Record<string, string>,
    answerImages: Record<string, string>,
  ): Promise<void> {
    if (!homework) return;
    await updateHomework(homework.id, {
      status: "in_progress",
      progress: { answers, answerImages },
    });
  }

  if (!authLoading && !loading && homework && isTask) return <TaskHomework hw={homework} now={now} />;
  if (authLoading || loading || !config) return <SpinnerScreen />;

  const detailsCard = homework && (
    <div className="rounded-2xl border border-border/50 bg-card p-5 space-y-2">
      <h1 className="text-lg font-bold">{homework.title}</h1>
      {homework.tutorName && (
        <p className="text-sm text-muted-foreground">Вчитель: {homework.tutorName}</p>
      )}
      {homework.dueAt && (
        <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
          <CalendarClock size={12} /> Дедлайн: {formatDate(homework.dueAt)}
        </p>
      )}
      {homework.note && (
        <p className="text-xs text-muted-foreground border-l-2 border-border pl-2">
          {homework.note}
        </p>
      )}
      {homework.pdfUrl && (
        <button
          onClick={() => openDrawer({ url: homework.pdfUrl, title: "Конспект" })}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          <FileText size={13} /> Переглянути конспект
        </button>
      )}
    </div>
  );

  return (
    <ExamRunner
      config={config}
      backHref="/dashboard/homework"
      introNote={homework?.note}
      headerSlot={detailsCard}
      untimed
      notesPdfUrl={homework?.pdfUrl}
      hideReference
      allowAnswerImages
      allowFlags
      uploadImage={uploadImage}
      onSubmit={handleSubmit}
      onToggleFlag={handleToggleFlag}
      onProgress={handleProgress}
      initialAnswers={homework?.progress?.answers}
      initialAnswerImages={homework?.progress?.answerImages}
      resultsHref="/dashboard/homework"
      resultsLabel="До завдань"
      introEmoji="📚"
      startLabel={
        homework?.progress && Object.keys(homework.progress.answers).length > 0
          ? "Продовжити →"
          : "Почати →"
      }
      initialResult={
        completedResult
          ? {
              resultId: completedResult.id,
              answers: completedResult.answers,
              answerImages: completedResult.answerImages,
              flaggedQuestions: completedResult.flaggedQuestions,
              timeSpent: completedResult.timeSpent,
              tutorComments: completedResult.tutorComments,
              tutorNote: completedResult.tutorNote,
            }
          : undefined
      }
    />
  );
}
