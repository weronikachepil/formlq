import type { NmtTask } from "./types";

const m = String.raw;

const iv5 = (a: string, b: string, c: string, d: string, e: string): [string, string, string, string, string] => [a, b, c, d, e];

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 1,
    text: m`Знайдіть корінь рівняння $2\cdot2^x=32$.`,
    options: ["16", "5", "4", "3", "2"],
    answer: "В",
    explanation: m`Ліву частину записуємо одним степенем: $2\cdot2^x=2^{x+1}$.
Праву частину — степенем з основою 2: $32=2^5$.
$2^{x+1}=2^5\Rightarrow x+1=5\Rightarrow x=4$.
Відповідь: В) 4.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Розв'яжіть рівняння $\log_4(3x-1)=\dfrac12$.`,
    options: [m`$\dfrac12$`, m`$\dfrac53$`, m`$\dfrac{17}{3}$`, "1", "3"],
    answer: "Г",
    explanation: m`За означенням логарифма: $3x-1=4^{\frac12}=\sqrt4=2$.
$3x=3\Rightarrow x=1$.
Перевірка ОДЗ: $3\cdot1-1=2>0$ — правильно.
Відповідь: Г) 1.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Якому проміжку належить корінь рівняння $3^{2x-3}=27$?`,
    options: iv5(m`$(-\infty;\,0)$`, m`$[0;\,2)$`, m`$[2;\,4)$`, m`$[4;\,6)$`, m`$[6;+\infty)$`),
    answer: "В",
    explanation: m`$27=3^3$, тож $3^{2x-3}=3^3$.
Основи однакові, прирівнюємо показники: $2x-3=3\Rightarrow x=3$.
$3\in[2;\,4)$.
Відповідь: В) $[2;\,4)$.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Якому проміжку належить корінь рівняння $\log_{0{,}2}(x+3)=-1$?`,
    options: iv5(m`$(-\infty;-3)$`, m`$[-3;-2)$`, m`$[-2;\,0)$`, m`$[0;\,2)$`, m`$[2;\,4)$`),
    answer: "Д",
    explanation: m`За означенням логарифма: $x+3=0{,}2^{-1}$.
$0{,}2=\dfrac15$, тому $0{,}2^{-1}=5$.
$x+3=5\Rightarrow x=2$; ОДЗ: $2+3=5>0$.
$2\in[2;\,4)$.
Відповідь: Д) $[2;\,4)$.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Розв'яжіть рівняння $2^x=16\cdot4^x$.`,
    options: ["4", m`$-4$`, m`$-2$`, "2", m`$-\dfrac43$`],
    answer: "Б",
    explanation: m`Зводимо все до основи 2: $16=2^4$, $4^x=2^{2x}$.
$2^x=2^4\cdot2^{2x}=2^{2x+4}$.
$x=2x+4\Rightarrow x=-4$.
Відповідь: Б) $-4$.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Розв'яжіть нерівність $3^{x+2}\le\dfrac19$.`,
    options: iv5(m`$[-4;+\infty)$`, m`$(-\infty;-4)$`, m`$(-\infty;\,0]$`, m`$(-\infty;-4]$`, m`$(-\infty;-2]$`),
    answer: "Г",
    explanation: m`$\dfrac19=3^{-2}$, тож $3^{x+2}\le3^{-2}$.
Основа $3>1$ — знак нерівності зберігається: $x+2\le-2$.
$x\le-4$; нерівність нестрога, тож $-4$ входить.
Відповідь: Г) $(-\infty;-4]$.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 7,
    text: m`Розв'яжіть нерівність $7^{3x-4}>7^x$.`,
    options: iv5(m`$(2;+\infty)$`, m`$(-\infty;\,2)$`, m`$(-2;+\infty)$`, m`$(1;+\infty)$`, m`$\left(\dfrac12;+\infty\right)$`),
    answer: "А",
    explanation: m`Основи однакові, $7>1$ — знак нерівності зберігається: $3x-4>x$.
$2x>4\Rightarrow x>2$.
Відповідь: А) $(2;+\infty)$.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 7,
    text: m`Якому проміжку належить корінь рівняння $\left(\dfrac12\right)^{3x+1}=8$?`,
    options: iv5(m`$(-\infty;-2)$`, m`$[-2;-1)$`, m`$[-1;\,0)$`, m`$[0;\,1)$`, m`$[1;+\infty)$`),
    answer: "Б",
    explanation: m`Зводимо до основи 2: $\left(\dfrac12\right)^{3x+1}=2^{-(3x+1)}$, $8=2^3$.
