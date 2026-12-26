"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllQuestions } from "@/lib/questions";
import { queryKeys, STALE } from "@/lib/queryKeys";
import { inPool, NMT_SECTIONS, NMT_TOPICS } from "@/lib/nmt-topics";
import { subscribeTopicProgress, type ProgressMap } from "@/lib/topic-progress";
import type { BankQuestion } from "@/lib/tests";
import { loadBuiltinQuestions } from "@/lib/nmt-tasks";

/**
 * Approved bank questions and someone's progress, with question counts per topic/section.
 * `progressOf`: whose progress (defaults to `uid`; a tutor passes a student's id, `null` = nobody's).
 */
export function useTopicData(uid: string | undefined, progressOf: string | null | undefined = uid) {
  const { data: bank, isLoading } = useQuery({
    queryKey: queryKeys.bankQuestions,
    queryFn: getAllQuestions,
    enabled: !!uid,
    staleTime: STALE.long,
    select: (qs: BankQuestion[]) => qs.filter((q) => (q.status ?? "draft") === "approved"),
  });
  // Built-in tasks hold figure functions, so they stay out of the (persisted) query cache.
  const [builtin, setBuiltin] = useState<BankQuestion[] | null>(null);
  useEffect(() => {
    let live = true;
    loadBuiltinQuestions()
      .then((qs) => live && setBuiltin(qs))
      .catch(() => live && setBuiltin([]));
    return () => {
      live = false;
    };
  }, []);
  // Keyed by whose it is, so switching students never shows the previous one's numbers
  // (empty for a moment instead; the page spinner only waits for the first load).
  const [loaded, setLoaded] = useState<{ of: string; progress: ProgressMap } | null>(null);
  useEffect(() => {
    if (!progressOf) return;
    return subscribeTopicProgress(progressOf, (progress) => setLoaded({ of: progressOf, progress }));
  }, [progressOf]);
  const progress = progressOf === null ? {} : !loaded ? null : loaded.of === progressOf ? loaded.progress : {};

  const all = useMemo(() => [...(builtin ?? []), ...(bank ?? [])], [builtin, bank]);

  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const t of NMT_TOPICS) out[t.id] = 0;
    for (const s of NMT_SECTIONS) out[s.id] = 0;
    for (const q of all) {
      if (q.subtopicId && q.subtopicId in out) out[q.subtopicId]++;
      for (const s of NMT_SECTIONS) if (inPool(q, s.id)) out[s.id]++;
    }
    return out;
  }, [all]);

  return { bank: all, progress: progress ?? {}, counts, loading: isLoading || progress === null || builtin === null };
}
