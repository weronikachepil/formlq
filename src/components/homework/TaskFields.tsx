"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadQuestionImage } from "@/lib/storage";
import { Textarea, TextInput } from "@/components/ui/text-field";
import { MathText } from "@/components/MathText";
import { cn } from "@/lib/utils";

/** Common scales: the school 12, a 10-point test, percents. `0` = checked without a score. */
const SCALES = [12, 10, 100, 0] as const;

/**
 * The «Своє завдання» part of the new-homework form: what to do (text with formulas and/or
 * pictures of the task — a page from a textbook, a worksheet) and how it's graded.
 */
export function TaskFields({
  text,
  onText,
  images,
  onImages,
  maxScore,
  onMaxScore,
}: {
  text: string;
  onText: (v: string) => void;
  images: string[];
  onImages: (v: string[]) => void;
  maxScore: number;
  onMaxScore: (v: number) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const custom = !SCALES.includes(maxScore as (typeof SCALES)[number]);

  async function add(files: FileList) {
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadQuestionImage("homework", "task", f));
      onImages([...images, ...urls]);
    } catch {
      toast.error("Не вдалося завантажити фото");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="task-text" className="px-1 text-xs font-semibold text-muted-foreground">
          Умова
        </label>
        <Textarea
          id="task-text"
          rows={4}
          value={text}
          onChange={(e) => onText(e.target.value)}
          placeholder="Напр. Підручник Мерзляк, §12, № 412, 415, 418. Розвʼязання — у зошиті, сфотографуй сторінки."
        />
        {/\$/.test(text) && (
          <div className="rounded-[12px] bg-muted/50 px-3 py-2 text-sm">
            <MathText text={text} />
          </div>
        )}
        <p className="px-1 text-[11px] text-muted-foreground">
          Формули — між знаками $…$. Учень виконає в зошиті й прикріпить фото.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {images.map((url) => (
          <div key={url} className="relative size-20 overflow-hidden rounded-[12px] border border-border/50">
            {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL, sized by CSS */}
            <img src={url} alt="Фото умови" className="size-full object-cover" />
            <button
              type="button"
              aria-label="Прибрати фото"
              onClick={() => onImages(images.filter((u) => u !== url))}
              className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X size={13} />
            </button>
          </div>
        ))}
        <label
          className={cn(
            "flex h-20 cursor-pointer items-center gap-2 rounded-[12px] border border-dashed border-foreground/20 px-4 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground",
            images.length > 0 && "w-20 justify-center px-0",
            uploading && "pointer-events-none opacity-60",
          )}
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
          {images.length === 0 && (uploading ? "Завантаження..." : "Додати фото умови")}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="px-1 text-xs font-semibold text-muted-foreground">Оцінювання</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {SCALES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={maxScore === s}
              onClick={() => onMaxScore(s)}
              className={cn(
                "h-8 rounded-[8px] border px-3 text-sm font-medium transition-colors",
                maxScore === s
                  ? "border-foreground bg-foreground text-background"
                  : "border-border/60 text-muted-foreground hover:text-foreground",
              )}
            >
              {s ? `з ${s}` : "Без балу"}
            </button>
          ))}
          <div className="flex items-center gap-1.5 pl-1 text-sm text-muted-foreground">
            інша:
            <TextInput
              type="number"
              min={1}
              max={1000}
              inputMode="numeric"
              aria-label="Свій максимальний бал"
              value={custom ? String(maxScore) : ""}
              onChange={(e) => onMaxScore(Math.max(0, Math.min(1000, Math.round(Number(e.target.value) || 0))))}
              className={cn("h-8 w-20", custom && "border-foreground")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