$-(3x+1)=3\Rightarrow -3x-1=3\Rightarrow x=-\dfrac43$.
$-\dfrac43\approx-1{,}33\in[-2;-1)$.
Якщо забути знак «мінус» у показнику, вийде $x=\dfrac23$ — типова помилка.
Відповідь: Б) $[-2;-1)$.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 7,
    text: m`Якому проміжку належить корінь рівняння $4^x\cdot25^x=1000$?`,
    options: iv5(m`$(-1;\,0]$`, m`$(0;\,1]$`, m`$(1;\,2]$`, m`$(2;\,3]$`, m`$(3;\,4]$`),
    answer: "В",
    explanation: m`Степені з однаковим показником перемножуємо: $4^x\cdot25^x=(4\cdot25)^x=100^x$.
$100^x=10^{2x}$, $1000=10^3$.
$2x=3\Rightarrow x=1{,}5$.
$1{,}5\in(1;\,2]$.
Відповідь: В) $(1;\,2]$.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    slot: 7,
    text: m`Розв'яжіть рівняння $\log_3(4x-1)-\log_3(x+5)=0$.`,
    options: [m`$-2$`, m`$-\dfrac45$`, "3", "2", "коренів немає"],
    answer: "Г",
    explanation: m`$\log_3(4x-1)=\log_3(x+5)$.
Логарифми з однаковою основою рівні, якщо рівні вирази під ними й вони додатні: $4x-1=x+5>0$.
$3x=6\Rightarrow x=2$.
Перевірка: $4\cdot2-1=7>0$, $2+5=7>0$.
Відповідь: Г) 2.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 10,
    text: m`Розв'яжіть нерівність $\log_2(3x-5)<3$. На рисунку — графік функції $y=\log_2t$ і пряма $y=3$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 10], y: [-3, 4], names: ["t", "y"] },
      items: [
        { t: "fn", f: (x) => Math.log2(x), from: 0.12, to: 10 },
        { t: "text", at: [5.6, 1.5], text: "y = log₂t" },
        { t: "line", a: [0, 3], b: [1, 3], dash: true },
        { t: "text", at: [1.6, 3], text: "y = 3", pos: "n" },
      ],
      height: 230,
    },
    options: iv5(
      m`$\left(\dfrac53;\,\dfrac{11}3\right)$`,
      m`$\left(-\infty;\,\dfrac{13}3\right)$`,
      m`$\left(\dfrac{13}3;+\infty\right)$`,
      m`$\left(\dfrac53;+\infty\right)$`,
      m`$\left(\dfrac53;\,\dfrac{13}3\right)$`,
    ),
    answer: "Д",
    explanation: m`ОДЗ: $3x-5>0\Rightarrow x>\dfrac53$.
$3=\log_28$, тож $\log_2(3x-5)<\log_28$.
Основа $2>1$, функція зростає (див. графік) — знак зберігається: $3x-5<8\Rightarrow x<\dfrac{13}3$.
З урахуванням ОДЗ: $\dfrac53<x<\dfrac{13}3$.
Відповідь: Д) $\left(\dfrac53;\,\dfrac{13}3\right)$.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 7,
    text: m`Розв'яжіть нерівність $\log_{0{,}5}(2x+1)>\log_{0{,}5}5$. На рисунку — графік функції $y=\log_{0{,}5}t$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 7], y: [-3, 3], names: ["t", "y"] },
      items: [
        { t: "fn", f: (x) => Math.log(x) / Math.log(0.5), from: 0.13, to: 7, label: "y = log₀,₅t", labelAt: 0.5 },
        { t: "line", a: [0, Math.log(5) / Math.log(0.5)], b: [1, Math.log(5) / Math.log(0.5)], dash: true },
        { t: "seg", a: [5, 0], b: [5, Math.log(5) / Math.log(0.5)], dash: true },
        { t: "text", at: [2, Math.log(5) / Math.log(0.5)], text: "y = log₀,₅5", pos: "s" },
      ],
      height: 230,
    },
    options: iv5(
      m`$\left(-\dfrac12;\,2\right)$`,
      m`$(-\infty;\,2)$`,
      m`$(2;+\infty)$`,
      m`$\left(-\dfrac12;+\infty\right)$`,
      m`$\left(-\infty;-\dfrac12\right)$`,
    ),
    answer: "А",
    explanation: m`ОДЗ: $2x+1>0\Rightarrow x>-\dfrac12$.
Основа $0{,}5<1$, функція спадає (див. графік): більшому значенню логарифма відповідає менший аргумент. Знак змінюється: $2x+1<5$.
$2x<4\Rightarrow x<2$.
З урахуванням ОДЗ: $-\dfrac12<x<2$.
Відповідь: А) $\left(-\dfrac12;\,2\right)$.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 11,
    text: m`Якому проміжку належить корінь рівняння $3^{x+2}-3^x=\dfrac89$?`,
    options: iv5(m`$[-1;\,1)$`, m`$[1;\,3)$`, m`$(-\infty;-3)$`, m`$[-3;-1)$`, m`$[3;+\infty)$`),
    answer: "Г",
    explanation: m`Виносимо спільний множник $3^x$: $3^{x+2}-3^x=3^x(3^2-1)=8\cdot3^x$.
