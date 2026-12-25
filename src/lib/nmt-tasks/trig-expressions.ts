import type { Figure, LabelPos, Pt2, SceneItem } from "@/lib/figures/types";
import type { NmtTask } from "./types";

const m = String.raw;

// ── Unit-circle pictures ─────────────────────────────────────────
const RAD = Math.PI / 180;
/** Point of the circle of radius r at the angle `deg`. */
const at = (deg: number, r = 1): Pt2 => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
/** Unit circle on axes (tick numbers off: they would sit on the circle) plus extra items. */
const unit = (items: SceneItem[], opts: { points?: Record<string, Pt2>; labelPos?: Record<string, LabelPos> } = {}): Figure => ({
  kind: "scene",
  axes: { x: [-1.45, 1.45], y: [-1.35, 1.35], step: 1, numbers: false },
  points: opts.points,
  labelPos: opts.labelPos,
  items: [{ t: "circle", c: [0, 0], r: 1 }, ...items],
  height: 250,
});
/** Rotation by `deg` from the positive x half-axis: radius to the point P, arc and its label. */
const turn = (deg: number, label: string, labelR = 0.42, labelDeg = deg / 2): SceneItem[] => [
  { t: "arc", c: [0, 0], r: 0.24, from: Math.min(0, deg), to: Math.max(0, deg), accent: true },
  { t: "text", at: at(labelDeg, labelR), text: label, accent: true },
  { t: "seg", a: [0, 0], b: "P" },
  { t: "dot", at: "P" },
];
/** Dashed perpendiculars from P to both axes (coordinates of P = cos, sin). */
const drops = (deg: number): SceneItem[] => [
  { t: "seg", a: "P", b: [Math.cos(deg * RAD), 0], dash: true },
  { t: "seg", a: "P", b: [0, Math.sin(deg * RAD)], dash: true },
];

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 10,
    text: m`Спростіть вираз $\sin^2\alpha-1$.`,
    options: [m`$\cos^2\alpha$`, m`$-\cos^2\alpha$`, m`$-\sin^2\alpha$`, m`$1-\cos^2\alpha$`, m`$\cos2\alpha$`],
    answer: "Б",
    explanation: m`З основної тотожності $\sin^2\alpha+\cos^2\alpha=1$ маємо $\sin^2\alpha-1=-\cos^2\alpha$.
Відповідь: Б.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Спростіть вираз $1-\mathrm{tg}^2x\cdot\cos^2x$.`,
    options: [m`$\sin^2x$`, m`$\cos^2x$`, m`$-\cos^2x$`, m`$1$`, m`$\mathrm{tg}^2x$`],
    answer: "Б",
    explanation: m`$\mathrm{tg}^2x\cdot\cos^2x=\dfrac{\sin^2x}{\cos^2x}\cdot\cos^2x=\sin^2x$.
$1-\sin^2x=\cos^2x$.
Відповідь: Б.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Обчисліть $4\sin\left(-\dfrac\pi2\right)+\cos2\pi$. На рисунку позначено точки одиничного кола, що відповідають кутам $0$, $\dfrac\pi2$, $\pi$, $\dfrac{3\pi}2$.`,
    figure: unit(
      [
        { t: "dot", at: [1, 0], label: "0", labelPos: "ne" },
        { t: "dot", at: [0, 1], label: "π/2", labelPos: "ne" },
        { t: "dot", at: [-1, 0], label: "π", labelPos: "nw" },
        { t: "dot", at: [0, -1], label: "3π/2", labelPos: "se" },
      ]
    ),
    options: [m`$5$`, m`$-3$`, m`$-5$`, m`$3$`, m`$-4$`],
    answer: "Б",
    explanation: m`Синус непарний: $\sin\left(-\dfrac\pi2\right)=-\sin\dfrac\pi2=-1$ (кут $-\dfrac\pi2$ веде в ту саму точку $(0;-1)$, що й $\dfrac{3\pi}2$).
Кут $2\pi$ — повний оберт, точка $(1;0)$, тому $\cos2\pi=1$.
$4\cdot(-1)+1=-3$.
Відповідь: Б.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 2,
    slot: 13,
    text: m`Якому проміжку належить значення виразу $10\sin15°\cos15°$?`,
    options: [m`$(0;1]$`, m`$(1;1{,}5]$`, m`$(1{,}5;2]$`, m`$(2;3]$`, m`$(3;4]$`],
    answer: "Г",
    explanation: m`Виділяємо синус подвійного кута: $10\sin15°\cos15°=5\cdot2\sin15°\cos15°=5\sin30°$.
