import { notify } from "@/lib/notify";
import { Timestamp } from "firebase/firestore";
import { uploadQuestionImage } from "@/lib/storage";
import { updateHomework, type Homework, type TaskPhoto } from "@/lib/tutor";

export { taskState, taskScoreLabel, taskScorePct, type TaskState } from "@/lib/homework-status";

/** Longest side of an uploaded photo: sharp enough for handwriting, light enough for phones. */
const MAX_SIDE = 2000;
export const MAX_PHOTOS = 10;

/** Downscales a phone photo to JPEG (several MB → a few hundred KB). Non-images are refused. */
async function compress(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("not-image");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file; // a format the browser can't decode: upload as is
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.85));
}

/** Uploads one photo of the student's work (downscaled first) and returns it. */
export async function uploadTaskPhoto(hwId: string, file: File): Promise<TaskPhoto> {
  const blob = await compress(file);
  const jpeg = new File([blob], "work.jpg", { type: blob.type || "image/jpeg" });
  return { url: await uploadQuestionImage(hwId, "work", jpeg) };
}

/** Saves the draft (photos and a note) without handing it in. */
export function saveTaskDraft(hw: Homework, photos: TaskPhoto[], text: string) {
  return updateHomework(hw.id, {
    status: "in_progress",
    submission: { photos, text, submittedAt: null },
  });
}

/** «Здати»: the student hands the work in. */
export async function submitTask(hw: Homework, photos: TaskPhoto[], text: string) {
  await updateHomework(hw.id, {
    status: "completed",
    submission: { photos, text, submittedAt: Timestamp.now() },
    // A resubmission waits for a fresh check.
    review: null,
  });
  notify({ type: "homework-submitted", homeworkId: hw.id });
}

/** The tutor's check: a score (or none) and a comment. */
export async function reviewTask(hw: Homework, score: number | null, comment: string) {
  await updateHomework(hw.id, { review: { score, comment, reviewedAt: Timestamp.now() } });
  notify({ type: "homework-reviewed", homeworkId: hw.id });
}

/** Back to the student for rework, with what to fix; their photos stay. */
export async function returnTask(hw: Homework, comment: string) {
  await updateHomework(hw.id, {
    status: "in_progress",
    submission: { photos: hw.submission?.photos ?? [], text: hw.submission?.text ?? "", submittedAt: null },
    review: { score: null, comment, reviewedAt: Timestamp.now(), returned: true },
  });
  notify({ type: "homework-reviewed", homeworkId: hw.id });
}
