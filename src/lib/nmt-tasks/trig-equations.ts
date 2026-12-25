import type { Figure, SceneItem } from "@/lib/figures/types";
import type { NmtTask } from "./types";

const m = String.raw;
const PI = Math.PI;

/** Unit circle on axes without numeric ticks, plus extra items. */
const unitCircle = (items: SceneItem[]): Figure => ({
  kind: "scene",
  axes: { x: [-1.6, 1.45], y: [-1.35, 1.35], step: 0 },
  items: [{ t: "circle", c: [0, 0], r: 1 }, { t: "text", at: [1, 0], text: "1", pos: "se" }, ...items],
  height: 250,
});

/** Tick marks with labels at multiples of π/2 on the x-axis. */
const piTicks = (ks: number[]): SceneItem[] =>
  ks.flatMap((k): SceneItem[] => {
    const names: Record<number, string> = { [-2]: "−π", [-1]: "−π/2", 1: "π/2", 2: "π", 3: "3π/2", 4: "2π" };
    const x = (k * PI) / 2;
    return [
      { t: "seg", a: [x, -0.07], b: [x, 0.07] },
      { t: "text", at: [x, 0], text: names[k], pos: k === 1 ? "sw" : k === -2 || k === 2 ? "s" : "se" },
    ];
  });

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    text: m`Укажіть усі розв'язки рівняння $\cos x=1$.`,
    options: [m`$\pi n,\ n\in\mathbb Z$`, m`$2\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi2+\pi n,\ n\in\mathbb Z$`, m`$\pi+2\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi2+2\pi n,\ n\in\mathbb Z$`],
    answer: "Б",
    explanation: m`Косинус — абсциса точки одиничного кола. Абсцису $1$ має лише точка $(1;\,0)$, що відповідає куту $0$.
Повертаючись до неї, щоразу проходимо повний оберт $2\pi$.
$x=2\pi n,\ n\in\mathbb Z$. Варіант $\pi n$ хибний: при $x=\pi$ маємо $\cos\pi=-1$.
Відповідь: Б) $2\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    text: m`Укажіть усі розв'язки рівняння $\sin x=-1$.`,
    options: [m`$-\dfrac\pi2+\pi n,\ n\in\mathbb Z$`, m`$\pi+2\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi2+2\pi n,\ n\in\mathbb Z$`, m`$-\dfrac\pi2+2\pi n,\ n\in\mathbb Z$`, m`$\pi n,\ n\in\mathbb Z$`],
    answer: "Г",
    explanation: m`Синус — ордината точки одиничного кола. Ординату $-1$ має лише нижня точка $(0;-1)$, кут $-\dfrac\pi2$.
Повторюється вона через повний оберт: $x=-\dfrac\pi2+2\pi n$.
Період $\pi$ тут хибний: при $x=\dfrac\pi2$ маємо $\sin\dfrac\pi2=1$.
Відповідь: Г) $-\dfrac\pi2+2\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    text: m`Розв'яжіть рівняння $\cos x=\dfrac{\sqrt2}{2}$.`,
    options: [m`$(-1)^n\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi4+2\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi3+2\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi4+2\pi n,\ n\in\mathbb Z$`],
    answer: "В",
    explanation: m`$\arccos\dfrac{\sqrt2}2=\dfrac\pi4$.
За формулою $\cos x=a\iff x=\pm\arccos a+2\pi n$: $x=\pm\dfrac\pi4+2\pi n$.
Варіант Д втрачає корені $-\dfrac\pi4+2\pi n$; варіант А — формула для синуса.
Відповідь: В) $\pm\dfrac\pi4+2\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    text: m`Розв'яжіть рівняння $\mathrm{tg}\,x=1$.`,
    options: [m`$\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi4+2\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$-\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi2+\pi n,\ n\in\mathbb Z$`],
    answer: "А",
    explanation: m`$\mathrm{arctg}\,1=\dfrac\pi4$.
Період тангенса — $\pi$: $x=\mathrm{arctg}\,a+\pi n=\dfrac\pi4+\pi n$.
Варіант Б втрачає корені $\dfrac{5\pi}4+2\pi n$, у яких тангенс теж дорівнює $1$.
Відповідь: А) $\dfrac\pi4+\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    text: m`Яке з рівнянь **не має** коренів?`,
    options: [m`$\sin x=0{,}9$`, m`$\cos x=-1$`, m`$\mathrm{tg}\,x=5$`, m`$\cos x=\dfrac1\pi$`, m`$\sin x=\dfrac\pi3$`],
    answer: "Д",
    explanation: m`$\sin x$ і $\cos x$ набувають лише значень з $[-1;\,1]$; тангенс — будь-яких.
