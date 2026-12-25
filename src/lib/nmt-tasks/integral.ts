import type { Figure, SceneItem } from "@/lib/figures/types";
import type { NmtTask } from "./types";

const m = String.raw;

/** Graph of F for task 08: cubic through (0; 0), (1; 2), (4; −1), (6; 1). */
const F08 = (x: number) => (23 / 120) * x ** 3 - (41 / 24) * x ** 2 + (211 / 60) * x;

const p4 = (x: number) => 4 - x * x;
/** Option pictures for task 13: parabola-type regions on the same grid. */
const opt13 = (items: SceneItem[]): Figure => ({
  kind: "scene",
  axes: { x: [-3, 3], y: [-1, 5], grid: true },
  height: 150,
  items,
});

const tasks: NmtTask[] = [
  {
    id: "01",
    difficulty: 1,
    slot: 10,
    type: "mcq",
    text: m`Укажіть загальний вигляд первісних для функції $f(x)=4x^3$.`,
    options: [m`$12x^2+C$`, m`$4x^4+C$`, m`$x^4+C$`, m`$x^3+C$`, m`$\dfrac{x^4}{4}+C$`],
    answer: "В",
    explanation: m`Первісна степеневої функції: $x^n\to\dfrac{x^{n+1}}{n+1}+C$.
$F(x)=4\cdot\dfrac{x^4}{4}+C=x^4+C$.
Перевірка: $(x^4+C)'=4x^3=f(x)$.
Варіант $12x^2+C$ — це похідна, а не первісна.
Відповідь: В.`,
  },
  {
    id: "02",
    difficulty: 1,
    slot: 10,
    type: "mcq",
    text: m`Укажіть первісну для функції $f(x)=\dfrac{1}{2x}$ на проміжку $(0;\,+\infty)$.`,
    options: [m`$2\ln x$`, m`$\dfrac12\ln x$`, m`$-\dfrac{1}{2x^2}$`, m`$\ln 2x^2$`, m`$-\dfrac{2}{x^2}$`],
    answer: "Б",
    explanation: m`Винесемо сталий множник: $f(x)=\dfrac12\cdot\dfrac1x$.
Первісна для $\dfrac1x$ при $x>0$ — це $\ln x$.
Тому $F(x)=\dfrac12\ln x$.
Перевірка: $\left(\dfrac12\ln x\right)'=\dfrac12\cdot\dfrac1x=\dfrac{1}{2x}$.
Відповідь: Б.`,
  },
  {
    id: "03",
    difficulty: 1,
    slot: 10,
    type: "mcq",
    text: m`Яка з функцій є первісною для функції $f(x)=\cos x$?`,
    options: [m`$-\sin x$`, m`$\cos x+1$`, m`$-\cos x$`, m`$\sin x+5$`, m`$\sin x\cos x$`],
    answer: "Г",
    explanation: m`$F$ — первісна для $f$, якщо $F'(x)=f(x)$.
$(\sin x+5)'=\cos x+0=\cos x$ — підходить.
$(-\sin x)'=-\cos x$, $(\cos x+1)'=-\sin x$, $(-\cos x)'=\sin x$ — не підходять.
Відповідь: Г.`,
  },
  {
    id: "04",
    difficulty: 1,
    slot: 15,
    type: "mcq",
    text: m`Значення якого з інтегралів дорівнює $6$?`,
    options: [m`$\displaystyle\int_0^2 2\,dx$`, m`$\displaystyle\int_1^3 3\,dx$`, m`$\displaystyle\int_0^3 3\,dx$`, m`$\displaystyle\int_0^1 5\,dx$`, m`$\displaystyle\int_1^4 dx$`],
    answer: "Б",
    explanation: m`Для сталої: $\int_a^b c\,dx=c\,(b-a)$ — площа прямокутника з основою $b-a$ і висотою $c$.
- А: $2\cdot2=4$
- Б: $3\cdot(3-1)=6$
- В: $3\cdot3=9$
- Г: $5\cdot1=5$
- Д: $1\cdot3=3$
Відповідь: Б.`,
  },
  {
    id: "05",
    difficulty: 1,
    slot: 10,
    type: "mcq",
    text: m`Обчисліть площу заштрихованої фігури, обмеженої графіком функції $y=\dfrac1x$, прямими $x=1$, $x=e$ і віссю $Ox$.`,
    figure: {
      kind: "scene",
      axes: { x: [-0.6, 4], y: [-0.6, 2.4], numbers: false },
      height: 190,
      items: [
        { t: "area", f: (x) => 1 / x, from: 1, to: Math.E },
        { t: "fn", f: (x) => 1 / x, from: 0.42, label: "y = 1/x", labelAt: 3.3 },
        { t: "seg", a: [1, 0], b: [1, 1], dash: true },
        { t: "seg", a: [Math.E, 0], b: [Math.E, 1 / Math.E], dash: true },
        { t: "text", at: [1, 0], text: "1", pos: "s" },
        { t: "text", at: [Math.E, 0], text: "e", pos: "s" },
      ],
    },
    options: [m`$e-1$`, m`$1$`, m`$e$`, m`$1-\dfrac1e$`, m`$\dfrac{e^2}{2}$`],
    answer: "Б",
    explanation: m`На відрізку $[1;\,e]$ функція $y=\dfrac1x$ додатна, тому $S=\int_1^e\dfrac{dx}{x}$.
Первісна: $\ln x$ (при $x>0$).
$S=\ln e-\ln1=1-0=1$.
Відповідь: Б.`,
  },
  {
    id: "06",
    difficulty: 2,
    slot: 10,
    type: "mcq",
    text: m`За допомогою якого інтеграла можна обчислити площу заштрихованої фігури, зображеної на рисунку?`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 3], y: [-1, 5], grid: true },
      items: [
        { t: "area", f: p4, from: -2, to: 2 },
        { t: "fn", f: p4, label: "y = 4 − x²", labelAt: 1.6 },
      ],
    },
    options: [
      m`$\displaystyle\int_0^2(4-x^2)\,dx$`,
      m`$\displaystyle\int_{-2}^2(x^2-4)\,dx$`,
      m`$\displaystyle\int_{-2}^2(4-x^2)\,dx$`,
      m`$\displaystyle\int_0^4(4-x^2)\,dx$`,
      m`$\displaystyle\int_{-2}^2x^2\,dx$`,
    ],
    answer: "В",
    explanation: m`Фігура обмежена параболою $y=4-x^2$ і віссю $Ox$.
Межі інтегрування — нулі функції: $4-x^2=0$, $x=\pm2$.
На $[-2;\,2]$ парабола лежить над віссю, тому $S=\int_{-2}^2(4-x^2)\,dx$.
Інтеграл від $x^2-4$ дає від'ємне число (фігура «під віссю»), а межі $[0;\,2]$ охоплюють лише половину фігури.
Відповідь: В.`,
  },
  {
    id: "07",
    difficulty: 2,
    slot: 10,
    type: "mcq",
    text: m`Яка з формул задає площу заштрихованої фігури, обмеженої графіками функцій $y=x$ і $y=x^2$?`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 2], y: [-0.6, 2], step: 0.5, grid: true },
      height: 230,
      items: [
        { t: "area", f: (x) => x, g: (x) => x * x, from: 0, to: 1 },
        { t: "fn", f: (x) => x, from: -1, to: 2 },
        { t: "fn", f: (x) => x * x, from: -0.75, to: 1.42 },
        { t: "text", at: [1.9, 1.75], text: "y = x", pos: "s" },
        { t: "text", at: [-0.75, 0.56], text: "y = x²", pos: "n" },
      ],
    },
    options: [
      m`$\displaystyle\int_0^1(x^2-x)\,dx$`,
      m`$\displaystyle\int_0^1(x-x^2)\,dx$`,
      m`$\displaystyle\int_0^1(x+x^2)\,dx$`,
      m`$\displaystyle\int_{-1}^1(x-x^2)\,dx$`,
      m`$\displaystyle\int_0^2(x-x^2)\,dx$`,
    ],
    answer: "Б",
    explanation: m`Абсциси точок перетину: $x=x^2$, $x(x-1)=0$, $x=0$ або $x=1$.
На $[0;\,1]$ пряма лежить вище за параболу (наприклад, при $x=0{,}5$: $0{,}5>0{,}25$).
Площа між графіками: $S=\int_0^1(\text{верхня}-\text{нижня})\,dx=\int_0^1(x-x^2)\,dx$.
Відповідь: Б.`,
  },
  {
    id: "08",
    difficulty: 3,
    slot: 10,
    type: "mcq",
    text: m`На рисунку зображено графік функції $y=F(x)$ — однієї з первісних функції $y=f(x)$. Обчисліть $\displaystyle\int_1^4 f(x)\,dx$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 7], y: [-3, 4], grid: true },
      items: [
        { t: "fn", f: F08, from: 0, to: 6.4 },
        { t: "text", at: [4.7, 3], text: "y = F(x)" },
        { t: "dot", at: [1, 2] },
        { t: "dot", at: [4, -1] },
      ],
    },
    options: [m`$3$`, m`$1$`, m`$-3$`, m`$-1$`, m`$0$`],
    answer: "В",
    explanation: m`За формулою Ньютона–Лейбніца $\int_1^4 f(x)\,dx=F(4)-F(1)$ (підходить будь-яка первісна, зокрема зображена).
З графіка: $F(1)=2$, $F(4)=-1$.
$\int_1^4 f(x)\,dx=-1-2=-3$.
Зверніть увагу: віднімаємо значення в **нижній** межі від значення у **верхній**, а не навпаки.
Відповідь: В.`,
  },
  {
    id: "09",
    difficulty: 2,
    slot: 10,
    type: "mcq",
    text: m`Укажіть первісну функції $f(x)=2x-3$, графік якої проходить через точку $M(2;\,5)$.`,
    options: [m`$F(x)=x^2-3x+5$`, m`$F(x)=x^2-3x+7$`, m`$F(x)=x^2-3x-7$`, m`$F(x)=x^2-3x+3$`, m`$F(x)=2x^2-3x+3$`],
    answer: "Б",
    explanation: m`Загальний вигляд первісних: $F(x)=x^2-3x+C$.
Графік проходить через $M(2;\,5)$: $F(2)=5$.
$4-6+C=5$, звідки $C=7$.
$F(x)=x^2-3x+7$.
Відповідь: Б.`,
  },
  {
    id: "10",
    difficulty: 2,
    slot: 10,
    type: "mcq",
    text: m`Обчисліть площу заштрихованої фігури, обмеженої графіком функції $y=\sqrt x$, прямою $x=4$ і віссю $Ox$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 5.5], y: [-1, 3], grid: true },
      height: 200,
      items: [
        { t: "area", f: (x) => Math.sqrt(x), from: 0, to: 4 },
        { t: "fn", f: (x) => Math.sqrt(Math.max(x, 0)), from: 0, to: 5.5 },
        { t: "text", at: [1.4, 2.3], text: "y = √x" },
        { t: "line", a: [4, 0], b: [4, 1], label: "x = 4" },
      ],
    },
    options: [m`$8$`, m`$\dfrac83$`, m`$4$`, m`$\dfrac{16}{3}$`, m`$\dfrac{32}{3}$`],
    answer: "Г",
    explanation: m`$S=\int_0^4\sqrt x\,dx=\int_0^4 x^{\frac12}\,dx$.
Первісна: $\dfrac{x^{3/2}}{3/2}=\dfrac23x\sqrt x$.
$S=\dfrac23\cdot4\cdot2-0=\dfrac{16}{3}$.
Відповідь: Г.`,
  },
  {
    id: "11",
    difficulty: 3,
    slot: 15,
    type: "mcq",
    text: m`На рисунку зображено графік функції $y=f(x)$, визначеної на відрізку $[0;\,6]$. Обчисліть $\displaystyle\int_0^6 f(x)\,dx$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 7], y: [-2, 3], grid: true },
      items: [
        { t: "path", pts: [[0, 0], [2, 2], [4, 2], [6, -1]], bold: true },
        { t: "dot", at: [0, 0] },
        { t: "dot", at: [6, -1] },
        { t: "text", at: [4.6, 2.3], text: "y = f(x)", pos: "ne" },
      ],
    },
    options: [m`$6$`, m`$\dfrac{22}{3}$`, m`$\dfrac{23}{3}$`, m`$7$`, m`$8$`],
    answer: "Г",
    explanation: m`Інтеграл дорівнює сумі площ частин над віссю $Ox$ мінус площі частин під нею.
- $[0;\,2]$: трикутник, $\dfrac12\cdot2\cdot2=2$.
- $[2;\,4]$: прямокутник, $2\cdot2=4$.
- $[4;\,6]$: пряма від $(4;\,2)$ до $(6;\,-1)$ перетинає вісь при $x=4+\dfrac43=\dfrac{16}{3}$. Над віссю трикутник $\dfrac12\cdot\dfrac43\cdot2=\dfrac43$, під віссю $\dfrac12\cdot\dfrac23\cdot1=\dfrac13$.
$\int_0^6 f(x)\,dx=2+4+\dfrac43-\dfrac13=7$.
Відповідь: Г.`,
  },
  {
    id: "12",
    difficulty: 2,
    slot: 10,
    type: "mcq",
    text: m`Обчисліть площу заштрихованої фігури, обмеженої графіком функції $y=\sin x$ на відрізку $[0;\,\pi]$ і віссю $Ox$.`,
    figure: {
      kind: "scene",
      axes: { x: [-0.6, 4], y: [-0.6, 1.6], step: 0 },
      height: 170,
      items: [
        { t: "area", f: Math.sin, from: 0, to: Math.PI },
        { t: "fn", f: Math.sin, from: -0.6, to: 4 },
        { t: "text", at: [3.2, 1.2], text: "y = sin x" },
        { t: "text", at: [Math.PI, 0], text: "π", pos: "s" },
        { t: "text", at: [Math.PI / 2, 0], text: "π/2", pos: "s" },
        { t: "seg", a: [-0.07, 1], b: [0.07, 1] },
        { t: "text", at: [0, 1], text: "1", pos: "w" },
      ],
    },
    options: [m`$1$`, m`$2$`, m`$\pi$`, m`$0$`, m`$4$`],
    answer: "Б",
    explanation: m`На $[0;\,\pi]$ маємо $\sin x\ge0$, тому $S=\int_0^\pi\sin x\,dx$.
Первісна для $\sin x$ — це $-\cos x$.
$S=-\cos\pi-(-\cos0)=1+1=2$.
Відповідь: Б.`,
  },
  {
    id: "13",
    difficulty: 3,
    slot: 10,
    type: "mcq",
    text: m`На якому з рисунків площа заштрихованої фігури дорівнює $\displaystyle\int_0^2(4-x^2)\,dx$?`,
    options: ["", "", "", "", ""],
    optionFigures: [
      opt13([
        { t: "area", f: p4, from: -2, to: 2 },
        { t: "fn", f: p4 },
      ]),
      opt13([
        { t: "area", f: (x) => x * x, from: 0, to: 2 },
        { t: "fn", f: (x) => x * x },
      ]),
      opt13([
        { t: "area", f: (x) => 4 - 2 * x, from: 0, to: 2 },
        { t: "fn", f: (x) => 4 - 2 * x },
      ]),
      opt13([
        { t: "area", f: p4, from: 0, to: 2 },
        { t: "fn", f: p4 },
      ]),
      opt13([
        { t: "area", f: p4, from: -1, to: 1 },
        { t: "fn", f: p4 },
      ]),
    ],
    answer: "Г",
    explanation: m`Інтеграл $\int_0^2(4-x^2)\,dx$ — це площа під параболою $y=4-x^2$ на відрізку $[0;\,2]$ (там $4-x^2\ge0$). Його значення $\left(4x-\dfrac{x^3}{3}\right)\Big|_0^2=8-\dfrac83=\dfrac{16}{3}$.
Перевіримо інші рисунки:
- А: та сама парабола на $[-2;\,2]$, площа $\dfrac{32}{3}$ — удвічі більша.
- Б: під параболою $y=x^2$ на $[0;\,2]$, площа $\dfrac83$.
- В: трикутник під прямою $y=4-2x$, площа $\dfrac12\cdot2\cdot4=4$.
- Д: під $y=4-x^2$ на $[-1;\,1]$, площа $\dfrac{22}{3}$.
Відповідь: Г.`,
  },
  {
    id: "14",
    difficulty: 3,
    slot: 10,
    type: "mcq",
    text: m`Обчисліть площу заштрихованої фігури, обмеженої графіками функцій $y=\dfrac2x$ і $y=3-x$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1.5, 4], y: [-1, 4], grid: true },
      height: 260,
      items: [
        { t: "area", f: (x) => 3 - x, g: (x) => 2 / x, from: 1, to: 2 },
        { t: "fn", f: (x) => 2 / x, from: 0.5, to: 4, label: "y = 2/x", labelAt: 3.4 },
        { t: "fn", f: (x) => 3 - x, from: -1.5, to: 4 },
        { t: "text", at: [-0.75, 2.7], text: "y = 3 − x" },
      ],
    },
    options: [m`$\dfrac32-\ln2$`, m`$\dfrac32-2\ln2$`, m`$2\ln2-\dfrac32$`, m`$\dfrac32+2\ln2$`, m`$3-2\ln2$`],
    answer: "Б",
    explanation: m`Точки перетину: $\dfrac2x=3-x$, $x^2-3x+2=0$, $x=1$ або $x=2$.
На $[1;\,2]$ пряма вища за гіперболу (при $x=1{,}5$: $1{,}5>\dfrac43$).
$S=\int_1^2\left(3-x-\dfrac2x\right)dx=\left(3x-\dfrac{x^2}{2}-2\ln x\right)\Big|_1^2$.
$=\left(6-2-2\ln2\right)-\left(3-\dfrac12-0\right)=\dfrac32-2\ln2$.
Відповідь: Б.`,
  },
  {
    id: "15",
    difficulty: 2,
    type: "matching",
    text: m`Установіть відповідність між функцією (1–3) та її первісною (А–Д) на проміжку $(0;\,+\infty)$.`,
    rows: [m`$f(x)=4x^3$`, m`$f(x)=\dfrac{1}{x^2}$`, m`$f(x)=\dfrac1x$`],
    options: [m`$F(x)=12x^2$`, m`$F(x)=\ln x$`, m`$F(x)=-\dfrac{2}{x^3}$`, m`$F(x)=x^4$`, m`$F(x)=-\dfrac1x$`],
    answer: ["Г", "Д", "Б"],
    explanation: m`Перевіряємо умову $F'(x)=f(x)$.
- 1: $(x^4)'=4x^3$ — Г. ($12x^2$ — похідна, а не первісна.)
- 2: $\dfrac1{x^2}=x^{-2}\to\dfrac{x^{-1}}{-1}=-\dfrac1x$ — Д. ($-\dfrac2{x^3}$ — знову похідна.)
- 3: $(\ln x)'=\dfrac1x$ — Б.
Відповідь: 1 — Г, 2 — Д, 3 — Б.`,
  },
  {
    id: "16",
    difficulty: 2,
    type: "matching",
    text: m`Установіть відповідність між інтегралом (1–3) та його значенням (А–Д).`,
    rows: [m`$\displaystyle\int_0^2x^2\,dx$`, m`$\displaystyle\int_{-1}^1x^3\,dx$`, m`$\displaystyle\int_1^e\dfrac{dx}{x}$`],
    options: [m`$0$`, m`$4$`, m`$1$`, m`$2$`, m`$\dfrac83$`],
    answer: ["Д", "А", "В"],
    explanation: m`- 1: $\dfrac{x^3}{3}\Big|_0^2=\dfrac83$ — Д.
- 2: $\dfrac{x^4}{4}\Big|_{-1}^1=\dfrac14-\dfrac14=0$ — А.
- 3: $\ln x\Big|_1^e=1-0=1$ — В.
Відповідь: 1 — Д, 2 — А, 3 — В.`,
  },
  {
    id: "17",
    difficulty: 1,
    slot: 19,
    type: "open",
    text: m`Обчисліть інтеграл $\displaystyle\int_1^3(3x^2-2x)\,dx$.`,
    answer: "18",
    explanation: m`Первісна: $F(x)=x^3-x^2$.
$F(3)=27-9=18$, $F(1)=1-1=0$.
$\int_1^3(3x^2-2x)\,dx=18-0=18$.
Відповідь: 18.`,
  },
  {
    id: "18",
    difficulty: 1,
    slot: 19,
    type: "open",
    text: m`Обчисліть інтеграл $\displaystyle\int_0^5\dfrac{x^2+2x}{x+2}\,dx$.`,
    answer: "12.5",
    explanation: m`Скоротимо дріб: $\dfrac{x^2+2x}{x+2}=\dfrac{x(x+2)}{x+2}=x$ (на $[0;\,5]$ знаменник не дорівнює нулю).
$\int_0^5x\,dx=\dfrac{x^2}{2}\Big|_0^5=\dfrac{25}{2}=12{,}5$.
Відповідь: 12,5.`,
  },
  {
    id: "19",
    difficulty: 1,
    slot: 19,
    type: "open",
    text: m`Обчисліть площу фігури, обмеженої графіком функції $y=\dfrac{x^3}{4}$, прямими $x=1$, $x=3$ і віссю $Ox$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 4], y: [-1, 7.5], grid: true },
      height: 260,
      items: [
        { t: "area", f: (x) => x ** 3 / 4, from: 1, to: 3 },
        { t: "fn", f: (x) => x ** 3 / 4, from: -1, to: 3.2 },
        { t: "text", at: [1.2, 5], text: "y = x³/4" },
        { t: "seg", a: [1, 0], b: [1, 0.25], dash: true },
        { t: "seg", a: [3, 0], b: [3, 6.75], dash: true },
      ],
    },
    answer: "5",
    explanation: m`На $[1;\,3]$ функція додатна, тому $S=\int_1^3\dfrac{x^3}{4}\,dx$.
Первісна: $\dfrac{x^4}{16}$.
$S=\dfrac{81}{16}-\dfrac1{16}=\dfrac{80}{16}=5$.
Відповідь: 5.`,
  },
  {
    id: "20",
    difficulty: 2,
    slot: 19,
    type: "open",
    text: m`Відомо, що $\displaystyle\int_0^2 f(x)\,dx=7$. Обчисліть $\displaystyle\int_0^2 5\bigl(f(x)-1\bigr)\,dx$.`,
    answer: "25",
    explanation: m`Властивості інтеграла: сталий множник виносимо, інтеграл суми дорівнює сумі інтегралів.
$\int_0^2 5(f(x)-1)\,dx=5\int_0^2f(x)\,dx-5\int_0^21\,dx$.
$=5\cdot7-5\cdot2=35-10=25$.
Відповідь: 25.`,
  },
  {
    id: "21",
    difficulty: 2,
    slot: 19,
    type: "open",
    text: m`Обчисліть інтеграл $\displaystyle\int_{\sqrt e}^{e^3}\dfrac{dx}{x}$.`,
    answer: "2.5",
    explanation: m`Первісна для $\dfrac1x$ при $x>0$: $\ln x$.
$\ln e^3=3$, $\ln\sqrt e=\ln e^{\frac12}=\dfrac12$.
$\int_{\sqrt e}^{e^3}\dfrac{dx}{x}=3-\dfrac12=2{,}5$.
Відповідь: 2,5.`,
  },
  {
    id: "22",
    difficulty: 2,
    slot: 19,
    type: "open",
    text: m`Обчисліть інтеграл $\displaystyle\int_1^4\sqrt x\,(\sqrt x+3)\,dx$.`,
    answer: "21.5",
    explanation: m`Розкриємо дужки: $\sqrt x(\sqrt x+3)=x+3\sqrt x=x+3x^{\frac12}$.
Первісна: $\dfrac{x^2}{2}+3\cdot\dfrac{x^{3/2}}{3/2}=\dfrac{x^2}{2}+2x\sqrt x$.
$F(4)=8+16=24$, $F(1)=\dfrac12+2=2{,}5$.
$\int_1^4\sqrt x(\sqrt x+3)\,dx=24-2{,}5=21{,}5$.
Відповідь: 21,5.`,
  },
  {
    id: "23",
    difficulty: 2,
    slot: 19,
    type: "open",
    text: m`Обчисліть інтеграл $\displaystyle\int_0^2\bigl(\sqrt{x+2}-3\bigr)\bigl(\sqrt{x+2}+3\bigr)\,dx$.`,
    answer: "-12",
    explanation: m`За формулою різниці квадратів: $(\sqrt{x+2}-3)(\sqrt{x+2}+3)=(x+2)-9=x-7$ (при $x\ge-2$).
$\int_0^2(x-7)\,dx=\left(\dfrac{x^2}{2}-7x\right)\Big|_0^2=2-14=-12$.
Відповідь: −12.`,
  },
  {
    id: "24",
    difficulty: 3,
    slot: 19,
    type: "open",
    text: m`Обчисліть площу заштрихованої фігури, обмеженої графіками функцій $y=4-x^2$ і $y=x+2$.`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 3], y: [-1, 5], grid: true },
      items: [
        { t: "area", f: p4, g: (x) => x + 2, from: -2, to: 1 },
        { t: "fn", f: p4, label: "y = 4 − x²", labelAt: 1.75 },
        { t: "fn", f: (x) => x + 2 },
        { t: "text", at: [2.35, 3.1], text: "y = x + 2" },
      ],
    },
    answer: "4.5",
    explanation: m`Абсциси точок перетину: $4-x^2=x+2$, $x^2+x-2=0$, $x=-2$ або $x=1$.
На $[-2;\,1]$ парабола вища за пряму (при $x=0$: $4>2$).
$S=\int_{-2}^1\bigl(4-x^2-(x+2)\bigr)dx=\int_{-2}^1(2-x-x^2)\,dx$.
Первісна: $2x-\dfrac{x^2}{2}-\dfrac{x^3}{3}$.
$F(1)=2-\dfrac12-\dfrac13=\dfrac76$, $F(-2)=-4-2+\dfrac83=-\dfrac{10}{3}$.
$S=\dfrac76+\dfrac{10}{3}=\dfrac{27}{6}=4{,}5$.
Відповідь: 4,5.`,
  },
  {
    id: "25",
    difficulty: 3,
    slot: 19,
    type: "open",
    text: m`Обчисліть площу фігури, обмеженої графіком функції $y=6-2\sqrt x$ та осями координат.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 11], y: [-1, 7], grid: true },
      items: [
        { t: "area", f: (x) => 6 - 2 * Math.sqrt(x), from: 0, to: 9 },
        { t: "fn", f: (x) => 6 - 2 * Math.sqrt(Math.max(x, 0)), from: 0, to: 11 },
        { t: "text", at: [5, 3.6], text: "y = 6 − 2√x" },
      ],
    },
    answer: "18",
    explanation: m`Графік перетинає вісь $Ox$ там, де $6-2\sqrt x=0$, тобто $\sqrt x=3$, $x=9$.
На $[0;\,9]$ функція невід'ємна, тому $S=\int_0^9(6-2\sqrt x)\,dx$.
Первісна: $6x-2\cdot\dfrac23x\sqrt x=6x-\dfrac43x\sqrt x$.
$S=54-\dfrac43\cdot9\cdot3-0=54-36=18$.
Відповідь: 18.`,
  },
];

export default tasks;
