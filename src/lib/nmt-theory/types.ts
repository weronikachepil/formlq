import type { Figure } from "@/lib/figures/types";

/**
 * Full lesson for an НМТ topic (shown above the practice on /dashboard/topics/[id]).
 *
 * Text conventions (rendered by MathText + a tiny block parser):
 * - inline math `$...$`, display math `$$...$$` (KaTeX; `\mathrm{tg}`, `\mathrm{ctg}` for tg/ctg);
 * - a paragraph is one string; a line starting with "- " inside it is a bullet;
 * - **bold** for key terms.
 */
export interface TopicLesson {
  /** 1–2 sentences: what the topic is and how it shows up on НМТ. */
  intro: string;
  /** The explanation, in short titled blocks (definition → rule → method). */
  blocks: { title: string; body: string[]; /** Drawn after the text. */ figure?: Figure }[];
  /** Worked examples, easy → exam level; the student tries first, then opens the solution. */
  examples: {
    /** e.g. "Демо НМТ-2026, №15" when taken from an official variant. */
    source?: string;
    problem: string;
    /** The figure the problem refers to (drawn under the condition). */
    figure?: Figure;
    /** Answer options for a choice task, e.g. ["А 150", "Б 300", ...]. */
    options?: string[];
    steps: string[];
    answer: string;
  }[];
}