А: $0{,}9\in[-1;\,1]$ — корені є. Б: $-1$ — корені є. В: тангенс набуває значення $5$.
Г: $\dfrac1\pi\approx0{,}32\in[-1;\,1]$ — корені є.
Д: $\dfrac\pi3\approx1{,}05>1$ — коренів немає.
Відповідь: Д) $\sin x=\dfrac\pi3$.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    text: m`Яке з чисел є коренем рівняння $2\cos x=1$?`,
    options: ["30°", "45°", "60°", "120°", "150°"],
    answer: "В",
    explanation: m`$\cos x=\dfrac12$.
За таблицею значень $\cos60^\circ=\dfrac12$.
Для інших: $\cos30^\circ=\dfrac{\sqrt3}2$, $\cos45^\circ=\dfrac{\sqrt2}2$, $\cos120^\circ=-\dfrac12$, $\cos150^\circ=-\dfrac{\sqrt3}2$.
Відповідь: В) 60°.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 11,
    text: m`Скільки всього коренів рівняння $\sin x=0$ належать відрізку $[0;\,2\pi]$?`,
    options: ["жодного", "один", "два", "три", "чотири"],
    answer: "Г",
    explanation: m`$\sin x=0\iff x=\pi n,\ n\in\mathbb Z$.
На $[0;\,2\pi]$: $n=0$ — $x=0$, $n=1$ — $x=\pi$, $n=2$ — $x=2\pi$.
Обидва кінці відрізка входять, тому коренів три (хоча на колі $0$ і $2\pi$ — одна точка).
Відповідь: Г) три.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 11,
    text: m`На рисунку зображено графік функції $y=\cos x$ і пряму $y=\dfrac12$. Скільки коренів рівняння $\cos x=\dfrac12$ належать відрізку $[-\pi;\,2\pi]$?`,
    figure: {
      kind: "scene",
      axes: { x: [-PI - 0.5, 2 * PI + 0.6], y: [-1.45, 1.45], step: 0 },
      items: [
        { t: "fn", f: Math.cos, label: "y = cos x", labelAt: 2 * PI + 0.25 },
        { t: "line", a: [0, 0.5], b: [1, 0.5], dash: true },
        { t: "text", at: [-PI - 0.15, 0.5], text: "y = 1/2", pos: "n" },
        { t: "seg", a: [-PI, 0], b: [-PI, -1], dash: true },
        { t: "seg", a: [2 * PI, 0], b: [2 * PI, 1], dash: true },
        { t: "text", at: [0, 1], text: "1", pos: "nw" },
        ...piTicks([-2, -1, 1, 2, 3, 4]),
      ],
      height: 200,
    },
    options: ["один", "два", "три", "чотири", "п'ять"],
    answer: "В",
    explanation: m`$\cos x=\dfrac12\iff x=\pm\dfrac\pi3+2\pi n$.
Перебираємо корені на $[-\pi;\,2\pi]$: $-\dfrac\pi3$, $\dfrac\pi3$, $-\dfrac\pi3+2\pi=\dfrac{5\pi}3$.
Наступні $\dfrac\pi3+2\pi=\dfrac{7\pi}3>2\pi$ і $\dfrac\pi3-2\pi=-\dfrac{5\pi}3<-\pi$ — поза відрізком.
На графіку це три точки перетину косинусоїди з прямою між пунктирними межами.
Відповідь: В) три.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    text: m`Розв'яжіть рівняння $\cos2x=0$.`,
    options: [m`$\dfrac\pi4+\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi2+\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi4+\dfrac{\pi n}2,\ n\in\mathbb Z$`, m`$\dfrac\pi4+2\pi n,\ n\in\mathbb Z$`, m`$\pi n,\ n\in\mathbb Z$`],
    answer: "В",
    explanation: m`Розв'язуємо відносно $2x$: $\cos2x=0\iff 2x=\dfrac\pi2+\pi n$.
Ділимо на $2$ все, разом із періодом: $x=\dfrac\pi4+\dfrac{\pi n}2$.
Варіант А — забули поділити період: він втрачає, наприклад, $x=\dfrac{3\pi}4$, де $\cos\dfrac{3\pi}2=0$.
Відповідь: В) $\dfrac\pi4+\dfrac{\pi n}2,\ n\in\mathbb Z$.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    text: m`Розв'яжіть рівняння $\sin\left(x-\dfrac\pi3\right)=0$.`,
    options: [m`$\dfrac\pi3+\pi n,\ n\in\mathbb Z$`, m`$-\dfrac\pi3+2\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi3+2\pi n,\ n\in\mathbb Z$`, m`$\pi n,\ n\in\mathbb Z$`, m`$\dfrac\pi3+\dfrac{\pi n}2,\ n\in\mathbb Z$`],
    answer: "А",
    explanation: m`$\sin t=0\iff t=\pi n$, де $t=x-\dfrac\pi3$.
$x-\dfrac\pi3=\pi n\Rightarrow x=\dfrac\pi3+\pi n$.
Відповідь: А) $\dfrac\pi3+\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    text: m`Рівняння $2\cos^2x+3\sin x-3=0$ заміною $t=\sin x$ зводиться до рівняння`,
    options: [m`$2t^2+3t-1=0$`, m`$2t^2-3t+1=0$`, m`$2t^2+3t-5=0$`, m`$2t^2-3t-1=0$`, m`$2t^2+3t+1=0$`],
    answer: "Б",
    explanation: m`З основної тотожності $\cos^2x=1-\sin^2x=1-t^2$.
