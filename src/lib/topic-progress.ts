import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * A student's practice in one НМТ topic: users/{uid}/topicProgress/{topicId}.
 * Readable by the student and their tutors (firestore.rules).
 */
export interface TopicProgress {
  topicId: string;
  /** Questions answered right at least once (and not wrong since). */
  correctIds: string[];
  /** Answered wrong last time: come back first in the next session. */
  wrongIds: string[];
  answered: number;
  correct: number;
  /** Questions in the topic when last practised (for the share mastered). */
  total: number;
  updatedAt?: Timestamp;
}

export type ProgressMap = Record<string, TopicProgress>;

const col = (uid: string) => collection(db, "users", uid, "topicProgress");

export function subscribeTopicProgress(uid: string, cb: (p: ProgressMap) => void): () => void {
  return onSnapshot(
    col(uid),
    (snap) => {
      const out: ProgressMap = {};
      for (const d of snap.docs) {
        const v = d.data() as Partial<TopicProgress>;
        out[d.id] = {
          topicId: d.id,
          correctIds: v.correctIds ?? [],
          wrongIds: v.wrongIds ?? [],
          answered: v.answered ?? 0,
          correct: v.correct ?? 0,
          total: v.total ?? 0,
          updatedAt: v.updatedAt,
        };
      }
      cb(out);
    },
    () => cb({}),
  );
}

/** Records one answer in its topic. `total` = questions in that topic now. */
export function recordTopicAnswer(uid: string, topicId: string, questionId: string, correct: boolean, total: number) {
  return setDoc(
    doc(col(uid), topicId),
    {
      correctIds: correct ? arrayUnion(questionId) : arrayRemove(questionId),
      wrongIds: correct ? arrayRemove(questionId) : arrayUnion(questionId),
      answered: increment(1),
      correct: increment(correct ? 1 : 0),
      total,
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

/** Share of the topic's questions solved, 0..1 (0 when never practised). */
export function mastery(p: TopicProgress | undefined): number {
  if (!p || !p.total) return 0;
  return Math.min(1, p.correctIds.length / p.total);
}

/** «Не почато» / «Почато» / «Добре» / «Освоєно». */
export function masteryLabel(p: TopicProgress | undefined): { label: string; tone: "none" | "low" | "mid" | "high" } {
  if (!p || !p.answered) return { label: "Не почато", tone: "none" };
  const k = mastery(p);
  if (k >= 0.8) return { label: "Освоєно", tone: "high" };
  if (k >= 0.4) return { label: "Добре", tone: "mid" };
  return { label: "Почато", tone: "low" };
}

/**
 * Picks a session: last mistakes first, then questions never solved, then the rest — each group
 * shuffled, so repeated sessions don't start with the same question.
 */
export function pickSession<T extends { id: string }>(pool: T[], p: TopicProgress | undefined, n: number): T[] {
  const wrong = new Set(p?.wrongIds ?? []);
  const solved = new Set(p?.correctIds ?? []);
  const shuffle = (a: T[]) => {
    const x = [...a];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    return x;
  };
  const mistakes = shuffle(pool.filter((q) => wrong.has(q.id))).slice(0, Math.ceil(n / 2));
  const fresh = shuffle(pool.filter((q) => !wrong.has(q.id) && !solved.has(q.id)));
  const rest = shuffle(pool.filter((q) => !wrong.has(q.id) && solved.has(q.id)));
  return [...mistakes, ...fresh, ...rest].slice(0, n);
}
