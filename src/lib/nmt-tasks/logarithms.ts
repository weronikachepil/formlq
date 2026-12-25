import type { NmtTask } from "./types";

const m = String.raw;

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 4,
    text: m`Обчисліть $\log_{0{,}5}16$.`,
    options: [m`$-4$`, m`$4$`, m`$8$`, m`$-8$`, m`$\dfrac14$`],
    answer: "А",
    explanation: m`$0{,}5=2^{-1}$, $16=2^4$.
Шукаємо показник $c$: $(0{,}5)^c=16$, тобто $2^{-c}=2^4$, звідки $c=-4$.
Перевірка: $(0{,}5)^{-4}=2^4=16$.
Відповідь: А.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 6,
    text: m`Обчисліть $\log_52+\log_512{,}5$.`,
    options: [m`$\log_514{,}5$`, m`$5$`, m`$25$`, m`$2$`, m`$1$`],
    answer: "Г",
    explanation: m`Сума логарифмів з однаковою основою — логарифм добутку: $\log_52+\log_512{,}5=\log_5(2\cdot12{,}5)=\log_525$.
$\log_525=2$, бо $5^2=25$.
Варіант А — пастка: числа під логарифмами не додають.
Відповідь: Г.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Обчисліть $\log_5125-\log_{\frac12}4$.`,
    options: [m`$1$`, m`$5$`, m`$-5$`, m`$6$`, m`$-1$`],
    answer: "Б",
    explanation: m`$\log_5125=3$, бо $5^3=125$.
$\dfrac12=2^{-1}$, $4=2^2$, тому $\log_{\frac12}4=-2$. Перевірка: $\left(\dfrac12\right)^{-2}=4$.
$3-(-2)=5$.
Варіант А — пастка: забули, що $\log_{\frac12}4$ від'ємний.
Відповідь: Б.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    text: m`Обчисліть $\lg0{,}001$.`,
    options: [m`$3$`, m`$-2$`, m`$-3$`, m`$-4$`, m`$0{,}001$`],
    answer: "В",
    explanation: m`$\lg$ — логарифм за основою 10.
$0{,}001=\dfrac1{1000}=10^{-3}$.
Отже, $\lg0{,}001=-3$.
Відповідь: В.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    text: m`Обчисліть $7^{\log_75}$.`,
    options: [m`$7$`, m`$35$`, m`$\log_75$`, m`$5$`, m`$1$`],
    answer: "Г",
    explanation: m`За основною логарифмічною тотожністю $a^{\log_ab}=b$.
$7^{\log_75}=5$.
Відповідь: Г.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    text: m`Обчисліть $\log_93$.`,
    options: [m`$3$`, m`$\dfrac13$`, m`$2$`, m`$-\dfrac12$`, m`$\dfrac12$`],
    answer: "Д",
    explanation: m`Шукаємо показник $c$: $9^c=3$.
$9^{\frac12}=\sqrt9=3$, тому $c=\dfrac12$.
Або: $\log_{3^2}3=\dfrac12\log_33=\dfrac12$.
Відповідь: Д.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    text: m`Обчисліть $\log_41+\log_44$.`,
    options: [m`$0$`, m`$1$`, m`$2$`, m`$4$`, m`$5$`],
    answer: "Б",
    explanation: m`$\log_41=0$, бо $4^0=1$.
$\log_44=1$, бо $4^1=4$.
$0+1=1$.
Відповідь: Б.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    text: m`Обчисліть $\log_240-\log_25$.`,
    options: [m`$\log_235$`, m`$8$`, m`$3$`, m`$5$`, m`$35$`],
    answer: "В",
    explanation: m`Різниця логарифмів з однаковою основою — логарифм частки: $\log_240-\log_25=\log_2\dfrac{40}5=\log_28$.
$\log_28=3$, бо $2^3=8$.
Варіант Б — пастка: це число під логарифмом, а не сам логарифм.
Відповідь: В.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    text: m`Обчисліть $\log_{\sqrt2}8$.`,
    options: [m`$3$`, m`$\dfrac32$`, m`$4$`, m`$6$`, m`$12$`],
    answer: "Г",
    explanation: m`$\sqrt2=2^{\frac12}$, $8=2^3$.