$\sin30°=\dfrac12$, тому значення виразу $2{,}5$.
$2<2{,}5\le3$ — проміжок $(2;3]$.
Відповідь: Г.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Спростіть вираз $\mathrm{ctg}^2\alpha-\mathrm{ctg}^2\alpha\cdot\cos^2\alpha$.`,
    options: [m`$\sin^2\alpha$`, m`$\mathrm{ctg}^2\alpha$`, m`$1$`, m`$\cos^2\alpha$`, m`$\mathrm{ctg}^4\alpha$`],
    answer: "Г",
    explanation: m`Виносимо спільний множник: $\mathrm{ctg}^2\alpha\left(1-\cos^2\alpha\right)=\mathrm{ctg}^2\alpha\cdot\sin^2\alpha$.
$\mathrm{ctg}^2\alpha\cdot\sin^2\alpha=\dfrac{\cos^2\alpha}{\sin^2\alpha}\cdot\sin^2\alpha=\cos^2\alpha$.
Відповідь: Г.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Обчисліть $3\cos^2\alpha+\sin^2\alpha$, якщо $\sin^2\alpha=0{,}3$.`,
    options: [m`$1{,}2$`, m`$0{,}9$`, m`$2{,}4$`, m`$3$`, m`$2{,}1$`],
    answer: "В",
    explanation: m`З основної тотожності $\cos^2\alpha=1-\sin^2\alpha=1-0{,}3=0{,}7$.
$3\cdot0{,}7+0{,}3=2{,}1+0{,}3=2{,}4$.
Відповідь: В.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 2,
    slot: 13,
    text: m`Обчисліть $\sin150°\cdot\cos^2150°$.`,
    figure: unit([...turn(150, "150°", 0.45, 35), ...drops(150)], { points: { P: at(150) }, labelPos: { P: "nw" } }),
    options: [m`$-\dfrac38$`, m`$\dfrac38$`, m`$\dfrac{\sqrt3}8$`, m`$-\dfrac{\sqrt3}{8}$`, m`$\dfrac18$`],
    answer: "Б",
    explanation: m`$150°=180°-30°$ — кут II чверті (точка $P$ на рисунку).
$\sin150°=\sin30°=\dfrac12$ (ордината точки $P$ додатна).
$\cos150°=-\cos30°=-\dfrac{\sqrt3}2$ (абсциса від'ємна), тому $\cos^2150°=\dfrac34$.
$\dfrac12\cdot\dfrac34=\dfrac38$. Квадрат прибирає мінус, тож варіант А — пастка.
Відповідь: Б.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 1,
    slot: 13,
    text: m`Відомо, що $\alpha+\beta=90°$ і $\sin\alpha=0{,}6$. Знайдіть $\cos\beta$.`,
    options: [m`$0{,}8$`, m`$0{,}6$`, m`$0{,}4$`, m`$-0{,}6$`, m`$1{,}6$`],
    answer: "Б",
    explanation: m`$\beta=90°-\alpha$, тому $\cos\beta=\cos(90°-\alpha)=\sin\alpha$.
$\cos\beta=0{,}6$.
Варіант А — пастка: $0{,}8$ — це $\cos\alpha$ (для гострого $\alpha$), а не $\cos\beta$.
Відповідь: Б.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 13,
    text: m`Спростіть вираз $\dfrac{1-\sin^2\alpha}{\mathrm{ctg}\,\alpha\cdot\sin\alpha}$.`,
    options: [m`$\sin\alpha$`, m`$\cos\alpha$`, m`$1$`, m`$\cos^2\alpha$`, m`$\mathrm{tg}\,\alpha$`],
    answer: "Б",
    explanation: m`Чисельник: $1-\sin^2\alpha=\cos^2\alpha$.
Знаменник: $\mathrm{ctg}\,\alpha\cdot\sin\alpha=\dfrac{\cos\alpha}{\sin\alpha}\cdot\sin\alpha=\cos\alpha$.
$\dfrac{\cos^2\alpha}{\cos\alpha}=\cos\alpha$.
Відповідь: Б.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 3,
    slot: 15,
    text: m`За якого найменшого з наведених значень кута $\alpha$ справджується нерівність $\sin250°\cdot\cos\alpha>0$?`,
    figure: unit([...turn(250, "250°", 0.45), ...drops(250)], { points: { P: at(250) }, labelPos: { P: "sw" } }),
    options: [m`$30°$`, m`$90°$`, m`$135°$`, m`$240°$`, m`$315°$`],
    answer: "В",
    explanation: m`$250°$ — кут III чверті ($180°<250°<270°$): точка $P$ лежить нижче осі $Ox$, тому $\sin250°<0$.
