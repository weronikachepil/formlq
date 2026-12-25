"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarClock,
  Camera,
  CheckCircle2,
  FileText,
  GraduationCap,
  Hourglass,
  Loader2,
  Pencil,
  RotateCcw,
  Send,
} from "lucide-react";
import type { Homework, TaskPhoto } from "@/lib/tutor";
import {
  MAX_PHOTOS,
  saveTaskDraft,
  submitTask,
  taskState,
  uploadTaskPhoto,
} from "@/lib/homework-task";
import { formatDueCountdown, isHomeworkOverdue } from "@/lib/homework-status";
import { formatDate } from "@/lib/format";
import { useReferenceDrawer } from "@/context/ReferenceDrawerContext";
import { MathText } from "@/components/MathText";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { PhotoViewer, TaskConditionImages, TaskPhotoThumb } from "./TaskPhotos";

/**
 * A written homework for the student: read the task, do it on paper, photograph the pages,
 * hand it in. Photos are saved as they're added, so nothing is lost if the tab closes.
 */
export function TaskHomework({ hw, now }: { hw: Homework; now: number }) {
  const { openDrawer } = useReferenceDrawer();
  const state = taskState(hw);
  const [photos, setPhotos] = useState<TaskPhoto[]>(hw.submission?.photos ?? []);
  const [text, setText] = useState(hw.submission?.text ?? "");
  const [uploading, setUploading] = useState(0);
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  // A handed-in work can be reopened (until it's checked) to add a forgotten page.
  const [editingSubmitted, setEditingSubmitted] = useState(false);

  const editable = state === "todo" || state === "draft" || state === "returned" || editingSubmitted;
  const shown = editable ? photos : (hw.submission?.photos ?? []);
  const overdue = isHomeworkOverdue(hw, now);
  const due = hw.dueAt?.toMillis();

  async function add(files: FileList) {
    const list = Array.from(files).slice(0, MAX_PHOTOS - photos.length);
    if (list.length < files.length) toast(`Можна до ${MAX_PHOTOS} фото`);
    if (!list.length) return;
    setUploading(list.length);
    let next = photos;
    try {
      for (const f of list) {
        const p = await uploadTaskPhoto(hw.id, f);
        next = [...next, p];
        setPhotos(next);
        setUploading((n) => n - 1);
      }
    } catch {
      toast.error("Не вдалося завантажити фото. Перевірте інтернет і спробуйте ще раз.");
    } finally {
      setUploading(0);
      // Keep what made it (a draft), unless the work is handed in and only being looked at.
      if (next !== photos && !editingSubmitted) await saveTaskDraft(hw, next, text).catch(() => {});
    }
  }

  async function remove(p: TaskPhoto) {
    const next = photos.filter((x) => x.url !== p.url);
    setPhotos(next);
    // While a handed-in work is being changed, nothing is saved until «Здати ще раз».
    if (!editingSubmitted) await saveTaskDraft(hw, next, text).catch(() => {});
  }

  async function submit() {
    if (!photos.length) return;
    setBusy(true);
    try {
      await submitTask(hw, photos, text.trim());
      setEditingSubmitted(false);
      toast.success("Роботу здано — вчитель отримає її на перевірку");
    } catch {
      toast.error("Не вдалося здати. Спробуйте ще раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-28">
      <Link href="/dashboard/homework" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={15} /> До завдань
      </Link>

      {/* The task */}
      <section className="space-y-3 rounded-[18px] border border-border/50 bg-card p-5 sm:p-6">
        <div className="space-y-1">
          <h1 className="font-heading text-xl font-bold leading-tight">{hw.title}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {hw.tutorName && (
              <span className="inline-flex items-center gap-1">
                <GraduationCap size={13} /> {hw.tutorName}
              </span>
            )}
            {due !== undefined && state !== "reviewed" && state !== "submitted" && (
              <span className={cn("inline-flex items-center gap-1 font-medium", overdue && "text-red-600 dark:text-red-400")}>
                <CalendarClock size={13} /> {formatDueCountdown(due, now)}
              </span>
            )}
            {hw.maxScore ? <span>Оцінюється з {hw.maxScore}</span> : null}
          </p>
        </div>
        {hw.task?.text && (
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
            <MathText text={hw.task.text} />
          </div>
        )}
        <TaskConditionImages images={hw.task?.images ?? []} />
        {hw.note && <p className="border-l-2 border-border pl-2 text-sm text-muted-foreground">{hw.note}</p>}
        {hw.pdfUrl && (
          <button
            type="button"
            onClick={() => openDrawer({ url: hw.pdfUrl, title: "Конспект" })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <FileText size={14} /> Переглянути конспект
          </button>
        )}
      </section>

      {/* Where it stands */}
      {state === "returned" && hw.review && (
        <Banner tone="amber" Icon={RotateCcw} title="Вчитель повернув на доопрацювання">
          {hw.review.comment && <p className="whitespace-pre-wrap">{hw.review.comment}</p>}
          <p className="text-xs opacity-80">Виправ, додай нові фото й здай ще раз.</p>
        </Banner>
      )}
      {state === "submitted" && !editingSubmitted && (
        <Banner tone="blue" Icon={Hourglass} title="Здано — чекає перевірки">
          <p>
            {hw.submission?.submittedAt ? `Здано ${formatDate(hw.submission.submittedAt)}. ` : ""}
            Щойно вчитель перевірить, тут зʼявиться оцінка.
          </p>
        </Banner>
      )}
      {state === "reviewed" && hw.review && (
        <section className="flex items-start gap-4 rounded-[18px] border border-green-500/25 bg-green-500/[0.06] p-5">
          {hw.maxScore && hw.review.score !== null ? (
            <span className="flex h-14 min-w-16 shrink-0 flex-col items-center justify-center rounded-[12px] bg-green-500/15 px-2 text-green-700 dark:text-green-300">
              <span className="font-mono text-xl font-bold leading-none tabular-nums">
                {hw.review.score}
                <span className="text-xs font-semibold opacity-70">/{hw.maxScore}</span>
              </span>
              <span className="mt-0.5 text-[9px] font-semibold">БАЛ</span>
            </span>
          ) : (
            <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-green-600" />
          )}
          <div className="min-w-0 space-y-1">
            <p className="font-semibold">Перевірено</p>
            {hw.review.comment ? (
              <p className="whitespace-pre-wrap text-sm">{hw.review.comment}</p>
            ) : (
              <p className="text-sm text-muted-foreground">Вчитель не залишив коментаря.</p>
            )}
          </div>
        </section>
      )}

      {/* The student's work */}
      <section className="space-y-3 rounded-[18px] border border-border/50 bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-bold">Моя робота</h2>
          {state === "submitted" && !editingSubmitted && (
            <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setEditingSubmitted(true)}>
              <Pencil size={14} /> Змінити
            </Button>
          )}
        </div>

        {editable && shown.length === 0 && !uploading ? (
          <AddPhotos onFiles={add} big />
        ) : (
          <div className="flex flex-wrap gap-2">
            {shown.map((p, i) => (
              <TaskPhotoThumb key={p.url} photo={p} index={i} onOpen={() => setViewing(i)} onRemove={editable ? () => remove(p) : undefined} />
            ))}
            {Array.from({ length: uploading }, (_, i) => (
              <div key={`u${i}`} className="flex size-24 items-center justify-center rounded-[12px] border border-dashed border-border bg-muted/50 text-muted-foreground">
                <Loader2 size={18} className="animate-spin" />
              </div>
            ))}
            {editable && !uploading && photos.length < MAX_PHOTOS && <AddPhotos onFiles={add} />}
          </div>
        )}

        {editable ? (
          <Textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => !editingSubmitted && photos.length > 0 && saveTaskDraft(hw, photos, text).catch(() => {})}
            placeholder="Коментар для вчителя (необовʼязково): напр. «у № 415 не впевнений»"
          />
        ) : (
          hw.submission?.text && <p className="whitespace-pre-wrap border-l-2 border-border pl-2 text-sm text-muted-foreground">{hw.submission.text}</p>
        )}
      </section>

      {editable && (
        <div className="sticky bottom-4 z-30 flex items-center gap-3 rounded-[18px] border border-glass-edge bg-glass p-2 pl-4 shadow-pill backdrop-blur-xl">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">
            {uploading
              ? "Завантажуємо фото..."
              : photos.length
                ? "Перевір, що всі сторінки видно чітко"
                : "Додай хоча б одне фото роботи"}
          </p>
          {editingSubmitted && (
            <Button
              variant="ghost"
              onClick={() => {
                setPhotos(hw.submission?.photos ?? []);
                setEditingSubmitted(false);
              }}
            >
              Скасувати
            </Button>
          )}
          <Button disabled={!photos.length || !!uploading || busy} onClick={submit} className="gap-1.5">
            <Send size={15} />
            {busy ? "Здаємо..." : state === "returned" || editingSubmitted ? "Здати ще раз" : "Здати роботу"}
          </Button>
        </div>
      )}

      <PhotoViewer photos={shown} index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />
    </div>
  );
}

function AddPhotos({ onFiles, big }: { onFiles: (f: FileList) => void; big?: boolean }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-foreground/25 text-muted-foreground transition-colors hover:border-foreground/50 hover:text-foreground",
        big ? "h-32 w-full flex-col text-sm" : "size-24 flex-col text-[11px]",
      )}
    >
      <Camera size={big ? 24 : 18} />
      {big ? (
        <>
          <span className="font-semibold text-foreground">Сфотографувати або вибрати фото</span>
          <span className="text-xs">Кожна сторінка — окремим фото</span>
        </>
      ) : (
        "Ще фото"
      )}
      <input
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function Banner({
  tone,
  Icon,
  title,
  children,
}: {
  tone: "amber" | "blue";
  Icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex items-start gap-3 rounded-[18px] border p-4 text-sm",
        tone === "amber"
          ? "border-amber-500/30 bg-amber-500/[0.07] text-amber-900 dark:text-amber-100"
          : "border-blue-500/25 bg-blue-500/[0.06] text-blue-900 dark:text-blue-100",
      )}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 space-y-1">
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </section>
  );
}