$2(1-t^2)+3t-3=0\Rightarrow -2t^2+3t-1=0$.
Множимо на $-1$: $2t^2-3t+1=0$.
Якщо помилково взяти $\cos^2x=1+\sin^2x$, вийде $2t^2+3t-1=0$ (варіант А) — типова помилка зі знаком.
Відповідь: Б) $2t^2-3t+1=0$.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 11,
    text: m`Скільки коренів рівняння $\cos x=-\dfrac{\sqrt2}{2}$ належать відрізку $\left[-\dfrac\pi2;\,\pi\right]$? На рисунку дугу, що відповідає відрізку, виділено.`,
    figure: unitCircle([
      { t: "arc", c: [0, 0], r: 1, from: -90, to: 180, accent: true, bold: true },
      { t: "line", a: [-Math.SQRT1_2, 0], b: [-Math.SQRT1_2, 1], dash: true },
      { t: "text", at: [-Math.SQRT1_2, 0], text: "−√2/2", pos: "se" },
      { t: "dot", at: [0, -1], label: "−π/2", labelPos: "se" },
      { t: "dot", at: [-1, 0], label: "π", labelPos: "nw" },
    ]),
    options: ["жодного", "один", "два", "три", "чотири"],
    answer: "Б",
    explanation: m`$\cos x=-\dfrac{\sqrt2}2\iff x=\pm\dfrac{3\pi}4+2\pi n$.
Відрізок $\left[-\dfrac\pi2;\,\pi\right]$ — дуга від нижньої точки кола проти годинникової стрілки до точки $\pi$.
Пряма $x=-\dfrac{\sqrt2}2$ перетинає коло у двох точках: $\dfrac{3\pi}4$ (на виділеній дузі) і $-\dfrac{3\pi}4$ (у третій чверті, поза дугою: $-\dfrac{3\pi}4<-\dfrac\pi2$, а $\dfrac{5\pi}4>\pi$).
Корінь один: $x=\dfrac{3\pi}4$.
Відповідь: Б) один.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    text: m`Визначте найменший додатний корінь рівняння $\sin2x=\dfrac12$.`,
    options: [m`$\dfrac\pi{12}$`, m`$\dfrac\pi6$`, m`$\dfrac{5\pi}{12}$`, m`$\dfrac\pi3$`, m`$\dfrac\pi{24}$`],
    answer: "А",
    explanation: m`$2x=(-1)^n\dfrac\pi6+\pi n\Rightarrow x=(-1)^n\dfrac\pi{12}+\dfrac{\pi n}2$.
