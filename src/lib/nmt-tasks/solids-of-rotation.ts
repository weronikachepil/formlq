import type { NmtTask } from "./types";
import type { Pt3 } from "@/lib/figures/types";
import { ringPoint } from "@/lib/figures/geom";

const m = String.raw;

/** Point on the visible left/right edge of a horizontal circle (ortho view). */
const rp = (c: Pt3, r: number, side: "left" | "right" | "front" | "back"): Pt3 => ringPoint(c, r, side);
/** Point of a horizontal circle at a polar angle (degrees). */
const at = (c: Pt3, r: number, deg: number): Pt3 => [
  c[0] + r * Math.cos((deg * Math.PI) / 180),
  c[1] + r * Math.sin((deg * Math.PI) / 180),
  c[2],
];
const up = (p: Pt3, h: number): Pt3 => [p[0], p[1], p[2] + h];
const O0: Pt3 = [0, 0, 0];

// №22: rectangle 6×8 inscribed in a circle of radius 5, turned by 10°.
const rot = (x: number, y: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
const box22 = ([[3, 4], [-3, 4], [-3, -4], [3, -4]] as const).map(([x, y]) => {
  const [u, v] = rot(x, y, 10);
  return [u, v, 0] as Pt3;
});

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Яке з наведених тіл має **рівно одну** основу?`,
    options: ["циліндр", "конус", "куля", "куб", "трикутна призма"],
    answer: "Б",
    explanation: m`Циліндр має дві основи — рівні круги.
Куб і призма мають по дві основи (верхню й нижню).
Куля основи не має взагалі.
Конус має одну основу — круг, а другий «кінець» — вершина.
Відповідь: Б.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 6,
    text: m`Прямокутник $ABCD$ обертають навколо прямої $AB$ (див. рисунок). Яке тіло при цьому утворюється?`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 4], C: [3, 4], D: [3, 0] },
      labelPos: { A: "sw", B: "nw" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"], fill: true },
        { t: "line", a: "A", b: "B", dash: true, accent: true },
      ],
      height: 170,
    },
    options: ["конус", "куля", "циліндр", "зрізаний конус", "півкуля"],
    answer: "В",
    explanation: m`Сторона $AB$ лежить на осі обертання й залишається на місці.
Сторони $BC$ і $AD$ перпендикулярні до осі — вони описують два рівні круги (основи).
Сторона $CD$ паралельна осі — вона описує бічну поверхню.
Таке тіло — циліндр з радіусом $AD$ і висотою $AB$.
Відповідь: В.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Обертанням якої фігури утворюється **сфера**?`,
    options: [
      "круга навколо його діаметра",
      "кола навколо хорди, що не є діаметром",
      "кола навколо дотичної до нього",
      "кола навколо його діаметра",
      "квадрата навколо його сторони",
    ],
    answer: "Г",
    explanation: m`Сфера — це поверхня, тому її утворює лінія (коло), а не частина площини.
Круг навколо діаметра дає тіло — кулю, а не сферу.
Коло навколо хорди чи дотичної дає не сферу, а інші поверхні обертання.
Квадрат навколо сторони дає циліндр.
Коло навколо свого діаметра описує сферу.
Відповідь: Г.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    text: m`Радіус основи циліндра дорівнює $3$, а висота — $5$. Знайдіть об'єм циліндра.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, "O₁": [0, 0, 5], A: rp(O0, 3, "right") },
      labelPos: { O: "w", "O₁": "w" },
      items: [
        { t: "cylinder", c: "O", r: 3, h: 5 },
        { t: "seg", a: "O", b: "O₁", dash: true, label: "5" },
        { t: "seg", a: "O", b: "A", dash: true, label: "3", labelPos: "s" },
        { t: "dot", at: "O" },
        { t: "dot", at: "O₁" },
      ],
    },
    options: [m`$15\pi$`, m`$30\pi$`, m`$45\pi$`, m`$75\pi$`, m`$90\pi$`],
    answer: "В",
    explanation: m`Об'єм циліндра: $V=\pi R^2H$.
$V=\pi\cdot3^2\cdot5=\pi\cdot9\cdot5=45\pi$.
Відповідь: В.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    text: m`Висота конуса дорівнює $8$, а радіус основи — $6$. Знайдіть площу бічної поверхні конуса.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, S: [0, 0, 8], A: rp(O0, 6, "right") },
      labelPos: { O: "sw" },
      items: [
        { t: "cone", c: "O", r: 6, h: 8 },
        { t: "seg", a: "O", b: "S", dash: true, label: "8" },
        { t: "seg", a: "O", b: "A", dash: true, label: "6", labelPos: "s" },
        { t: "angle", at: "O", from: "A", to: "S", right: true },
      ],
    },
    options: [m`$48\pi$`, m`$60\pi$`, m`$80\pi$`, m`$96\pi$`, m`$100\pi$`],
    answer: "Б",
    explanation: m`Твірна, висота й радіус утворюють прямокутний трикутник: $L=\sqrt{H^2+R^2}=\sqrt{64+36}=10$.
Площа бічної поверхні: $S_\text{б}=\pi RL=\pi\cdot6\cdot10=60\pi$.
Відповідь: Б.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    text: m`Радіус кулі дорівнює $6$. Знайдіть об'єм кулі.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, A: rp(O0, 6, "right") },
      labelPos: { O: "s" },
      items: [
        { t: "ball", c: "O", r: 6 },
        { t: "seg", a: "O", b: "A", label: "6", labelPos: "n" },
        { t: "dot", at: "O" },
      ],
      height: 200,
    },
    options: [m`$48\pi$`, m`$144\pi$`, m`$216\pi$`, m`$288\pi$`, m`$864\pi$`],
    answer: "Г",
    explanation: m`Об'єм кулі: $V=\dfrac43\pi R^3$.
$V=\dfrac43\pi\cdot6^3=\dfrac43\pi\cdot216=288\pi$.
Відповідь: Г.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    text: m`Осьовий переріз циліндра — квадрат зі стороною $8$. Знайдіть площу бічної поверхні циліндра.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        A: rp(O0, 4, "left"),
        B: rp(O0, 4, "right"),
        "B₁": up(rp(O0, 4, "right"), 8),
        "A₁": up(rp(O0, 4, "left"), 8),
        _O: O0,
      },
      items: [
        { t: "cylinder", c: "_O", r: 4, h: 8 },
        { t: "poly", pts: ["A", "B", "B₁", "A₁"], accent: true, fill: true },
        { t: "seg", a: "A", b: "A₁", label: "8", labelPos: "w" },
      ],
    },
    options: [m`$16\pi$`, m`$32\pi$`, m`$64\pi$`, m`$128\pi$`, m`$256\pi$`],
    answer: "В",
    explanation: m`Осьовий переріз циліндра — прямокутник зі сторонами $2R$ і $H$.
Він квадрат, тому $2R=H=8$, звідки $R=4$, $H=8$.
$S_\text{б}=2\pi RH=2\pi\cdot4\cdot8=64\pi$.
Відповідь: В.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Площина $\beta$ дотикається до сфери в точці $M$. Скільки існує площин, **паралельних** площині $\beta$, які також дотикаються до цієї сфери?`,
    options: ["жодної", "одна", "дві", "три", "безліч"],
    answer: "Б",
    explanation: m`Дотична площина перпендикулярна до радіуса, проведеного в точку дотику, тобто до прямої $OM$ ($O$ — центр сфери).
Площина, паралельна $\beta$, теж перпендикулярна до прямої $OM$ і дотикається до сфери лише в точці, де ця пряма вдруге перетинає сферу, — у точці $N$, діаметрально протилежній $M$.
Отже, таких площин (відмінних від $\beta$) рівно одна.
Відповідь: Б.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    text: m`Кулю радіуса $13$ перетнули площиною, що віддалена від її центра на $5$. Знайдіть площу перерізу.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, "O₁": [0, 0, 5], A: rp([0, 0, 5], 12, "right") },
      labelPos: { O: "s", "O₁": "nw", A: "e" },
      items: [
        { t: "ball", c: "O", r: 13 },
        { t: "ring", c: "O₁", r: 12, hiddenBack: true, fill: true, accent: true },
        { t: "seg", a: "O", b: "O₁", label: "5", labelPos: "w" },
        { t: "seg", a: "O", b: "A", label: "13", labelPos: "se" },
        { t: "seg", a: "O₁", b: "A" },
        { t: "angle", at: "O₁", from: "O", to: "A", right: true },
        { t: "dot", at: "O" },
      ],
      height: 270,
    },
    options: [m`$25\pi$`, m`$64\pi$`, m`$144\pi$`, m`$169\pi$`, m`$194\pi$`],
    answer: "В",
    explanation: m`Переріз кулі площиною — круг. Його центр $O_1$ — основа перпендикуляра з центра кулі на площину.
Трикутник $OO_1A$ прямокутний: $OA=13$ (радіус кулі), $OO_1=5$.
Радіус перерізу: $r=O_1A=\sqrt{13^2-5^2}=\sqrt{144}=12$.
Площа перерізу: $S=\pi r^2=144\pi$.
Відповідь: В.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    text: m`Осьовий переріз конуса — рівносторонній трикутник зі стороною $6$. Знайдіть об'єм конуса.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { A: rp(O0, 3, "left"), B: rp(O0, 3, "right"), S: [0, 0, 3 * Math.sqrt(3)], _O: O0 },
      items: [
        { t: "cone", c: "_O", r: 3, h: 3 * Math.sqrt(3) },
        { t: "poly", pts: ["A", "B", "S"], accent: true, fill: true },
        { t: "seg", a: "S", b: "B", label: "6", labelPos: "e" },
        { t: "seg", a: "A", b: "B", label: "6", labelPos: "s", dash: true },
      ],
    },
    options: [m`$3\sqrt3\,\pi$`, m`$9\pi$`, m`$9\sqrt3\,\pi$`, m`$18\pi$`, m`$27\sqrt3\,\pi$`],
    answer: "В",
    explanation: m`Основа осьового перерізу — діаметр основи конуса: $2R=6$, тож $R=3$.
Бічна сторона — твірна: $L=6$.
Висота конуса — висота рівностороннього трикутника: $H=\sqrt{L^2-R^2}=\sqrt{36-9}=3\sqrt3$.
$V=\dfrac13\pi R^2H=\dfrac13\pi\cdot9\cdot3\sqrt3=9\sqrt3\,\pi$.
Відповідь: В.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    text: m`Діагональ осьового перерізу циліндра дорівнює $10$, а висота циліндра — $6$. Знайдіть об'єм циліндра.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        A: rp(O0, 4, "left"),
        B: rp(O0, 4, "right"),
        "B₁": up(rp(O0, 4, "right"), 6),
        "A₁": up(rp(O0, 4, "left"), 6),
        _O: O0,
      },
      items: [
        { t: "cylinder", c: "_O", r: 4, h: 6 },
        { t: "poly", pts: ["A", "B", "B₁", "A₁"], fill: true },
        { t: "seg", a: "A", b: "B₁", accent: true, label: "10", labelPos: "nw" },
        { t: "seg", a: "B", b: "B₁", label: "6", labelPos: "e" },
      ],
    },
    options: [m`$48\pi$`, m`$96\pi$`, m`$150\pi$`, m`$384\pi$`, m`$600\pi$`],
    answer: "Б",
    explanation: m`Осьовий переріз — прямокутник $ABB_1A_1$ зі сторонами $AB=2R$ і $BB_1=H=6$.
З прямокутного трикутника $ABB_1$: $AB=\sqrt{10^2-6^2}=8$, тож $R=4$.
$V=\pi R^2H=\pi\cdot16\cdot6=96\pi$.
Відповідь: Б.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    text: m`Твірна конуса дорівнює $10$ і нахилена до площини основи під кутом $60^\circ$. Знайдіть висоту конуса.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, S: [0, 0, 5 * Math.sqrt(3)], A: rp(O0, 5, "right") },
      labelPos: { O: "sw" },
      items: [
        { t: "cone", c: "O", r: 5, h: 5 * Math.sqrt(3) },
        { t: "seg", a: "S", b: "A", label: "10", labelPos: "e" },
        { t: "seg", a: "O", b: "A", dash: true },
        { t: "seg", a: "O", b: "S", dash: true, accent: true, label: "h", labelPos: "w" },
        { t: "angle", at: "A", from: "O", to: "S", label: "60°" },
        { t: "angle", at: "O", from: "A", to: "S", right: true },
      ],
    },
    options: [m`$5$`, m`$5\sqrt2$`, m`$5\sqrt3$`, m`$10\sqrt3$`, m`$20$`],
    answer: "В",
    explanation: m`Кут між твірною $SA$ і площиною основи — це кут $SAO$ у прямокутному трикутнику $SOA$ ($O$ — центр основи).
Висота — катет, протилежний цьому куту: $h=SA\cdot\sin60^\circ=10\cdot\dfrac{\sqrt3}{2}=5\sqrt3$.
Відповідь: В.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    text: m`Радіус півкулі дорівнює $4$. Знайдіть площу повної поверхні півкулі.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, A: rp(O0, 4, "right") },
      labelPos: { O: "s" },
      items: [
        { t: "ball", c: "O", r: 4, half: true },
        { t: "seg", a: "O", b: "A", label: "4", labelPos: "s" },
        { t: "dot", at: "O" },
      ],
      height: 150,
    },
    options: [m`$16\pi$`, m`$32\pi$`, m`$48\pi$`, m`$64\pi$`, m`$80\pi$`],
    answer: "В",
    explanation: m`Повна поверхня півкулі складається з половини сфери і великого круга (плоскої основи).
Половина сфери: $\dfrac12\cdot4\pi R^2=2\pi R^2=32\pi$.
Великий круг: $\pi R^2=16\pi$.
$S_\text{повн}=32\pi+16\pi=48\pi$.
Відповідь: В.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    text: m`У циліндр вписано конус: основа конуса збігається з нижньою основою циліндра, а вершина — центр верхньої основи. Об'єм циліндра на $60$ більший за об'єм конуса. Знайдіть об'єм конуса.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, S: [0, 0, 5] },
      labelPos: { O: "s", S: "n" },
      items: [
        { t: "cylinder", c: "O", r: 3, h: 5 },
        { t: "cone", c: "O", r: 3, h: 5, accent: true },
        { t: "dot", at: "O" },
        { t: "dot", at: "S" },
      ],
    },
    options: [m`$15$`, m`$20$`, m`$30$`, m`$40$`, m`$90$`],
    answer: "В",
    explanation: m`Конус і циліндр мають спільну основу і рівні висоти, тому $V_\text{кон}=\dfrac13\pi R^2H=\dfrac13V_\text{цил}$.
Нехай $V_\text{кон}=x$, тоді $V_\text{цил}=3x$.
$3x-x=60$, звідки $2x=60$, $x=30$.
Відповідь: В.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    text: m`Куля радіуса $3$ вписана в циліндр (дотикається до обох основ і бічної поверхні). Знайдіть об'єм циліндра.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { _O: O0, O: [0, 0, 3], A: rp([0, 0, 3], 3, "right") },
      labelPos: { O: "w" },
      items: [
        { t: "cylinder", c: "_O", r: 3, h: 6 },
        { t: "ball", c: "O", r: 3, accent: true },
        { t: "seg", a: "O", b: "A", label: "3", labelPos: "n" },
        { t: "dot", at: "O" },
      ],
    },
    options: [m`$18\pi$`, m`$27\pi$`, m`$36\pi$`, m`$54\pi$`, m`$108\pi$`],
    answer: "Г",
    explanation: m`Куля дотикається до бічної поверхні, тому радіус циліндра дорівнює радіусу кулі: $R=3$.
Куля дотикається до обох основ, тому висота циліндра — діаметр кулі: $H=6$.
$V=\pi R^2H=\pi\cdot9\cdot6=54\pi$.
Відповідь: Г.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 3,
    text: m`Конус вписано в кулю радіуса $5$: вершина конуса і коло його основи лежать на сфері. Висота конуса дорівнює $8$. Знайдіть радіус основи конуса.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        O: O0,
        S: [0, 0, 5],
        "O₁": [0, 0, -3],
        A: rp([0, 0, -3], 4, "right"),
        _E: rp(O0, 5, "left"),
      },
      labelPos: { O: "se", "O₁": "w", S: "n" },
      items: [
        { t: "ball", c: "O", r: 5 },
        { t: "cone", c: "O₁", r: 4, h: 8, accent: true },
        { t: "seg", a: "S", b: "O₁", dash: true },
        { t: "text", at: [0, 0, 2.6], text: "8", pos: "e" },
        { t: "seg", a: "O", b: "_E", label: "5", labelPos: "n" },
        { t: "seg", a: "O₁", b: "A", dash: true, label: "r", labelPos: "s" },
        { t: "dot", at: "O" },
      ],
      height: 230,
    },
    options: [m`$3$`, m`$4$`, m`$4\sqrt2$`, m`$5$`, m`$6$`],
    answer: "Б",
    explanation: m`Центр кулі $O$ лежить на висоті конуса $SO_1$. Оскільки $SO=5$, а $SO_1=8$, то $OO_1=8-5=3$.
Точка $A$ кола основи лежить на сфері, тому $OA=5$.
З прямокутного трикутника $OO_1A$: $r=O_1A=\sqrt{5^2-3^2}=4$.
Відповідь: Б.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 3,
    text: m`Прямокутний трикутник з катетами $3$ і $4$ обертають навколо прямої, що містить гіпотенузу. Знайдіть площу поверхні утвореного тіла.`,
    figure: {
      kind: "scene",
      points: { C: [0, 0], A: [0, 3], B: [4, 0] },
      labelPos: { C: "sw" },
      items: [
        { t: "poly", pts: ["A", "B", "C"], fill: true },
        { t: "line", a: "A", b: "B", dash: true, accent: true },
        { t: "seg", a: "A", b: "C", label: "3", labelPos: "w" },
        { t: "seg", a: "B", b: "C", label: "4", labelPos: "s" },
        { t: "angle", at: "C", from: "A", to: "B", right: true },
      ],
      height: 170,
    },
    options: [m`$12\pi$`, m`$15\pi$`, m`$16{,}8\pi$`, m`$20\pi$`, m`$28\pi$`],
    answer: "В",
    explanation: m`Тіло складається з двох конусів зі спільною основою. Її радіус $r$ — висота трикутника, проведена до гіпотенузи.