$8\cdot3^x=\dfrac89\Rightarrow 3^x=\dfrac19=3^{-2}$.
$x=-2\in[-3;-1)$.
Відповідь: Г) $[-3;-1)$.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 1,
    slot: 11,
    text: m`Розв'яжіть рівняння $5^{x+1}+5^x=150$.`,
    options: ["1", "25", "3", m`$\dfrac12$`, "2"],
    answer: "Д",
    explanation: m`Виносимо $5^x$: $5^{x+1}+5^x=5^x(5+1)=6\cdot5^x$.
$6\cdot5^x=150\Rightarrow 5^x=25=5^2$.
$x=2$.
Відповідь: Д) 2.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    slot: 15,
    text: m`Розв'яжіть рівняння $\log_6x+\log_6(x+5)=2$.`,
    options: [m`$-9$`, "4", m`$-9;\ 4$`, "9", "6"],
    answer: "Б",
    explanation: m`ОДЗ: $x>0$ і $x+5>0$, тобто $x>0$.
Сума логарифмів: $\log_6\big(x(x+5)\big)=2\Rightarrow x(x+5)=6^2=36$.
$x^2+5x-36=0$, за Вієтом $x_1=-9$, $x_2=4$.
$x=-9$ не входить в ОДЗ. Залишається $x=4$.
Відповідь: Б) 4.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 3,
    slot: 15,
    text: m`Пара $(x_0;\,y_0)$ — розв'язок системи $\begin{cases}\log_3x=2,\\[2pt] \dfrac{y-1}{x+3}=\dfrac{x-1}{4}.\end{cases}$ Знайдіть $x_0+y_0$.`,
    options: ["34", "27", "25", "36", m`$18{,}25$`],
    answer: "А",
    explanation: m`З першого рівняння за означенням логарифма: $x=3^2=9$.
Підставляємо в друге: $\dfrac{y-1}{12}=\dfrac{8}{4}=2$.
$y-1=24\Rightarrow y=25$.
$x_0+y_0=9+25=34$.
Відповідь: А) 34.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 1,
    slot: 15,
    text: m`Пара $(x_0;\,y_0)$ — розв'язок системи $\begin{cases}2^{x+y}=32,\\ 3x-y=3.\end{cases}$ Знайдіть $x_0\cdot y_0$.`,
    options: ["5", m`$-6$`, "6", "8", "4"],
    answer: "В",
    explanation: m`$32=2^5$, тож перше рівняння дає $x+y=5$.
Додаємо до другого: $4x=8\Rightarrow x=2$.
$y=5-2=3$.
$x_0\cdot y_0=2\cdot3=6$.
Відповідь: В) 6.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 3,
    slot: 15,
    text: m`Розв'яжіть нерівність $5^{x^2+4x+4}>1$.`,
    options: iv5(
      m`$\varnothing$`,
      m`$\{-2\}$`,
      m`$(-\infty;-2)$`,
      m`$(-\infty;-2)\cup(-2;+\infty)$`,
      m`$(-\infty;+\infty)$`,
    ),
    answer: "Г",
    explanation: m`$1=5^0$, основа $5>1$ — знак зберігається: $x^2+4x+4>0$.
$x^2+4x+4=(x+2)^2$.
$(x+2)^2>0$ для всіх $x$, крім $x=-2$ (там квадрат дорівнює нулю).
Відповідь: Г) $(-\infty;-2)\cup(-2;+\infty)$.`,
  },
  {
    id: "19",
    type: "mcq",
    difficulty: 3,
    slot: 15,
    text: m`Пара $(x_0;\,y_0)$ — розв'язок системи $\begin{cases}\log_2x+\log_2y=3,\\[2pt] x+\dfrac4y=6.\end{cases}$ Знайдіть $x_0+3y_0$.`,
    options: ["14", "10", "8", "6", "12"],
    answer: "Б",
    explanation: m`ОДЗ: $x>0$, $y>0$.
Перше рівняння: $\log_2(xy)=3\Rightarrow xy=8\Rightarrow x=\dfrac8y$.
Підставляємо в друге: $\dfrac8y+\dfrac4y=6\Rightarrow\dfrac{12}y=6\Rightarrow y=2$.
$x=\dfrac82=4$; обидва додатні.
$x_0+3y_0=4+6=10$.
Відповідь: Б) 10.`,
  },
  {
    id: "20",
    type: "mcq",
    difficulty: 3,
    slot: 15,
    text: m`Пара $(x_0;\,y_0)$ — розв'язок системи $\begin{cases}5^x=\sqrt[3]{25},\\[2pt] \dfrac{y+1}{3x+1}=\dfrac{9x-2}{4}.\end{cases}$ Знайдіть $x_0+y_0$.`,
    options: [m`$\dfrac23$`, "2", "3", m`$\dfrac{11}3$`, m`$\dfrac83$`],
    answer: "Д",
    explanation: m`$\sqrt[3]{25}=25^{\frac13}=5^{\frac23}$, тож $x=\dfrac23$.
Тоді $3x+1=3$, $9x-2=4$.
Друге рівняння: $\dfrac{y+1}{3}=\dfrac44=1\Rightarrow y=2$.
$x_0+y_0=\dfrac23+2=\dfrac83$.
Відповідь: Д) $\dfrac83$.`,
  },
  {
    id: "21",
    type: "mcq",
    difficulty: 2,
    text: m`На рисунку зображено графіки функцій $y=2^x$ і $y=3-x$. Розв'яжіть нерівність $2^x\le3-x$.`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 4], y: [-1, 6], grid: true },
      items: [
        { t: "fn", f: (x) => 2 ** x, from: -3, to: 2.6, label: "y = 2ˣ", labelAt: 2.3 },
        { t: "fn", f: (x) => 3 - x, label: "y = 3 − x", labelAt: -2.2 },
      ],
      height: 240,
    },
    options: iv5(m`$(-\infty;\,1]$`, m`$[1;+\infty)$`, m`$(-\infty;\,2]$`, m`$[2;+\infty)$`, m`$(0;\,1]$`),
    answer: "А",
    explanation: m`Графіки перетинаються в точці з абсцисою $x=1$: $2^1=2$ і $3-1=2$.
Функція $y=2^x$ зростає, а $y=3-x$ спадає, тому інших точок перетину немає.
Нерівність $2^x\le3-x$ виконується там, де графік $y=2^x$ не вище прямої, — ліворуч від точки перетину, включно з нею.
$x\le1$. (Число 2 — ордината точки перетину, а не абсциса.)
Відповідь: А) $(-\infty;\,1]$.`,
  },
  {
    id: "22",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між рівнянням (1–3) та його коренем (А–Д).`,
    rows: [m`$2^{1-x}=\dfrac18$`, m`$\log_{\frac13}(2x-1)=-2$`, m`$9^x=27$`],
    options: [m`$-4$`, m`$1{,}5$`, "4", "5", "6"],
    answer: ["В", "Г", "Б"],
    explanation: m`1) $\dfrac18=2^{-3}$: $1-x=-3\Rightarrow x=4$ — В.
