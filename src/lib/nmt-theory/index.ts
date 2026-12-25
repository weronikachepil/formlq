import type { TopicLesson } from "./types";
import { NUMBERS_LESSONS } from "./numbers";
import { EQUATIONS_LESSONS } from "./equations";
import { FUNCTIONS_LESSONS } from "./functions";
import { STATS_LESSONS } from "./stats";
import { PLANE_LESSONS } from "./plane";
import { SOLID_LESSONS } from "./solid";

export type { TopicLesson } from "./types";

const LESSONS: Record<string, TopicLesson> = {
  ...NUMBERS_LESSONS,
  ...EQUATIONS_LESSONS,
  ...FUNCTIONS_LESSONS,
  ...STATS_LESSONS,
  ...PLANE_LESSONS,
  ...SOLID_LESSONS,
};

export function lessonFor(topicId: string): TopicLesson | undefined {
  return LESSONS[topicId];
}