Гіпотенуза $AB=\sqrt{3^2+4^2}=5$, тому $r=\dfrac{3\cdot4}{5}=2{,}4$.
Твірні конусів — катети $3$ і $4$.
$S=\pi r\cdot3+\pi r\cdot4=7\pi r=7\cdot2{,}4\,\pi=16{,}8\pi$.
Відповідь: В.`,
  },
  {
    id: "18",
    type: "matching",
    difficulty: 1,
    text: m`Радіус основи циліндра дорівнює $3$, а висота — $4$. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, "O₁": [0, 0, 4], A: rp(O0, 3, "right") },
      labelPos: { O: "w", "O₁": "w" },
      items: [
        { t: "cylinder", c: "O", r: 3, h: 4 },
        { t: "seg", a: "O", b: "O₁", dash: true, label: "4" },
        { t: "seg", a: "O", b: "A", dash: true, label: "3", labelPos: "s" },
      ],
      height: 190,
    },
    rows: ["площа основи циліндра", "площа бічної поверхні циліндра", "об'єм циліндра"],
    options: [m`$9\pi$`, m`$12\pi$`, m`$24\pi$`, m`$36\pi$`, m`$42\pi$`],
    answer: ["А", "В", "Г"],
    explanation: m`- Площа основи: $\pi R^2=9\pi$ — А.
- Площа бічної поверхні: $2\pi RH=2\pi\cdot3\cdot4=24\pi$ — В.
- Об'єм: $\pi R^2H=9\pi\cdot4=36\pi$ — Г.
Зайві: $12\pi$ (забули множник 2 у бічній поверхні), $42\pi$ (повна поверхня $24\pi+2\cdot9\pi$).
Відповідь: 1 — А, 2 — В, 3 — Г.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між тілом (1–3) та його об'ємом (А–Д).`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { _C: [0, -8, 0], _K: [0, 0, 0], _B: [0, 8, 3] },
      items: [
        { t: "cylinder", c: "_C", r: 3, h: 2 },
        { t: "cone", c: "_K", r: 3, h: 4 },
        { t: "ball", c: "_B", r: 3 },
        { t: "text", at: [0, -8, 2], text: "1", pos: "n" },
        { t: "text", at: [0, 0, 4], text: "2", pos: "n" },
        { t: "text", at: [0, 8, 6], text: "3", pos: "n" },
      ],
      height: 150,
    },
    rows: [
      m`циліндр з радіусом основи $3$ і висотою $2$`,
      m`конус з радіусом основи $3$ і висотою $4$`,
      m`куля радіуса $3$`,
    ],
    options: [m`$6\pi$`, m`$12\pi$`, m`$18\pi$`, m`$24\pi$`, m`$36\pi$`],
    answer: ["В", "Б", "Д"],
    explanation: m`- Циліндр: $V=\pi R^2H=\pi\cdot9\cdot2=18\pi$ — В.
- Конус: $V=\dfrac13\pi R^2H=\dfrac13\pi\cdot9\cdot4=12\pi$ — Б.
- Куля: $V=\dfrac43\pi R^3=\dfrac43\pi\cdot27=36\pi$ — Д.
Відповідь: 1 — В, 2 — Б, 3 — Д.`,
  },
  {
    id: "20",
    type: "matching",
    difficulty: 2,
    text: m`Радіус основи конуса дорівнює $5$, а твірна — $13$. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { O: O0, S: [0, 0, 12], A: rp(O0, 5, "right") },
      labelPos: { O: "sw" },
      items: [
        { t: "cone", c: "O", r: 5, h: 12 },
        { t: "seg", a: "S", b: "A", label: "13", labelPos: "e" },
        { t: "seg", a: "O", b: "A", dash: true, label: "5", labelPos: "s" },
        { t: "seg", a: "O", b: "S", dash: true },
      ],
      height: 230,
    },
    rows: ["висота конуса", "площа бічної поверхні конуса", "об'єм конуса"],
    options: [m`$65\pi$`, m`$300\pi$`, m`$12$`, m`$100\pi$`, m`$90\pi$`],
    answer: ["В", "А", "Г"],
    explanation: m`- Висота: $H=\sqrt{L^2-R^2}=\sqrt{169-25}=12$ — В.
- Бічна поверхня: $\pi RL=\pi\cdot5\cdot13=65\pi$ — А.
- Об'єм: $\dfrac13\pi R^2H=\dfrac13\pi\cdot25\cdot12=100\pi$ — Г.
Зайві: $300\pi$ (забули $\dfrac13$), $90\pi$ (повна поверхня $65\pi+25\pi$).
Відповідь: 1 — В, 2 — А, 3 — Г.`,
  },
  {
    id: "21",
    type: "open",
    difficulty: 2,
    slot: 21,
    text: m`Циліндр і конус мають рівні основи радіуса $6$. Твірна конуса дорівнює $10$, а площа бічної поверхні циліндра — $72\pi$. У скільки разів об'єм циліндра більший за об'єм конуса?`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { _K: [0, -9, 0], _C: [0, 9, 0], _S: [0, -9, 8], _A: rp([0, -9, 0], 6, "right"), _B: rp([0, 9, 0], 6, "right") },
      items: [
        { t: "cone", c: "_K", r: 6, h: 8 },
        { t: "cylinder", c: "_C", r: 6, h: 6 },
        { t: "seg", a: "_S", b: "_A", label: "10", labelPos: "e" },
        { t: "seg", a: "_K", b: "_A", dash: true, label: "6", labelPos: "s" },
        { t: "seg", a: "_C", b: "_B", dash: true, label: "6", labelPos: "s" },
      ],
      height: 170,
    },
    answer: "2.25",
    explanation: m`Висота конуса: $H_\text{к}=\sqrt{10^2-6^2}=8$.
Висота циліндра з бічної поверхні: $2\pi\cdot6\cdot H_\text{ц}=72\pi$, звідки $H_\text{ц}=6$.
$V_\text{ц}=\pi\cdot36\cdot6=216\pi$, $V_\text{к}=\dfrac13\pi\cdot36\cdot8=96\pi$.
$\dfrac{V_\text{ц}}{V_\text{к}}=\dfrac{216}{96}=2{,}25$.
Відповідь: 2,25.`,
  },
  {
    id: "22",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Прямокутний паралелепіпед $ABCDA_1B_1C_1D_1$ вписано в циліндр: вершини його основ лежать на колах основ циліндра. Сторони основи паралелепіпеда дорівнюють $6$ і $8$, а його діагональ — $26$. Знайдіть об'єм циліндра. У відповідь запишіть значення $\dfrac{V}{\pi}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        A: box22[0],
        B: box22[1],
        C: box22[2],
        D: box22[3],
        "A₁": up(box22[0], 24),
        "B₁": up(box22[1], 24),
        "C₁": up(box22[2], 24),
        "D₁": up(box22[3], 24),
        _O: O0,
      },
      labelPos: { A: "s", B: "e", C: "nw", D: "w", "A₁": "e", "B₁": "ne", "C₁": "nw", "D₁": "w" },
      items: [
        { t: "cylinder", c: "_O", r: 5, h: 24 },
        { t: "seg", a: "A", b: "B", label: "6", labelPos: "se" },
        { t: "seg", a: "A", b: "D", label: "8", labelPos: "s" },
        { t: "seg", a: "B", b: "C", dash: true },
        { t: "seg", a: "C", b: "D", dash: true },
        { t: "poly", pts: ["A₁", "B₁", "C₁", "D₁"] },
        { t: "seg", a: "A", b: "A₁" },
        { t: "seg", a: "B", b: "B₁" },
        { t: "seg", a: "C", b: "C₁", dash: true },
        { t: "seg", a: "D", b: "D₁" },
        { t: "seg", a: "B", b: "D₁", accent: true, dash: true, label: "26", labelPos: "e" },
      ],
      height: 300,
    },
    answer: "600",
    explanation: m`Основа паралелепіпеда — прямокутник, вписаний у коло основи циліндра, тому його діагональ — діаметр: $2R=\sqrt{6^2+8^2}=10$, $R=5$.
Висота паралелепіпеда дорівнює висоті циліндра. Квадрат діагоналі прямокутного паралелепіпеда дорівнює сумі квадратів трьох його вимірів:
$26^2=6^2+8^2+H^2$, $676=100+H^2$, $H=24$.
$V=\pi R^2H=\pi\cdot25\cdot24=600\pi$.
Відповідь: 600.`,
  },
  {
    id: "23",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Навколо правильної чотирикутної піраміди описано конус (вершини піраміди і конуса збігаються, основа піраміди вписана в основу конуса). Сторона основи піраміди дорівнює $6$, а її об'єм — $108$. Знайдіть об'єм конуса. У відповідь запишіть значення $\dfrac{V}{\pi}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        A: at(O0, 3 * Math.SQRT2, 60),
        B: at(O0, 3 * Math.SQRT2, 150),
        C: at(O0, 3 * Math.SQRT2, 240),
        D: at(O0, 3 * Math.SQRT2, 330),
        S: [0, 0, 9],
        O: O0,
      },
      labelPos: { O: "e", A: "se", B: "ne", C: "w", D: "sw" },
      items: [
        { t: "cone", c: "O", r: 3 * Math.SQRT2, h: 9 },
        { t: "seg", a: "A", b: "B", label: "6", labelPos: "e" },
        { t: "seg", a: "B", b: "C", dash: true },
        { t: "seg", a: "C", b: "D", dash: true },
        { t: "seg", a: "D", b: "A" },
        { t: "seg", a: "S", b: "A" },
        { t: "seg", a: "S", b: "B" },
        { t: "seg", a: "S", b: "C", dash: true },
        { t: "seg", a: "S", b: "D" },
        { t: "seg", a: "S", b: "O", dash: true },
      ],
      height: 250,
    },
    answer: "54",
    explanation: m`Висота піраміди з об'єму: $108=\dfrac13\cdot6^2\cdot H$, звідки $H=\dfrac{3\cdot108}{36}=9$. Висота конуса така сама.
Квадрат основи вписаний у коло основи конуса, тому радіус — половина діагоналі квадрата: $R=\dfrac{6\sqrt2}{2}=3\sqrt2$, $R^2=18$.
$V=\dfrac13\pi R^2H=\dfrac13\pi\cdot18\cdot9=54\pi$.
Відповідь: 54.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Площа повної поверхні півкулі дорівнює $108\pi$. Площа бічної поверхні конуса дорівнює $65\pi$, а радіус його основи і твірна відносяться як $5:13$. У скільки разів об'єм півкулі більший за об'єм конуса?`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: { _H: [0, -9, 0], _K: [0, 8, 0] },
      items: [
        { t: "ball", c: "_H", r: 6, half: true },
        { t: "cone", c: "_K", r: 5, h: 12 },
      ],
      height: 180,
    },
    answer: "1.44",
    explanation: m`Повна поверхня півкулі: $2\pi R^2+\pi R^2=3\pi R^2=108\pi$, звідки $R^2=36$, $R=6$.
$V_\text{півкулі}=\dfrac23\pi R^3=\dfrac23\pi\cdot216=144\pi$.
Для конуса $r=5k$, $l=13k$: $\pi\cdot5k\cdot13k=65\pi$, $k^2=1$, тож $r=5$, $l=13$.
Висота конуса: $h=\sqrt{13^2-5^2}=12$; $V_\text{конуса}=\dfrac13\pi\cdot25\cdot12=100\pi$.
$\dfrac{144\pi}{100\pi}=1{,}44$.
Відповідь: 1,44.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`У циліндрі площа основи дорівнює площі бічної поверхні й дорівнює $36\pi$. Основа правильної чотирикутної піраміди вписана в нижню основу циліндра, а вершина піраміди — центр верхньої основи. Знайдіть об'єм піраміди.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      points: {
        A: at(O0, 6, 60),
        B: at(O0, 6, 150),
        C: at(O0, 6, 240),
        D: at(O0, 6, 330),
        S: [0, 0, 3],
        _O: O0,
      },
      labelPos: { S: "n", A: "e", B: "w", C: "sw", D: "s" },
      items: [
        { t: "cylinder", c: "_O", r: 6, h: 3 },
        { t: "seg", a: "A", b: "B" },
        { t: "seg", a: "B", b: "C", dash: true },
        { t: "seg", a: "C", b: "D" },
        { t: "seg", a: "D", b: "A" },
        { t: "seg", a: "S", b: "A" },
        { t: "seg", a: "S", b: "B" },
        { t: "seg", a: "S", b: "C" },
        { t: "seg", a: "S", b: "D" },
      ],
      height: 170,
    },
    answer: "72",
    explanation: m`Площа основи циліндра: $\pi R^2=36\pi$, тож $R=6$.
Бічна поверхня: $2\pi RH=36\pi$, тобто $12\pi H=36\pi$, $H=3$.
Квадрат основи піраміди вписаний у коло радіуса $6$, його діагональ $12$, площа $S=\dfrac{12^2}{2}=72$.
Висота піраміди дорівнює висоті циліндра: $3$.
$V=\dfrac13\cdot72\cdot3=72$.
Відповідь: 72.`,
  },
];

export default tasks;
