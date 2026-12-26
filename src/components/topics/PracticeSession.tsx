"use client";

import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { bankToTestQuestion, scoreQuestion, type BankQuestion } from "@/lib/tests";
import { MathText, bigFractions } from "@/components/MathText";
import { Figure } from "@/components/figures/Figure";
import { LessonText } from "@/components/topics/LessonText";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";

export interface SessionResult {
  correct: number;
  total: number;
  /** Questions answered wrong, to look at again. */
  missed: BankQuestion[];
}

/**
 * One practice session: a question at a time, checked at once with the right answer and the
 * explanation, then the next. Answer formats are the exam's: one of five, matching (rows →
 * letters, like the answer sheet), short numeric answer.
 */
export function PracticeSession({
  questions,
  onAnswer,
  onFinish,
  onRestart,
  restartLabel = "Ще серія",
}: {
  questions: BankQuestion[];
  /** Saves each answer as it's checked. */
  onAnswer: (q: BankQuestion, correct: boolean) => void;
  onFinish?: (r: SessionResult) => void;
  onRestart?: () => void;
  restartLabel?: string;
}) {
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState("");
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<boolean | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  const q = questions[i];
  const total = questions.length;

  if (done || !q) {
    const correct = results.filter(Boolean).length;
    const missed = questions.filter((_, k) => results[k] === false);
    return <Summary correct={correct} total={total} missed={missed} onRestart={onRestart} restartLabel={restartLabel} />;
  }

  const canCheck =
    q.type === "mcq" ? !!answer : q.type === "open" ? !!answer.trim() : q.leftItems.every((l) => !!pairs[l.id]);

  function check() {
    if (!canCheck || checked !== null) return;
    const value = q.type === "matching" ? JSON.stringify(pairs) : answer;
    const ok = scoreQuestion(bankToTestQuestion(q, 0), value).correct;
    setChecked(ok);
    setResults((r) => [...r, ok]);
    onAnswer(q, ok);
  }

  function next() {
    if (i + 1 >= total) {
      const all = results;
      const correct = all.filter(Boolean).length;
      onFinish?.({ correct, total, missed: questions.filter((_, k) => all[k] === false) });
      setDone(true);
      return;
    }
    setI(i + 1);
    setAnswer("");
    setPairs({});
    setChecked(null);
  }

  return (
    <div className="space-y-4">
      {/* Progress: one segment per question, coloured once answered. */}
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden>
          {questions.map((x, k) => (
            <span
              key={x.id}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                results[k] === true ? "bg-green-500" : results[k] === false ? "bg-red-400" : k === i ? "bg-foreground/40" : "bg-muted",
              )}
            />
          ))}
        </div>
        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
          {i + 1} / {total}
        </span>
      </div>

      <section className="space-y-4 rounded-[18px] border border-border/50 bg-card p-5 sm:p-6">
        <div className="space-y-2 text-[15px] leading-relaxed [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden">
          <LessonText text={q.text} />
        </div>
        {q.figure && <Figure figure={q.figure} className="rounded-[12px] border border-border/50 px-2 py-3" />}
        {q.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL
          <img src={q.imageUrl} alt="" className="max-h-72 w-full rounded-[12px] border border-border/50 object-contain" />
        )}

        {q.type === "mcq" && (
          <div className={cn("grid gap-2", q.optionFigures && "sm:grid-cols-2")}>
            {q.options.map((o) => {
              const picked = answer === o.id;
              const right = checked !== null && o.id === q.correctOptionId;
              const wrong = checked === false && picked;
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={checked !== null}
                  onClick={() => setAnswer(o.id)}
                  className={cn(
                    "flex items-start gap-3 rounded-[12px] border px-4 py-3 text-left text-sm transition-colors",
                    right
                      ? "border-green-500 bg-green-500/10"
                      : wrong
                        ? "border-red-400 bg-red-500/10"
                        : picked
                          ? "border-foreground bg-foreground/[0.04]"
                          : "border-border/60 hover:border-foreground/40",
                  )}
                >
                  <span className="w-4 shrink-0 font-bold">{o.id}</span>
                  <span className="min-w-0 flex-1">
                    {o.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL
                      <img src={o.imageUrl} alt={o.id} className="mb-1 max-h-32 rounded-[8px] object-contain" />
                    )}
                    {q.optionFigures?.[o.id] && <Figure figure={q.optionFigures[o.id]} className="mb-1 justify-start [&_svg]:max-h-40" />}
                    {o.text && <MathText text={bigFractions(o.text)} />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {q.type === "open" && (
          <div className="flex max-w-xs items-center gap-2">
            <TextInput
              inputMode="decimal"
              autoFocus
              value={answer}
              disabled={checked !== null}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check()}
              placeholder="Відповідь, напр. −2,5"
              className={cn(checked === true && "border-green-500", checked === false && "border-red-400")}
            />
          </div>
        )}

        {q.type === "matching" && (
          <div className="space-y-3">
            <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                {q.leftItems.map((l) => (
                  <p key={l.id} className="text-sm">
                    <b className="mr-1.5">{l.id}</b>
                    <MathText text={bigFractions(l.text)} />
                  </p>
                ))}
              </div>
              <div className="space-y-1.5">
                {q.rightOptions.map((r) => (
                  <p key={r.id} className="text-sm">
                    <b className="mr-1.5">{r.id}</b>
                    <MathText text={bigFractions(r.text)} />
                  </p>
                ))}
              </div>
            </div>
            {/* The answer grid, as on the exam sheet: one letter per row. */}
            <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `auto repeat(${q.rightOptions.length}, 2.5rem)` }}>
              <span />
              {q.rightOptions.map((r) => (
                <span key={r.id} className="text-center text-xs font-semibold text-muted-foreground">
                  {r.id}
                </span>
              ))}
              {q.leftItems.map((l) => (
                <Row key={l.id}>
                  <span className="pr-2 text-sm font-semibold leading-10">{l.id}</span>
                  {q.rightOptions.map((r) => {
                    const picked = pairs[l.id] === r.id;
                    const right = checked !== null && q.correctPairs[l.id] === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        disabled={checked !== null}
                        aria-label={`${l.id} — ${r.id}`}
                        aria-pressed={picked}
                        onClick={() => setPairs((p) => ({ ...p, [l.id]: r.id }))}
                        className={cn(
                          "flex size-10 items-center justify-center rounded-[8px] border transition-colors",
                          right
                            ? "border-green-500 bg-green-500/15 text-green-700"
                            : picked && checked !== null
                              ? "border-red-400 bg-red-500/10 text-red-600"
                              : picked
                                ? "border-foreground bg-foreground text-background"
                                : "border-border/60 hover:border-foreground/40",
                        )}
                      >
                        {(picked || right) && <Check size={16} strokeWidth={3} />}
                      </button>
                    );
                  })}
                </Row>
              ))}
            </div>
          </div>
        )}

        {checked !== null && (
          <div
            className={cn(
              "flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[12px] px-4 py-3 text-sm font-semibold",
              checked ? "bg-green-500/10 text-green-700 dark:text-green-400" : "bg-red-500/10 text-red-600 dark:text-red-400",
            )}
            role="status"
          >
            {checked ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {checked ? "Правильно!" : "Неправильно"}
            {!checked && q.type === "open" && (
              <span className="font-normal text-foreground">
                Правильна відповідь: <b>{q.correctAnswer}</b>
              </span>
            )}
            {!checked && q.type === "mcq" && (
              <span className="font-normal text-foreground">
                Правильна відповідь: <b>{q.correctOptionId}</b>
              </span>
            )}
          </div>
        )}
        {checked !== null && (q.explanation || q.explanationImageUrl) && (
          <div className="space-y-2 rounded-[12px] bg-muted/50 px-4 py-3 text-sm leading-relaxed">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Розв&apos;язання</p>
            {q.explanation && (
              <div className="space-y-2 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden">
                <LessonText text={q.explanation} />
              </div>
            )}
            {q.explanationImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- Cloudinary URL
              <img src={q.explanationImageUrl} alt="" className="max-h-60 rounded-[8px] object-contain" />
            )}
          </div>
        )}
      </section>

      <div className="flex justify-end">
        {checked === null ? (
          <Button onClick={check} disabled={!canCheck} size="lg" className="gap-1.5">
            <Check size={16} /> Перевірити
          </Button>
        ) : (
          <Button onClick={next} size="lg" className="gap-1.5" autoFocus>
            {i + 1 >= total ? "Підсумок" : "Далі"} <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Lets a matching row's cells sit in the parent grid. */
function Row({ children }: { children: React.ReactNode }) {
  return <div className="contents">{children}</div>;
}

function Summary({
  correct,
  total,
  missed,
  onRestart,
  restartLabel,
}: {
  correct: number;
  total: number;
  missed: BankQuestion[];
  onRestart?: () => void;
  restartLabel: string;
}) {
  const pct = total ? Math.round((correct / total) * 100) : 0;
  return (
    <section className="space-y-4 rounded-[18px] border border-border/50 bg-card p-6 text-center">
      <p className="font-heading text-4xl font-bold tabular-nums">
        {correct}
        <span className="text-xl text-muted-foreground"> / {total}</span>
      </p>
      <p className="text-sm text-muted-foreground">
        {pct >= 80 ? "Чудово — тема йде добре." : pct >= 50 ? "Непогано. Помилки повернуться в наступній серії." : "Перечитайте теорію вище — помилки повернуться в наступній серії."}
      </p>
      {missed.length > 0 && (
        <div className="mx-auto max-w-md space-y-1.5 text-left">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Помилки</p>
          {missed.map((q) => (
            <p key={q.id} className="line-clamp-2 rounded-[10px] bg-red-500/[0.06] px-3 py-2 text-sm">
              <MathText text={q.text} />
            </p>
          ))}
        </div>
      )}
      {onRestart && (
        <Button onClick={onRestart} size="lg" className="gap-1.5">
          <RotateCcw size={15} /> {restartLabel}
        </Button>
      )}
    </section>
  );
}
