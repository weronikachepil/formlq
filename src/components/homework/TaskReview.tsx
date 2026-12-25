"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Check, RotateCcw } from "lucide-react";
import type { Homework } from "@/lib/tutor";
import { returnTask, reviewTask, taskState } from "@/lib/homework-task";
import { formatDate, pluralize } from "@/lib/format";
import { MathText } from "@/components/MathText";
import { Button } from "@/components/ui/button";
import { Textarea, TextInput } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { PhotoViewer, TaskConditionImages, TaskPhotoThumb } from "./TaskPhotos";

const PHOTO_FORMS: [string, string, string] = ["фото", "фото", "фото"];

/** The tutor's side of a written task: the photos, a score and a comment, or «на доопрацювання». */
export function TaskReview({ hw }: { hw: Homework }) {
  const state = taskState(hw);
  const photos = hw.submission?.photos ?? [];
  const max = hw.maxScore ?? 0;
  const reviewed = state === "reviewed" ? hw.review : null;
  const [score, setScore] = useState<string>(reviewed?.score != null ? String(reviewed.score) : "");
  const [comment, setComment] = useState(reviewed?.comment ?? "");
  const [busy, setBusy] = useState<"save" | "return" | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);

  const scoreNum = score === "" ? null : Number(score);
  const scoreOk = !max || (scoreNum !== null && Number.isFinite(scoreNum) && scoreNum >= 0 && scoreNum <= max);

  async function save() {
    if (!scoreOk) return;
    setBusy("save");
    try {
      await reviewTask(hw, max ? scoreNum : null, comment.trim());
      toast.success(reviewed ? "Оцінку оновлено" : "Перевірено — учень побачить оцінку");
    } catch {
      toast.error("Не вдалося зберегти");
    } finally {
      setBusy(null);
    }
  }

  async function sendBack() {
    if (!comment.trim()) {
      toast("Напишіть у коментарі, що виправити");
      return;
    }
    setBusy("return");
    try {
      await returnTask(hw, comment.trim());
      toast.success("Повернуто учневі на доопрацювання");
    } catch {
      toast.error("Не вдалося повернути");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      {(hw.task?.text || !!hw.task?.images?.length) && (
        <section className="space-y-3 rounded-[18px] bg-card p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Умова</h2>
          {hw.task?.text && (
            <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
              <MathText text={hw.task.text} />
            </div>
          )}
          <TaskConditionImages images={hw.task?.images ?? []} />
        </section>
      )}

      <section className="space-y-4 rounded-[18px] bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-heading text-base font-bold">Робота учня</h2>
          <p className="text-xs text-muted-foreground">
            {state === "submitted" || state === "reviewed"
              ? hw.submission?.submittedAt
                ? `Здано ${formatDate(hw.submission.submittedAt)}`
                : "Здано"
              : state === "returned"
                ? "Повернуто на доопрацювання — чекаємо нову версію"
                : state === "draft"
                  ? `Учень додав ${pluralize(photos.length, PHOTO_FORMS)}, але ще не здав`
                  : "Учень ще не здав роботу"}
          </p>
        </div>

        {photos.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {photos.map((p, i) => (
              <TaskPhotoThumb key={p.url} photo={p} index={i} onOpen={() => setViewing(i)} className="size-28 sm:size-32" />
            ))}
          </div>
        ) : (
          <p className="rounded-[12px] bg-muted/50 px-4 py-6 text-center text-sm text-muted-foreground">
            Фото зʼявляться тут, щойно учень їх додасть.
          </p>
        )}
        {hw.submission?.text && (
          <p className="whitespace-pre-wrap border-l-2 border-border pl-3 text-sm">
            <span className="text-muted-foreground">Коментар учня: </span>
            {hw.submission.text}
          </p>
        )}
        {state === "returned" && hw.review?.comment && (
          <p className="rounded-[12px] bg-amber-500/[0.08] px-3 py-2 text-sm text-amber-900 dark:text-amber-100">
            Ваш коментар: {hw.review.comment}
          </p>
        )}
      </section>

      {(state === "submitted" || state === "reviewed") && (
        <section className="space-y-4 rounded-[18px] bg-card p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold">{reviewed ? "Оцінка" : "Перевірка"}</h2>

          {max > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="task-score" className="px-1 text-xs font-semibold text-muted-foreground">
                Бал (з {max})
              </label>
              {max <= 12 ? (
                // One tap per score on the school scale — handy on a tablet.
                <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Бал з ${max}`}>
                  {Array.from({ length: max + 1 }, (_, i) => i).map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={scoreNum === n}
                      onClick={() => setScore(String(n))}
                      className={cn(
                        "h-10 min-w-10 rounded-[8px] border px-2 text-sm font-semibold tabular-nums transition-colors",
                        scoreNum === n
                          ? "border-foreground bg-foreground text-background"
                          : "border-border/60 hover:border-foreground/40",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <TextInput
                    id="task-score"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={max}
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className={cn("w-28", !scoreOk && score !== "" && "border-red-500")}
                  />
                  <span className="text-sm text-muted-foreground">з {max}</span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="task-comment" className="px-1 text-xs font-semibold text-muted-foreground">
              Коментар для учня
            </label>
            <Textarea
              id="task-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Що вийшло добре, де помилка, що повторити"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={save} disabled={!scoreOk || busy !== null} className="gap-1.5">
              <Check size={16} />
              {busy === "save" ? "Збереження..." : reviewed ? "Оновити оцінку" : max ? "Поставити оцінку" : "Позначити перевіреним"}
            </Button>
            <Button variant="ghost" onClick={sendBack} disabled={busy !== null} className="gap-1.5">
              <RotateCcw size={15} />
              {busy === "return" ? "Повертаємо..." : "На доопрацювання"}
            </Button>
          </div>
          {reviewed && (
            <p className="text-xs text-muted-foreground">Перевірено {formatDate(reviewed.reviewedAt)}</p>
          )}
        </section>
      )}

      <PhotoViewer photos={photos} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
    </div>
  );
}