2) $2x-1=\left(\dfrac13\right)^{-2}=9\Rightarrow x=5$; ОДЗ: $2\cdot5-1=9>0$ — Г.
3) $9^x=3^{2x}$, $27=3^3$: $2x=3\Rightarrow x=1{,}5$ — Б.
Відповідь: 1 — В, 2 — Г, 3 — Б.`,
  },
  {
    id: "23",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між нерівністю (1–3) та множиною її розв'язків (А–Д).`,
    rows: [m`$2^x>\dfrac14$`, m`$\left(\dfrac13\right)^x\ge9$`, m`$\log_2(x+3)<0$`],
    options: [m`$(-\infty;-2]$`, m`$(-2;+\infty)$`, m`$(-3;-2)$`, m`$(-\infty;-2)$`, m`$[-2;+\infty)$`],
    answer: ["Б", "А", "В"],
    explanation: m`1) $\dfrac14=2^{-2}$, основа $2>1$: $x>-2$ — Б.
2) $9=\left(\dfrac13\right)^{-2}$, основа $\dfrac13<1$ — знак змінюється: $x\le-2$ — А.
3) $0=\log_21$, основа $2>1$: $x+3<1$, а з ОДЗ $x+3>0$. Отже, $-3<x<-2$ — В.
Відповідь: 1 — Б, 2 — А, 3 — В.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    text: m`Розв'яжіть рівняння $\lg(x^2-15)=\lg(2x)$. Якщо рівняння має кілька коренів, у відповіді запишіть їхній добуток.`,
    answer: "5",
    explanation: m`Рівність логарифмів: $x^2-15=2x$ за умови $2x>0$ (тоді й $x^2-15=2x>0$).
$x^2-2x-15=0$, за Вієтом $x_1=-3$, $x_2=5$.
$x=-3$: $2x=-6<0$ — сторонній корінь.
$x=5$: $2x=10>0$, $x^2-15=10>0$ — корінь.
Корінь один, тож записуємо його (добуток $-15$ — пастка, якщо забути ОДЗ).
Відповідь: 5.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Скільки цілих розв'язків має нерівність $\log_{0{,}5}(x-1)\ge-3$?`,
    answer: "8",
    explanation: m`ОДЗ: $x-1>0\Rightarrow x>1$.
$-3=\log_{0{,}5}0{,}5^{-3}=\log_{0{,}5}8$.
Основа $0{,}5<1$ — знак змінюється: $x-1\le8\Rightarrow x\le9$.
Разом з ОДЗ: $1<x\le9$.
Цілі розв'язки: $2,3,\dots,9$ — їх $8$.
Відповідь: 8.`,
  },
];

export default tasks;