$\log_{2^{\frac12}}2^3=\dfrac{3}{\frac12}=6$ (за формулою $\log_{a^k}b=\dfrac1k\log_ab$).
Перевірка: $\left(\sqrt2\right)^6=2^3=8$.
Відповідь: Г.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    text: m`Обчисліть $25^{\log_53}$.`,
    options: [m`$9$`, m`$6$`, m`$15$`, m`$3$`, m`$75$`],
    answer: "А",
    explanation: m`$25=5^2$, тому $25^{\log_53}=\left(5^{\log_53}\right)^2$.
За основною логарифмічною тотожністю $5^{\log_53}=3$.
$3^2=9$.
Варіант Б — пастка: показник 2 підносить до квадрата, а не множить на 2.
Відповідь: А.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 3,
    text: m`Обчисліть $2^{3-\log_25}$.`,
    options: [m`$-2$`, m`$1{,}6$`, m`$3$`, m`$40$`, m`$0{,}6$`],
    answer: "Б",
    explanation: m`Ділення степенів з однаковою основою: $2^{3-\log_25}=\dfrac{2^3}{2^{\log_25}}$.
$2^{\log_25}=5$ (основна логарифмічна тотожність).
$\dfrac85=1{,}6$.
Відповідь: Б.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 3,
    text: m`Обчисліть $\log_23\cdot\log_38$.`,
    options: [m`$\log_624$`, m`$1$`, m`$8$`, m`$3$`, m`$\log_211$`],
    answer: "Г",
    explanation: m`Переходимо до основи 2: $\log_38=\dfrac{\log_28}{\log_23}$.
$\log_23\cdot\dfrac{\log_28}{\log_23}=\log_28=3$.
Відповідь: Г.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    text: m`Який із виразів має зміст?`,
    options: [m`$\log_2(-4)$`, m`$\log_15$`, m`$\log_{-2}4$`, m`$\log_30$`, m`$\log_{0{,}5}2$`],
    answer: "Д",
    explanation: m`$\log_ab$ існує лише при $a>0$, $a\ne1$, $b>0$.
- $\log_2(-4)$: $b<0$ — не існує;
- $\log_15$: основа 1 — не існує (будь-який степінь одиниці дорівнює 1);
- $\log_{-2}4$: від'ємна основа — не існує;
- $\log_30$: $b=0$ — не існує;
- $\log_{0{,}5}2=-1$ — існує.
Відповідь: Д.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    text: m`Яке з чисел від'ємне?`,
    options: [m`$\log_{0{,}5}0{,}2$`, m`$\lg5$`, m`$\log_30{,}5$`, m`$\log_23$`, m`$\log_{\frac13}\dfrac19$`],
    answer: "В",
    explanation: m`Якщо основа більша за 1, логарифм від'ємний для чисел від 0 до 1. Якщо основа від 0 до 1 — навпаки, логарифм від'ємний для чисел, більших за 1.
- $\log_{0{,}5}0{,}2$: основа і число менші за 1 — додатний ($\approx2{,}32$);
- $\lg5>0$, $\log_23>0$: основа і число більші за 1;
- $\log_{\frac13}\dfrac19=2>0$;
- $\log_30{,}5$: основа $3>1$, а число $0{,}5<1$ — від'ємний.
Відповідь: В.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    text: m`На рисунку зображено графік функції $y=\log_2x$. Між якими двома послідовними цілими числами міститься значення $\log_212$?`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 13], y: [-2, 5], grid: true },
      items: [
        { t: "fn", f: (x) => Math.log2(x), from: 0.25, to: 13 },
        { t: "text", at: [6, 3.6], text: "y = log₂x", pos: "n" },
        { t: "seg", a: [12, 0], b: [12, Math.log2(12)], dash: true, accent: true },
        { t: "dot", at: [12, Math.log2(12)], accent: true },
        { t: "dot", at: [4, 2] },
        { t: "dot", at: [8, 3] },
      ],
      height: 240,
    },
    options: [m`$2$ і $3$`, m`$3$ і $4$`, m`$4$ і $5$`, m`$11$ і $13$`, m`$6$ і $7$`],
    answer: "Б",
    explanation: m`Функція $y=\log_2x$ зростає, тому більшому аргументу відповідає більше значення.