Добуток додатний, коли обидва множники одного знака, отже потрібно $\cos\alpha<0$ — кути II і III чвертей.
- $\cos30°>0$, $\cos315°>0$ — не підходять;
- $\cos90°=0$ — добуток дорівнює 0, не підходить;
- $135°$ (II чверть) і $240°$ (III чверть) — косинус від'ємний.
Найменший з них — $135°$.
Відповідь: В.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 15,
    text: m`На рисунку позначено координатні чверті одиничного кола. Для якого з наведених кутів $\sin\alpha<0$ і $\cos\alpha>0$ водночас?`,
    figure: unit(
      [
        { t: "text", at: [0.55, 0.55], text: "I\u200A" }, // hair space keeps the numeral upright (single letters are drawn italic)
        { t: "text", at: [-0.55, 0.55], text: "II" },
        { t: "text", at: [-0.55, -0.55], text: "III" },
        { t: "text", at: [0.55, -0.55], text: "IV" },
      ]
    ),
    options: [m`$120°$`, m`$200°$`, m`$80°$`, m`$300°$`, m`$170°$`],
    answer: "Г",
    explanation: m`$\cos\alpha$ — абсциса точки кола, $\sin\alpha$ — ордината.
$\cos\alpha>0$ і $\sin\alpha<0$: точка праворуч від осі $Oy$ і нижче осі $Ox$ — це IV чверть ($270°<\alpha<360°$).
$120°$, $170°$ — II чверть; $200°$ — III; $80°$ — I; $300°$ — IV.
Відповідь: Г.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 13,
    text: m`Обчисліть $\cos240°$.`,
    figure: unit([...turn(240, "240°", 0.45), ...drops(240)], { points: { P: at(240) }, labelPos: { P: "sw" } }),
    options: [m`$\dfrac12$`, m`$-\dfrac12$`, m`$\dfrac{\sqrt3}2$`, m`$-\dfrac{\sqrt3}2$`, m`$-1$`],
    answer: "Б",
    explanation: m`$240°=180°+60°$ — III чверть, абсциса точки $P$ від'ємна, тому $\cos240°<0$.
За формулою зведення $\cos(180°+60°)=-\cos60°=-\dfrac12$.
Варіант Г — пастка: $-\dfrac{\sqrt3}2$ — це $\sin240°$.
Відповідь: Б.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 13,
    text: m`Обчисліть $\mathrm{tg}\,135°$.`,
    options: [m`$1$`, m`$-1$`, m`$\sqrt3$`, m`$-\dfrac{\sqrt3}3$`, m`$0$`],
    answer: "Б",
    explanation: m`$135°=180°-45°$ — II чверть, тангенс від'ємний.
$\mathrm{tg}(180°-45°)=-\mathrm{tg}\,45°=-1$.
Перевірка: $\sin135°=\dfrac{\sqrt2}2$, $\cos135°=-\dfrac{\sqrt2}2$, їх частка $-1$.
Відповідь: Б.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    text: m`Кут $\alpha$ — кут II чверті, $\cos\alpha=-0{,}8$ (див. рисунок). Знайдіть $\sin\alpha$.`,
    figure: unit(
      [
        ...turn(Math.acos(-0.8) / RAD, "α", 0.4),
        { t: "seg", a: "P", b: [-0.8, 0], dash: true },
        { t: "text", at: [-0.8, 0], text: "−0,8", pos: "s" },
      ],
      { points: { P: at(Math.acos(-0.8) / RAD) }, labelPos: { P: "nw" } },
    ),
    options: [m`$0{,}6$`, m`$-0{,}6$`, m`$0{,}2$`, m`$0{,}36$`, m`$-0{,}2$`],
    answer: "А",
    explanation: m`$\sin^2\alpha=1-\cos^2\alpha=1-0{,}64=0{,}36$, тому $\sin\alpha=\pm0{,}6$.
