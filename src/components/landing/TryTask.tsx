"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowIcon } from "./icons";

/*
 * Three NMT-style tasks a visitor can solve without signing up. A wrong option
 * explains the specific slip behind it (each distractor is a typical mistake), then
 * shows the full solution — the same "answer + explanation" the real tests give.
 */

interface Option { value: string; why?: string }
interface Task { topic: string; text: string; options: Option[]; answer: number; solution: string }

const LETTERS = ["А", "Б", "В", "Г", "Д"];

const TASKS: Task[] = [
  {
    topic: "Геометрія",
    text: "Катети прямокутного трикутника дорівнюють 6 і 8. Знайдіть радіус кола, описаного навколо трикутника.",
    options: [
      { value: "2", why: "2 — це радіус вписаного кола: r = (a + b − c) / 2." },
      { value: "4,8", why: "4,8 — це висота, проведена до гіпотенузи." },
      { value: "5" },
      { value: "7", why: "7 — половина суми катетів. А центр описаного кола лежить на гіпотенузі." },
      { value: "10", why: "10 — це вся гіпотенуза. Радіус — її половина." },
    ],
    answer: 2,
    solution:
      "Гіпотенуза c = √(6² + 8²) = 10. Центр кола, описаного навколо прямокутного трикутника, — середина гіпотенузи, тому R = c / 2 = 5.",
  },
  {
    topic: "Логарифми",
    text: "Розв’яжіть рівняння log₂(x − 1) = 3.",
    options: [
      { value: "4", why: "Ви прирівняли x − 1 до 3. Але log₂(x − 1) = 3 означає x − 1 = 2³." },
      { value: "6", why: "2³ — це 2 · 2 · 2 = 8, а не 2 · 3." },
      { value: "7", why: "Схоже на 2 · 3 + 1. Тут степінь: 2³ = 8." },
      { value: "8", why: "8 — це x − 1. Залишилося додати 1." },
      { value: "9" },
    ],
    answer: 4,
    solution: "За означенням логарифма x − 1 = 2³ = 8, тож x = 9. Перевірка: x − 1 = 8 > 0, корінь підходить.",
  },
  {
    topic: "Корені",
    text: "Обчисліть значення виразу (√12 − √3)².",
    options: [
      { value: "9", why: "12 − 3 = 9: квадрат різниці — не різниця квадратів." },
      { value: "√3", why: "√3 — це вираз у дужках. Його ще треба піднести до квадрата." },
      { value: "3" },
      { value: "15", why: "12 + 3 = 15: забули подвоєний добуток −2 · √12 · √3 = −12." },
      { value: "12", why: "12 — це лише подвоєний добуток 2 · √12 · √3." },
    ],
    answer: 2,
    solution: "√12 = 2√3, тому √12 − √3 = √3, а (√3)² = 3.",
  },
];

export function TryTask() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => TASKS.map(() => null));

  if (step >= TASKS.length) {
    const right = picks.filter((p, i) => p === TASKS[i].answer).length;
    return (
      <div className="card try try-done" aria-live="polite">
        <p className="sc-label">Ваш результат</p>
        <p className="sc-num">{right}<span> з {TASKS.length}</span></p>
        <div className="sc-bar"><i style={{ width: `${(right / TASKS.length) * 100}%` }} /></div>
        <ul className="sc-topics">
          {TASKS.map((t, i) => {
            const ok = picks[i] === t.answer;
            return (
              <li key={t.topic}>
                {t.topic}
                <span className={`badge ${ok ? "ok" : "bad"}`}>{ok ? "✓ правильно" : "✗ помилка"}</span>
              </li>
            );
          })}
        </ul>
        <p className="sc-hint">
          {right === TASKS.length
            ? "Чисто! У повному тесті НМТ — бал за шкалою 100–200 і розбір кожного завдання."
            : "У повному тесті історія спроб покаже, які теми провисають, — і що повторити перед іспитом."}
        </p>
        <div className="try-actions">
          <Link className="btn" href="/register">Пройти повний тест <ArrowIcon /></Link>
          <button
            type="button"
            className="btn ghost"
            onClick={() => { setPicks(TASKS.map(() => null)); setStep(0); }}
          >
            Ще раз
          </button>
        </div>
      </div>
    );
  }

  const task = TASKS[step];
  const pick = picks[step];
  const answered = pick !== null;
  const correct = pick === task.answer;
  const last = step === TASKS.length - 1;

  function choose(i: number) {
    if (answered) return;
    setPicks((p) => p.map((v, k) => (k === step ? i : v)));
  }

  return (
    <div className="card try">
      <div className="q-head">
        <span className="q-n">{step + 1}</span>
        <span className="q-t">Завдання {step + 1} з {TASKS.length} · {task.topic}</span>
        <span className="q-pts">1 бал</span>
      </div>
      <p className="q-text">{task.text}</p>

      <div className="opts" role="group" aria-label="Варіанти відповіді">
        {task.options.map((o, i) => {
          const state = !answered ? "" : i === task.answer ? " ok" : i === pick ? " bad" : " dim";
          return (
            <button
              key={o.value}
              type="button"
              className={`opt${state}`}
              onClick={() => choose(i)}
              aria-disabled={answered}
              aria-pressed={pick === i}
            >
              <b>{LETTERS[i]}</b>
              {o.value}
            </button>
          );
        })}
      </div>

      <div className="try-feedback" aria-live="polite">
        {answered && (
          <>
            {correct ? (
              <p className="q-foot">✓ Правильно · +1 бал</p>
            ) : (
              <p className="q-miss">
                <b className="q-miss-label">Де помилка</b>
                {pick !== null && task.options[pick].why}
              </p>
            )}
            <p className="q-solution"><b>Розв’язання.</b> {task.solution}</p>
            <button type="button" className="btn" onClick={() => setStep(step + 1)}>
              {last ? "Показати результат" : "Наступне завдання"} <ArrowIcon />
            </button>
          </>
        )}
        {!answered && <p className="q-hint">Оберіть відповідь — реєстрація не потрібна.</p>}
      </div>
    </div>
  );
}