$2^3=8<12<16=2^4$.
Отже, $\log_28<\log_212<\log_216$, тобто $3<\log_212<4$ (на графіку точка з абсцисою 12 лежить між рівнями $y=3$ і $y=4$).
Відповідь: Б.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 3,
    text: m`Відомо, що $\log_ab=3$. Знайдіть $\log_{a^2}\left(ab^2\right)$.`,
    options: [m`$7$`, m`$3{,}5$`, m`$6$`, m`$9$`, m`$2{,}5$`],
    answer: "Б",
    explanation: m`$\log_{a^2}\left(ab^2\right)=\dfrac12\log_a\left(ab^2\right)$.
$\log_a\left(ab^2\right)=\log_aa+\log_ab^2=1+2\log_ab=1+6=7$.
$\dfrac12\cdot7=3{,}5$.
Відповідь: Б.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 2,
    text: m`Відомо, що $\lg2=a$. Виразіть через $a$ значення $\lg5$.`,
    options: [m`$\dfrac{5a}2$`, m`$a+3$`, m`$1-a$`, m`$\dfrac1a$`, m`$10-a$`],
    answer: "В",
    explanation: m`$5=\dfrac{10}2$, тому $\lg5=\lg10-\lg2$.
$\lg10=1$, отже $\lg5=1-a$.
Відповідь: В.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 2,
    text: m`На рисунку зображено графік функції $y=\log_ax$, що проходить через точку $(4;-2)$. Знайдіть $a$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 7], y: [-3, 3], grid: true },
      items: [
        { t: "fn", f: (x) => -Math.log2(x), from: 0.13, to: 7 },
        { t: "seg", a: [4, 0], b: [4, -2], dash: true },
        { t: "seg", a: [0, -2], b: [4, -2], dash: true },
        { t: "dot", at: [4, -2], label: "(4; −2)", labelPos: "sw", accent: true },
      ],
      height: 220,
    },
    options: [m`$2$`, m`$-2$`, m`$4$`, m`$\dfrac12$`, m`$\dfrac14$`],
    answer: "Г",
    explanation: m`Точка $(4;-2)$ лежить на графіку, тому $\log_a4=-2$.
За означенням логарифма $a^{-2}=4$, тобто $\dfrac1{a^2}=4$, $a^2=\dfrac14$.
Основа логарифма додатна, тому $a=\dfrac12$.
Це узгоджується з рисунком: функція спадна, отже $0<a<1$.
Відповідь: Г.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 1,
    slot: 16,
    text: m`Установіть відповідність між виразом (1–3) та його значенням (А–Д).`,
    rows: [m`$\log_2\dfrac18$`, m`$\log_{27}3$`, m`$5^{-\log_54}$`],
    options: [m`$-3$`, m`$\dfrac13$`, m`$\dfrac14$`, m`$3$`, m`$-4$`],
    answer: ["А", "Б", "В"],
    explanation: m`1) $\dfrac18=2^{-3}$, тому $\log_2\dfrac18=-3$ — А.
2) $27^{\frac13}=\sqrt[3]{27}=3$, тому $\log_{27}3=\dfrac13$ — Б.
3) $5^{-\log_54}=5^{\log_5\frac14}=\dfrac14$ — В (не $-4$: мінус у показнику дає обернене число).
Відповідь: 1 — А, 2 — Б, 3 — В.`,
  },
  {
    id: "20",
    type: "matching",
    difficulty: 2,
    slot: 16,
    text: m`Нехай $a=\dfrac19$. Установіть відповідність між виразом (1–3) та його значенням (А–Д).`,
    rows: [m`$\log_{\frac13}a$`, m`$\log_3a+\log_3243$`, m`$\sqrt a$`],
    options: [m`$-2$`, m`$2$`, m`$3$`, m`$\dfrac13$`, m`$\dfrac19$`],
    answer: ["Б", "В", "Г"],
    explanation: m`1) $\left(\dfrac13\right)^2=\dfrac19$, тому $\log_{\frac13}\dfrac19=2$ — Б (не $-2$: $\left(\dfrac13\right)^{-2}=9$, а не $\dfrac19$).
2) Логарифм добутку: $\log_3\left(\dfrac19\cdot243\right)=\log_327=3$ — В.
3) $\sqrt{\dfrac19}=\dfrac13$ — Г.
Відповідь: 1 — Б, 2 — В, 3 — Г.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 2,
    slot: 16,
    text: m`Установіть відповідність між виразом (1–3) та проміжком (А–Д), якому належить його значення.`,
    rows: [m`$\log_320$`, m`$\log_{0{,}5}5$`, m`$\lg0{,}1$`],
    options: [m`$(-\infty;-2)$`, m`$[-2;-1)$`, m`$[-1;0)$`, m`$[0;2)$`, m`$[2;3)$`],
    answer: ["Д", "А", "В"],
    explanation: m`1) $3^2=9<20<27=3^3$, тому $2<\log_320<3$ — Д.