У II чверті синус додатний (точка $P$ вище осі $Ox$), отже $\sin\alpha=0{,}6$.
Варіант В — пастка: $1-0{,}8$ (тотожність стосується квадратів).
Відповідь: А.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    text: m`Відомо, що $\mathrm{tg}\,\alpha=2$. Знайдіть $\cos^2\alpha$.`,
    options: [m`$0{,}25$`, m`$0{,}2$`, m`$5$`, m`$0{,}5$`, m`$0{,}8$`],
    answer: "Б",
    explanation: m`$1+\mathrm{tg}^2\alpha=\dfrac1{\cos^2\alpha}$.
$1+4=5=\dfrac1{\cos^2\alpha}$, тому $\cos^2\alpha=\dfrac15=0{,}2$.
Відповідь: Б.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 1,
    text: m`Запишіть кут $210°$ у радіанах.`,
    options: [m`$\dfrac{5\pi}6$`, m`$\dfrac{7\pi}4$`, m`$\dfrac{7\pi}6$`, m`$\dfrac{6\pi}7$`, m`$\dfrac{4\pi}3$`],
    answer: "В",
    explanation: m`$180°=\pi$, тому $1°=\dfrac{\pi}{180}$.
$210°=210\cdot\dfrac\pi{180}=\dfrac{7\pi}6$.
Відповідь: В.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 3,
    text: m`Обчисліть $\cos^275°-\sin^275°$.`,
    options: [m`$\dfrac{\sqrt3}2$`, m`$\dfrac12$`, m`$-\dfrac12$`, m`$1$`, m`$-\dfrac{\sqrt3}2$`],
    answer: "Д",
    explanation: m`За формулою косинуса подвійного кута $\cos^2\alpha-\sin^2\alpha=\cos2\alpha$.
$\cos^275°-\sin^275°=\cos150°$.
$\cos150°=\cos(180°-30°)=-\cos30°=-\dfrac{\sqrt3}2$.
Варіант Г — пастка: сплутали з $\cos^2\alpha+\sin^2\alpha=1$.
Відповідь: Д.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 2,
    text: m`Відомо, що $\sin\alpha=0{,}6$ і $0<\alpha<\dfrac\pi2$. Знайдіть $\sin2\alpha$.`,
    options: [m`$1{,}2$`, m`$0{,}48$`, m`$0{,}96$`, m`$-0{,}96$`, m`$0{,}36$`],
    answer: "В",
    explanation: m`$\cos^2\alpha=1-0{,}36=0{,}64$. Кут гострий, тому $\cos\alpha=0{,}8$.
$\sin2\alpha=2\sin\alpha\cos\alpha=2\cdot0{,}6\cdot0{,}8=0{,}96$.
Варіант А — пастка: $\sin2\alpha\ne2\sin\alpha$.
Відповідь: В.`,
  },
  {
    id: "19",
    type: "mcq",
    difficulty: 3,
    text: m`Спростіть вираз $(\sin\alpha+\cos\alpha)^2-\sin2\alpha$.`,
    options: [m`$0$`, m`$1$`, m`$1+\sin2\alpha$`, m`$\cos2\alpha$`, m`$1-2\sin2\alpha$`],
    answer: "Б",
    explanation: m`Квадрат суми: $(\sin\alpha+\cos\alpha)^2=\sin^2\alpha+2\sin\alpha\cos\alpha+\cos^2\alpha=1+\sin2\alpha$.
$1+\sin2\alpha-\sin2\alpha=1$.
Відповідь: Б.`,
  },
  {
    id: "20",
    type: "mcq",
    difficulty: 2,
    text: m`Обчисліть $\sin750°$.`,
    options: [m`$-\dfrac12$`, m`$\dfrac{\sqrt3}2$`, m`$1$`, m`$\dfrac12$`, m`$0$`],
    answer: "Г",
    explanation: m`Період синуса $360°$: $750°=2\cdot360°+30°$.