$n=0$: $x=\dfrac\pi{12}$; $n=1$: $x=-\dfrac\pi{12}+\dfrac\pi2=\dfrac{5\pi}{12}$; $n=-1$: $x=-\dfrac{7\pi}{12}<0$.
Найменший додатний — $\dfrac\pi{12}$. Варіант Б — забули поділити на $2$.
Відповідь: А) $\dfrac\pi{12}$.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    text: m`Укажіть усі корені рівняння $\sin x=\dfrac{\sqrt3}{2}$, що належать відрізку $[0;\,\pi]$.`,
    figure: unitCircle([
      { t: "arc", c: [0, 0], r: 1, from: 0, to: 180, accent: true, bold: true },
      { t: "line", a: [0, Math.sqrt(3) / 2], b: [1, Math.sqrt(3) / 2], dash: true },
      { t: "text", at: [-1.36, Math.sqrt(3) / 2], text: "y = √3/2", pos: "s" },
    ]),
    options: [m`$\dfrac\pi3$`, m`$\dfrac\pi3;\ \dfrac{2\pi}3$`, m`$\dfrac\pi6;\ \dfrac{5\pi}6$`, m`$\dfrac\pi3;\ \dfrac{5\pi}3$`, m`$\dfrac{2\pi}3$`],
    answer: "Б",
    explanation: m`$\sin x=\dfrac{\sqrt3}2\iff x=(-1)^n\dfrac\pi3+\pi n$.
На одиничному колі пряма $y=\dfrac{\sqrt3}2$ перетинає верхнє півколо (дугу $[0;\,\pi]$) у двох точках.
Це $x=\dfrac\pi3$ ($n=0$) і $x=\pi-\dfrac\pi3=\dfrac{2\pi}3$ ($n=1$).
$\dfrac\pi6$ і $\dfrac{5\pi}6$ — корені рівняння $\sin x=\dfrac12$; $\dfrac{5\pi}3>\pi$.
Відповідь: Б) $\dfrac\pi3;\ \dfrac{2\pi}3$.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 3,
    text: m`Розв'яжіть рівняння $\sin^2x=\sin x$.`,
    options: [
      m`$\pi n,\ n\in\mathbb Z$`,
      m`$\dfrac\pi2+2\pi n,\ n\in\mathbb Z$`,
      m`$\pi n;\ \dfrac\pi2+2\pi n,\ n\in\mathbb Z$`,
      m`$\dfrac\pi2+\pi n,\ n\in\mathbb Z$`,
      m`$\pi n;\ -\dfrac\pi2+2\pi n,\ n\in\mathbb Z$`,
    ],
    answer: "В",
    explanation: m`Переносимо все в один бік і виносимо спільний множник: $\sin x(\sin x-1)=0$.
Ділити на $\sin x$ не можна — втратимо корені $\sin x=0$ (варіант Б).
$\sin x=0\Rightarrow x=\pi n$; $\sin x=1\Rightarrow x=\dfrac\pi2+2\pi n$.
Відповідь: В) $\pi n;\ \dfrac\pi2+2\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 3,
    text: m`Розв'яжіть рівняння $\cos^2x-\sin^2x=\dfrac12$.`,
    options: [m`$\pm\dfrac\pi3+2\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi6+2\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi3+\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi6+\pi n,\ n\in\mathbb Z$`, m`$\pm\dfrac\pi6+\dfrac{\pi n}2,\ n\in\mathbb Z$`],
    answer: "Г",
    explanation: m`За формулою косинуса подвійного кута: $\cos^2x-\sin^2x=\cos2x$.
$\cos2x=\dfrac12\Rightarrow 2x=\pm\dfrac\pi3+2\pi n$.
Ділимо на $2$: $x=\pm\dfrac\pi6+\pi n$.
Відповідь: Г) $\pm\dfrac\pi6+\pi n,\ n\in\mathbb Z$.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 3,
    slot: 11,
    text: m`Скільки всього коренів рівняння $\cos x=-\dfrac12$ належать відрізку $\left[-\dfrac{3\pi}2;\,2\pi\right]$?`,
    options: ["один", "два", "три", "чотири", "п'ять"],
    answer: "Г",
    explanation: m`$\cos x=-\dfrac12\iff x=\pm\dfrac{2\pi}3+2\pi n$.
