import type { Figure } from "@/lib/figures/types";

export type Letter = "А" | "Б" | "В" | "Г" | "Д";
type Five<T> = [T, T, T, T, T];

interface TaskBase {
  /** Stable within the topic ("01", "02", …): never renumber or reuse — progress is stored by it. */
  id: string;
  difficulty: 1 | 2 | 3;
  /** НМТ-2026 task number this one mirrors (see NMT_2026_MAP), when it does. */
  slot?: number;
  /** Condition. Same text conventions as lessons: $..$ math, **bold**, "- " bullet lines. */
  text: string;
  figure?: Figure;
  /** Full solution, shown after the answer is checked. */
  explanation: string;
}

/**
 * A built-in НМТ practice task (one of the exam's three formats). Lives in code next to the
 * lessons; converted to a bank question for the practice session (lib/nmt-tasks/index.ts).
 */
export type NmtTask = TaskBase &
  (
    | {
        type: "mcq";
        /** Options А–Д in order (text; may be "" when the option is a picture). */
        options: Five<string>;
        /** Pictures as options (e.g. "which graph…"), in order А–Д. */
        optionFigures?: Five<Figure>;
        answer: Letter;
      }
    | {
        type: "open";
        /** Number as written on the answer sheet: "-2.5", "1650". */
        answer: string;
        tolerance?: number;
      }
    | {
        type: "matching";
        /** Rows 1–3. */
        rows: [string, string, string];
        /** Options А–Д. */
        options: Five<string>;
        /** Letter for rows 1, 2, 3. */
        answer: [Letter, Letter, Letter];
      }
  );
