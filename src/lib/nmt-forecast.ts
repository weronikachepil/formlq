import { NMT_2026_MAP, NMT_SECTIONS, NMT_TOPICS, type NmtSectionId } from "@/lib/nmt-topics";
import type { ProgressMap } from "@/lib/topic-progress";

/**
 * "If НМТ were today": the expected test score from the student's practice, on the exam's own
 * structure. Each task number takes its topic(s) from NMT_2026_MAP (weighted by how often each
 * came up), the chance to solve it is the student's accuracy in that topic, and the expected
 * points are converted to 100–200 with the official 2026 table.
 */

/** Official НМТ-2026 maths conversion: test points → 100–200 (below 5 = threshold not passed). */
const SCALE: Record<number, number> = {
  5: 100, 6: 108, 7: 115, 8: 123, 9: 131, 10: 134, 11: 137, 12: 140, 13: 143, 14: 145,
  15: 147, 16: 148, 17: 149, 18: 150, 19: 151, 20: 152, 21: 155, 22: 159, 23: 163, 24: 167,
  25: 170, 26: 173, 27: 176, 28: 180, 29: 184, 30: 189, 31: 194, 32: 200,
};
export const MAX_TEST_POINTS = 32;

/** 100–200, or null when below the threshold (fewer than 5 test points). */
export function toScale(testPoints: number): number | null {
  const p = Math.round(testPoints);
  return p < 5 ? null : SCALE[Math.min(p, MAX_TEST_POINTS)];
}

const points = (n: number) => (n <= 15 ? 1 : n <= 18 ? 3 : 2);
/** Chance of a blind guess: one of five; matching ≈ one of five per row; short answer — none. */
const guess = (n: number) => (n <= 18 ? 0.2 : 0);

/**
 * Chance to solve a task of the topic: accuracy, pulled towards blind guessing while there are
 * few answers (two "virtual" guesses), so one lucky answer doesn't promise 200.
 */
function chance(progress: ProgressMap, topicId: string, n: number): number {
  const p = progress[topicId];
  const g = guess(n);
  if (!p?.answered) return g;
  return (p.correct + 2 * g) / (p.answered + 2);
}

function expected(progress: ProgressMap): number {
  let total = 0;
  for (const { n, topics } of NMT_2026_MAP) {
    const weight = topics.reduce((a, [, v]) => a + v, 0);
    const p = topics.reduce((a, [id, v]) => a + (v / weight) * chance(progress, id, n), 0);
    total += points(n) * p;
  }
  return total;
}

export interface Forecast {
  /** Expected test points, 0–32. */
  testPoints: number;
  /** 100–200, null = below the threshold. */
  score: number | null;
  /** Answers it's based on. */
  answered: number;
  /** Topics that would add the most if brought to a solid level (≈ 90 %), best first. */
  gains: { topicId: string; points: number; scoreGain: number }[];
}

export function forecast(progress: ProgressMap): Forecast {
  const base = expected(progress);
  const answered = Object.values(progress).reduce((a, p) => a + p.answered, 0);
  const gains = NMT_TOPICS.map((t) => {
    const cur = progress[t.id];
    // As if the topic were practised to ~90 %.
    const better: ProgressMap = { ...progress, [t.id]: { topicId: t.id, correctIds: [], wrongIds: [], total: 0, answered: 20, correct: 18 } };
    if (cur && cur.answered >= 20 && cur.correct / cur.answered >= 0.9) return null;
    const pts = expected(better) - base;
    const now = toScale(base) ?? 0;
    const then = toScale(base + pts) ?? 0;
    return { topicId: t.id, points: pts, scoreGain: then - now };
  })
    .filter((g): g is NonNullable<typeof g> => !!g && g.points > 0.05)
    .sort((a, b) => b.points - a.points);
  return { testPoints: base, score: toScale(base), answered, gains };
}

/** Share of right answers overall and per program section (null = nothing answered yet). */
export function accuracy(progress: ProgressMap): {
  overall: { correct: number; answered: number };
  sections: { id: NmtSectionId; name: string; correct: number; answered: number }[];
} {
  const sections = NMT_SECTIONS.map((s) => {
    const ps = NMT_TOPICS.filter((t) => t.section === s.id)
      .map((t) => progress[t.id])
      .concat(progress[s.id] ? [progress[s.id]] : [])
      .filter(Boolean);
    return {
      id: s.id,
      name: s.name,
      correct: ps.reduce((a, p) => a + p.correct, 0),
      answered: ps.reduce((a, p) => a + p.answered, 0),
    };
  });
  return {
    overall: {
      correct: sections.reduce((a, s) => a + s.correct, 0),
      answered: sections.reduce((a, s) => a + s.answered, 0),
    },
    sections,
  };
}