$\sin750°=\sin30°=\dfrac12$.
Відповідь: Г.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 1,
    slot: 16,
    text: m`Установіть відповідність між виразом (1–3) та його значенням (А–Д).`,
    rows: [m`$\sin\left(-\dfrac\pi6\right)$`, m`$\cos2\pi\cdot\mathrm{tg}\dfrac\pi4$`, m`$\sin^2\dfrac\pi3$`],
    options: [m`$-0{,}5$`, m`$1$`, m`$0{,}75$`, m`$0{,}5$`, m`$-1$`],
    answer: ["А", "Б", "В"],
    explanation: m`1) Синус непарний: $\sin\left(-\dfrac\pi6\right)=-\sin\dfrac\pi6=-0{,}5$ — А.
2) $\cos2\pi=1$, $\mathrm{tg}\dfrac\pi4=1$, добуток $1$ — Б.
3) $\sin\dfrac\pi3=\dfrac{\sqrt3}2$, $\left(\dfrac{\sqrt3}2\right)^2=\dfrac34=0{,}75$ — В.
Відповідь: 1 — А, 2 — Б, 3 — В.`,
  },
  {
    id: "22",
    type: "matching",
    difficulty: 2,
    slot: 16,
    text: m`Установіть відповідність між виразом (1–3) та його значенням (А–Д).`,
    rows: [m`$2\cos120°$`, m`$4\sin\dfrac\pi4\cos\dfrac\pi4$`, m`$\sqrt3\cdot\mathrm{tg}\dfrac\pi3$`],
    options: [m`$3$`, m`$-1$`, m`$\sqrt3$`, m`$2$`, m`$1$`],
    answer: ["Б", "Г", "А"],
    explanation: m`1) $\cos120°=\cos(180°-60°)=-\cos60°=-\dfrac12$, тому $2\cos120°=-1$ — Б.
2) $4\sin\dfrac\pi4\cos\dfrac\pi4=4\cdot\dfrac{\sqrt2}2\cdot\dfrac{\sqrt2}2=4\cdot\dfrac12=2$ — Г.
3) $\mathrm{tg}\dfrac\pi3=\sqrt3$, тому $\sqrt3\cdot\sqrt3=3$ — А.
Відповідь: 1 — Б, 2 — Г, 3 — А.`,
  },
  {
    id: "23",
    type: "matching",
    difficulty: 3,
    slot: 16,
    text: m`Установіть відповідність між виразом (1–3) та проміжком (А–Д), якому належить його значення.`,
    rows: [m`$8\cos150°$`, m`$6\sin15°\cos15°$`, m`$\sin^2\dfrac\pi5+\cos^2\dfrac\pi5+\mathrm{tg}\dfrac{3\pi}4$`],
    options: [m`$(-\infty;-7)$`, m`$[-7;-1)$`, m`$[-1;1)$`, m`$[1;2)$`, m`$[2;+\infty)$`],
    answer: ["Б", "Г", "В"],
    explanation: m`1) $\cos150°=-\dfrac{\sqrt3}2$, тому $8\cos150°=-4\sqrt3=-\sqrt{48}$. Оскільки $\sqrt{48}<\sqrt{49}=7$, маємо $-7<-4\sqrt3<-1$ — Б.
2) $6\sin15°\cos15°=3\cdot2\sin15°\cos15°=3\sin30°=1{,}5\in[1;2)$ — Г.
3) $\sin^2\dfrac\pi5+\cos^2\dfrac\pi5=1$; $\mathrm{tg}\dfrac{3\pi}4=\mathrm{tg}\left(\pi-\dfrac\pi4\right)=-1$. Сума $0\in[-1;1)$ — В.
Відповідь: 1 — Б, 2 — Г, 3 — В.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    text: m`Відомо, що $\sin\alpha=0{,}6$ і $\dfrac\pi2<\alpha<\pi$. Обчисліть $10\,\mathrm{tg}\,\alpha$.`,
    answer: "-7.5",
    explanation: m`$\cos^2\alpha=1-\sin^2\alpha=1-0{,}36=0{,}64$, тому $\cos\alpha=\pm0{,}8$.
Кут лежить у II чверті, там косинус від'ємний: $\cos\alpha=-0{,}8$.
$\mathrm{tg}\,\alpha=\dfrac{\sin\alpha}{\cos\alpha}=\dfrac{0{,}6}{-0{,}8}=-0{,}75$.
$10\cdot(-0{,}75)=-7{,}5$.
Відповідь: -7.5.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Обчисліть $\dfrac{4\sin70°\cos70°}{\sin140°}+\dfrac{\sin160°}{\sin20°}$.`,
    answer: "3",
    explanation: m`$4\sin70°\cos70°=2\cdot2\sin70°\cos70°=2\sin140°$, тому перший дріб дорівнює $2$.
$\sin160°=\sin(180°-20°)=\sin20°$, тому другий дріб дорівнює $1$.
$2+1=3$.
Відповідь: 3.`,
  },
];

export default tasks;
