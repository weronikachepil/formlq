"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, Loader2, X } from "lucide-react";
import type { TaskPhoto } from "@/lib/tutor";
import { cn } from "@/lib/utils";

/** The photo's link, or "error" once it failed to load. */
function useUrl(photo: TaskPhoto | null): string | null | "error" {
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    if (!photo) return;
    const img = new Image();
    img.onerror = () => setFailed(photo.url);
    img.src = photo.url;
  }, [photo]);
  if (!photo) return null;
  return failed === photo.url ? "error" : photo.url;
}

/** A square preview; tap opens it big. */
export function TaskPhotoThumb({
  photo,
  index,
  onOpen,
  onRemove,
  className,
}: {
  photo: TaskPhoto;
  index: number;
  onOpen: () => void;
  onRemove?: () => void;
  className?: string;
}) {
  const url = useUrl(photo);
  return (
    <div className={cn("relative size-24 shrink-0 overflow-hidden rounded-[12px] border border-border/50 bg-muted", className)}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Відкрити фото ${index + 1}`}
        className="flex size-full items-center justify-center text-muted-foreground"
      >
        {url === "error" ? (
          <ImageOff size={18} />
        ) : url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL, sized by CSS
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <Loader2 size={16} className="animate-spin" />
        )}
      </button>
      <span className="pointer-events-none absolute bottom-1 left-1 rounded-[6px] bg-black/55 px-1.5 text-[10px] font-semibold text-white tabular-nums">
        {index + 1}
      </span>
      {onRemove && (
        <button
          type="button"
          aria-label="Прибрати фото"
          onClick={onRemove}
          className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/** Full-screen photo viewer with ← → (keys or buttons). */
export function PhotoViewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: TaskPhoto[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const photo = index === null ? null : (photos[index] ?? null);
  const url = useUrl(photo);
  const n = photos.length;

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < n - 1) onIndex(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onIndex(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, n, onIndex, onClose]);

  if (index === null) return null;
  const nav = "absolute top-1/2 -translate-y-1/2 flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30";

  return (
    <div className="fixed inset-0 z-90 flex items-center justify-center bg-black/90" onClick={onClose}>
      <div className="absolute left-4 top-4 text-sm font-semibold text-white/80 tabular-nums">
        {index + 1} / {n}
      </div>
      <button type="button" aria-label="Закрити" onClick={onClose} className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10">
        <X size={22} />
      </button>
      {url && url !== "error" ? (
        // eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL
        <img src={url} alt={`Фото ${index + 1}`} className="max-h-[90dvh] max-w-[94vw] object-contain" onClick={(e) => e.stopPropagation()} />
      ) : url === "error" ? (
        <p className="text-sm text-white/70">Не вдалося відкрити фото</p>
      ) : (
        <Loader2 className="animate-spin text-white" />
      )}
      {n > 1 && (
        <>
          <button type="button" aria-label="Попереднє" disabled={index === 0} onClick={(e) => (e.stopPropagation(), onIndex(index - 1))} className={cn(nav, "left-3")}>
            <ChevronLeft size={22} />
          </button>
          <button type="button" aria-label="Наступне" disabled={index === n - 1} onClick={(e) => (e.stopPropagation(), onIndex(index + 1))} className={cn(nav, "right-3")}>
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </div>
  );
}

/** The tutor's pictures of the task (public Cloudinary links). */
export function TaskConditionImages({ images }: { images: string[] }) {
  if (!images.length) return null;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {images.map((url, i) => (
        <a key={url} href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-[12px] border border-border/50">
          {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL */}
          <img src={url} alt={`Умова, фото ${i + 1}`} className="w-full object-contain" />
        </a>
      ))}
    </div>
  );
}