Серія $\dfrac{2\pi}3+2\pi n$: $\dfrac{2\pi}3$ і $\dfrac{2\pi}3-2\pi=-\dfrac{4\pi}3$ (бо $-\dfrac{4\pi}3>-\dfrac{3\pi}2$); $\dfrac{8\pi}3>2\pi$.
Серія $-\dfrac{2\pi}3+2\pi n$: $-\dfrac{2\pi}3$ і $\dfrac{4\pi}3$; $-\dfrac{8\pi}3<-\dfrac{3\pi}2$, $\dfrac{10\pi}3>2\pi$.
Разом: $-\dfrac{4\pi}3,\ -\dfrac{2\pi}3,\ \dfrac{2\pi}3,\ \dfrac{4\pi}3$ — чотири корені.
Відповідь: Г) чотири.`,
  },
  {
    id: "18",
    type: "matching",
    difficulty: 1,
    text: m`Установіть відповідність між рівнянням (1–3) та множиною його розв'язків (А–Д), $n\in\mathbb Z$.`,
    rows: [m`$\sin x=1$`, m`$\cos x=0$`, m`$\mathrm{tg}\,x=0$`],
    options: [m`$\pi n$`, m`$\dfrac\pi2+2\pi n$`, m`$\dfrac\pi2+\pi n$`, m`$2\pi n$`, m`$\pi+2\pi n$`],
    answer: ["Б", "В", "А"],
    explanation: m`1) $\sin x=1$ лише у верхній точці кола: $x=\dfrac\pi2+2\pi n$ — Б.
2) $\cos x=0$ у верхній і нижній точках, які чергуються через $\pi$: $x=\dfrac\pi2+\pi n$ — В.
3) $\mathrm{tg}\,x=\dfrac{\sin x}{\cos x}=0\iff\sin x=0$: $x=\pi n$ — А.
Відповідь: 1 — Б, 2 — В, 3 — А.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між рівнянням (1–3) та кількістю його коренів на відрізку $[0;\,2\pi]$ (А–Д).`,
    rows: [m`$\cos x=-1$`, m`$\sin x=\dfrac13$`, m`$\sin x=0$`],
    options: ["жодного", "один", "два", "три", "чотири"],
    answer: ["Б", "В", "Г"],
    explanation: m`1) $\cos x=-1\iff x=\pi+2\pi n$; на $[0;\,2\pi]$ лише $x=\pi$ — один (Б).
2) $\dfrac13\in(0;\,1)$: пряма $y=\dfrac13$ перетинає коло у двох точках першої та другої чвертей — два корені, $\arcsin\dfrac13$ і $\pi-\arcsin\dfrac13$ (В).
3) $\sin x=0\iff x=\pi n$: $0,\ \pi,\ 2\pi$ — три (Г).
Відповідь: 1 — Б, 2 — В, 3 — Г.`,
  },
  {
    id: "20",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між рівнянням (1–3) та його найменшим додатним коренем (А–Д).`,
    rows: [m`$\sin x=\dfrac{\sqrt3}{2}$`, m`$\cos x=-\dfrac12$`, m`$\mathrm{tg}\,x=-\dfrac{\sqrt3}{3}$`],
    options: ["150°", "30°", "60°", "210°", "120°"],
    answer: ["В", "Д", "А"],
    explanation: m`1) $\sin x=\dfrac{\sqrt3}2$: корені $60^\circ$ і $120^\circ$ (+$360^\circ n$); найменший додатний $60^\circ$ — В.
