import type { BankQuestion } from "@/lib/tests";
import { nmtSection, nmtTopic } from "@/lib/nmt-topics";
import type { NmtTask } from "./types";

export type { NmtTask } from "./types";

const LETTERS = ["А", "Б", "В", "Г", "Д"] as const;

/** Built-in task → bank question, so practice treats both the same. Id: "nmt:<topic>:<task id>". */
export function taskToQuestion(topicId: string, t: NmtTask): BankQuestion {
  const topic = nmtTopic(topicId);
  const meta = {
    id: `nmt:${topicId}:${t.id}`,
    topicId: nmtSection(topic?.section)?.legacy[0] ?? "algebra",
    subtopicId: topicId,
    difficulty: (t.difficulty + 1) as 2 | 3 | 4,
    status: "approved" as const,
    text: t.text,
    explanation: t.explanation,
    figure: t.figure,
  };
  switch (t.type) {
    case "mcq":
      return {
        ...meta,
        type: "mcq",
        options: t.options.map((text, i) => ({ id: LETTERS[i], text })),
        correctOptionId: t.answer,
        optionFigures: t.optionFigures
          ? Object.fromEntries(t.optionFigures.map((f, i) => [LETTERS[i], f]))
          : undefined,
      };
    case "open":
      return { ...meta, type: "open", correctAnswer: t.answer, tolerance: t.tolerance };
    case "matching":
      return {
        ...meta,
        type: "matching",
        leftItems: t.rows.map((text, i) => ({ id: String(i + 1), text })),
        rightOptions: t.options.map((text, i) => ({ id: LETTERS[i], text })),
        correctPairs: { "1": t.answer[0], "2": t.answer[1], "3": t.answer[2] },
      };
  }
}

/** All built-in tasks as bank questions. Loaded on demand: the task files are large. */
export async function loadBuiltinQuestions(): Promise<BankQuestion[]> {
  const { NMT_TASKS } = await import("./all");
  return Object.entries(NMT_TASKS).flatMap(([topicId, tasks]) => tasks.map((t) => taskToQuestion(topicId, t)));
}