2) $\log_{0{,}5}5=\log_{2^{-1}}5=-\log_25$. Оскільки $4<5<8$, маємо $2<\log_25<3$, отже $-3<\log_{0{,}5}5<-2$ — А.
3) $0{,}1=10^{-1}$, тому $\lg0{,}1=-1\in[-1;0)$ — В.
Відповідь: 1 — Д, 2 — А, 3 — В.`,
  },
  {
    id: "22",
    type: "matching",
    difficulty: 3,
    slot: 16,
    text: m`Нехай $a>0$, $a\ne1$. Установіть відповідність між виразом (1–3) та тотожно рівним йому виразом (А–Д).`,
    rows: [m`$a^{\log_a2+1}$`, m`$\log_{a^2}a^4$`, m`$\log_a\dfrac1a$`],
    options: [m`$2a$`, m`$a^2$`, m`$2$`, m`$-1$`, m`$a+2$`],
    answer: ["А", "В", "Г"],
    explanation: m`1) $a^{\log_a2+1}=a^{\log_a2}\cdot a^1=2a$ — А (не $a+2$: сума в показнику дає добуток степенів).
2) $\log_{a^2}a^4=\dfrac12\cdot4\log_aa=2$ — В.
3) $\dfrac1a=a^{-1}$, тому $\log_aa^{-1}=-1$ — Г.
Відповідь: 1 — А, 2 — В, 3 — Г.`,
  },
  {
    id: "23",
    type: "open",
    difficulty: 2,
    text: m`Обчисліть $\log_248-\log_23+\lg0{,}01$.`,
    answer: "2",
    explanation: m`$\log_248-\log_23=\log_2\dfrac{48}3=\log_216=4$.
$\lg0{,}01=\lg10^{-2}=-2$.
$4+(-2)=2$.
Відповідь: 2.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    text: m`Обчисліть $\dfrac{\log_764}{\log_74}+4^{\log_23}$.`,
    answer: "12",
    explanation: m`За формулою переходу до іншої основи $\dfrac{\log_764}{\log_74}=\log_464=3$, бо $4^3=64$.
$4^{\log_23}=\left(2^{\log_23}\right)^2=3^2=9$.
$3+9=12$.
Відповідь: 12.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Обчисліть $\log_{0{,}5}\sqrt2+2^{\log_49}$.`,
    answer: "2.5",
    explanation: m`$0{,}5=2^{-1}$, $\sqrt2=2^{\frac12}$, тому $\log_{0{,}5}\sqrt2=\dfrac{\frac12}{-1}=-\dfrac12$.
$\log_49=\log_{2^2}3^2=\dfrac12\cdot2\log_23=\log_23$, тому $2^{\log_49}=2^{\log_23}=3$.
$-0{,}5+3=2{,}5$.
Відповідь: 2.5.`,
  },
];

export default tasks;