2) $\cos x=-\dfrac12$: $x=\pm120^\circ+360^\circ n$; найменший додатний $120^\circ$ — Д.
3) $\mathrm{tg}\,x=-\dfrac{\sqrt3}3$: $x=-30^\circ+180^\circ n$; при $n=1$ — $150^\circ$ — А.
Відповідь: 1 — В, 2 — Д, 3 — А.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 3,
    text: m`Установіть відповідність між рівнянням (1–3) та множиною його розв'язків (А–Д), $n\in\mathbb Z$.`,
    rows: [m`$\sin2x=0$`, m`$\cos\dfrac x2=0$`, m`$\mathrm{tg}\,3x=\sqrt3$`],
    options: [m`$\dfrac\pi9+\pi n$`, m`$\dfrac\pi9+\dfrac{\pi n}3$`, m`$\pi+2\pi n$`, m`$\dfrac{\pi n}2$`, m`$\dfrac\pi2+2\pi n$`],
    answer: ["Г", "В", "Б"],
    explanation: m`1) $2x=\pi n\Rightarrow x=\dfrac{\pi n}2$ — Г.
2) $\dfrac x2=\dfrac\pi2+\pi n\Rightarrow x=\pi+2\pi n$ (множимо на $2$ і період) — В.
3) $3x=\dfrac\pi3+\pi n\Rightarrow x=\dfrac\pi9+\dfrac{\pi n}3$ — Б (у варіанті А період не поділили на $3$).
Відповідь: 1 — Г, 2 — В, 3 — Б.`,
  },
  {
    id: "22",
    type: "open",
    difficulty: 2,
    text: m`Визначте найменший додатний корінь рівняння $\sin x=-\dfrac12$. Відповідь запишіть у градусах.`,
    figure: unitCircle([
      { t: "line", a: [0, -0.5], b: [1, -0.5], dash: true },
      { t: "text", at: [-1.36, -0.5], text: "y = −1/2", pos: "n" },
    ]),
    answer: "210",
    explanation: m`На одиничному колі пряма $y=-\dfrac12$ перетинає коло у третій і четвертій чвертях.
Точка в четвертій чверті — кут $-30^\circ$ (від'ємний), або $330^\circ$; у третій — $180^\circ+30^\circ=210^\circ$.
За формулою $x=(-1)^{n+1}\cdot30^\circ+180^\circ n$: при $n=0$ маємо $-30^\circ$, при $n=1$ маємо $210^\circ$, при $n=2$ маємо $330^\circ$.
Найменший додатний — $210^\circ$.
Відповідь: 210.`,
  },
  {
    id: "23",
    type: "open",
    difficulty: 2,
    text: m`Скільки коренів рівняння $2\sin^2x+\sin x-1=0$ належать відрізку $[0;\,2\pi]$?`,
    answer: "3",
    explanation: m`Заміна $t=\sin x$, $|t|\le1$: $2t^2+t-1=0$, $D=1+8=9$.
$t_1=\dfrac{-1+3}4=\dfrac12$, $t_2=\dfrac{-1-3}4=-1$ — обидва з $[-1;\,1]$.
$\sin x=\dfrac12$: на $[0;\,2\pi]$ — $\dfrac\pi6$ і $\dfrac{5\pi}6$.
$\sin x=-1$: лише $\dfrac{3\pi}2$.
Разом $3$ корені.
Відповідь: 3.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    text: m`Знайдіть суму коренів рівняння $\sin2x=\cos x$, що належать відрізку $[0^\circ;\,360^\circ]$. Відповідь запишіть у градусах.`,
    answer: "540",
    explanation: m`$\sin2x=2\sin x\cos x$, тож $2\sin x\cos x-\cos x=0\Rightarrow\cos x\,(2\sin x-1)=0$.
$\cos x=0$: $x=90^\circ$ або $x=270^\circ$.
$\sin x=\dfrac12$: $x=30^\circ$ або $x=150^\circ$.
Ділити на $\cos x$ не можна — втратили б $90^\circ$ і $270^\circ$.
Сума: $30^\circ+90^\circ+150^\circ+270^\circ=540^\circ$.
Відповідь: 540.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Скільки коренів рівняння $\dfrac{\sin2x}{\cos x}=0$ належать відрізку $[0;\,2\pi]$?`,
    answer: "3",
    explanation: m`ОДЗ: $\cos x\ne0$, тобто $x\ne\dfrac\pi2+\pi n$.
Чисельник: $\sin2x=0\Rightarrow x=\dfrac{\pi n}2$; на $[0;\,2\pi]$ це $0,\ \dfrac\pi2,\ \pi,\ \dfrac{3\pi}2,\ 2\pi$.
$\dfrac\pi2$ і $\dfrac{3\pi}2$ не входять в ОДЗ (там $\cos x=0$).
Залишаються $0,\ \pi,\ 2\pi$ — три корені. (Інакше: $\dfrac{2\sin x\cos x}{\cos x}=2\sin x=0$ при $\cos x\ne0$.)
Відповідь: 3.`,
  },
];

export default tasks;
