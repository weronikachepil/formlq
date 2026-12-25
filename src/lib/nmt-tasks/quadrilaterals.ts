import type { Pt2 } from "@/lib/figures/types";
import type { NmtTask } from "./types";

const m = String.raw;

// Coordinates are computed from the data, so every figure is to scale.
const RAD = Math.PI / 180;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const pt = (x: number, y: number): Pt2 => [r3(x), r3(y)];
/** Point at distance `len` from `o` in direction `deg`. */
const pol = (len: number, deg: number, o: Pt2 = [0, 0]): Pt2 => pt(o[0] + len * Math.cos(deg * RAD), o[1] + len * Math.sin(deg * RAD));
const add = (a: Pt2, b: Pt2): Pt2 => pt(a[0] + b[0], a[1] + b[1]);
/** Foot of the perpendicular from P to line AB. */
const foot = (P: Pt2, A: Pt2, B: Pt2): Pt2 => {
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
  return pt(A[0] + t * dx, A[1] + t * dy);
};
const S3 = Math.sqrt(3);
/** Regular hexagon with a horizontal top side ("flat-top"), side a, centre c. */
const hexFlat = (c: Pt2, a: number): Pt2[] => [0, 60, 120, 180, 240, 300].map((d) => pol(a, d, c));

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`Тупий кут ромба $ABCD$ дорівнює $136°$ (див. рисунок). Визначте кут між більшою діагоналлю ромба та його стороною.`,
    figure: (() => {
      const B = pol(4, 44);
      return {
        kind: "scene",
        points: { A: [0, 0], B, C: add(B, [4, 0]), D: [4, 0] },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "A", b: "C" },
          { t: "angle", at: "B", from: "A", to: "C", label: "136°" },
          { t: "angle", at: "A", from: "D", to: "C", label: "?", accent: true },
        ],
      };
    })(),
    options: ["68°", "22°", "44°", "46°", "34°"],
    answer: "Б",
    explanation: m`Сума кутів ромба, прилеглих до однієї сторони, $180°$: гострий кут $180°-136°=44°$.
Більша діагональ сполучає вершини гострих кутів і ділить їх навпіл: $44°:2=22°$.
($68°$ — кут між меншою діагоналлю і стороною.)
Відповідь: Б.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 2,
    slot: 3,
    text: m`Декоративну полицю складено з трьох однакових правильних шестикутників зі стороною 20 см (див. рисунок). Визначте ширину полиці $AB$.`,
    figure: (() => {
      const a = 2;
      const h1 = hexFlat([0, 0], a);
      const h2 = hexFlat([1.5 * a, (a * S3) / 2], a);
      const h3 = hexFlat([3 * a, 0], a);
      return {
        kind: "scene",
        points: { A: [-a, 0], B: [4 * a, 0] },
        labelPos: { A: "w", B: "e" },
        items: [
          { t: "poly", pts: h1, fill: true },
          { t: "poly", pts: h2, fill: true },
          { t: "poly", pts: h3, fill: true },
          { t: "seg", a: h1[4], b: h1[5], label: "20 см", labelPos: "s" },
          { t: "seg", a: "A", b: "B", dash: true, accent: true },
        ],
      };
    })(),
    options: ["120 см", "60 см", "80 см", "100 см", "90 см"],
    answer: "Г",
    explanation: m`Правильний шестикутник складається з шести рівносторонніх трикутників, тому відстань між його протилежними вершинами дорівнює $2a=40$ см.
Сусідні шестикутники мають спільну сторону; їхні центри зміщені по горизонталі на $1{,}5a=30$ см.
Від крайньої лівої вершини до центра першого шестикутника $a$, від центра першого до центра третього $2\cdot1{,}5a=3a$, від центра третього до крайньої правої вершини $a$.
$AB=a+3a+a=5a=100$ см.
Відповідь: Г.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`Квадратний килим $AKLM$ периметром 48 дм лежить у кутку квадратної кімнати $ABCD$, $BK=3$ дм (див. рисунок). Визначте довжину сторони кімнати.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [15, 0], C: [15, 15], D: [0, 15], K: [12, 0], L: [12, 12], M: [0, 12] },
      labelPos: { K: "s", L: "ne", M: "w" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "poly", pts: ["A", "K", "L", "M"], fill: true },
        { t: "seg", a: "K", b: "B", label: "3", labelPos: "s" },
      ],
      height: 200,
    },
    options: ["12 дм", "15 дм", "51 дм", "9 дм", "18 дм"],
    answer: "Б",
    explanation: m`Сторона килима: $48:4=12$ дм.
$AB=AK+KB=12+3=15$ дм.
Відповідь: Б.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 4,
    text: m`Бічна поверхня драбини має форму рівнобічної трапеції $ABCD$ з основами $AD$ і $BC$, $\angle ABC=118°$ (див. рисунок). Визначте градусну міру кута $ADC$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], D: [6, 0], B: pol(5, 62), C: pt(6 - 5 * Math.cos(62 * RAD), 5 * Math.sin(62 * RAD)) },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "C", b: "D", ticks: 1 },
        { t: "angle", at: "B", from: "A", to: "C", label: "118°" },
        { t: "angle", at: "D", from: "A", to: "C", label: "?", accent: true },
      ],
    },
    options: ["118°", "62°", "59°", "28°", "72°"],
    answer: "Б",
    explanation: m`Кути, прилеглі до бічної сторони трапеції, у сумі $180°$: $\angle BAD=180°-118°=62°$.
У рівнобічній трапеції кути при основі рівні: $\angle ADC=\angle BAD=62°$.
Відповідь: Б.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 4,
    text: m`Стелаж прямокутної форми розміром $150\times100$ см поділено на 6 однакових квадратних секцій (див. рисунок). Визначте площу однієї секції.`,
    figure: {
      kind: "scene",
      points: { _A: [0, 0], _B: [0, 100], _C: [150, 100], _D: [150, 0], _pad: [182, 50] },
      items: [
        { t: "poly", pts: ["_A", "_B", "_C", "_D"], bold: true },
        { t: "seg", a: [50, 0], b: [50, 100] },
        { t: "seg", a: [100, 0], b: [100, 100] },
        { t: "seg", a: [0, 50], b: [150, 50] },
        { t: "text", at: [75, 0], text: "150 см", pos: "s" },
        { t: "text", at: [150, 50], text: "100 см", pos: "e" },
      ],
      height: 170,
    },
    options: ["2500 см²", "15 000 см²", "2250 см²", "625 см²", "5000 см²"],
    answer: "А",
    explanation: m`По ширині 3 квадрати, по висоті 2: сторона квадрата $150:3=50$ см (і $100:2=50$ см).
Площа секції: $50^2=2500$ см².
Відповідь: А.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 9,
    text: m`Діагоналі паралелограма $ABCD$ перетинаються в точці $O$ (див. рисунок). Які з наведених тверджень правильні для будь-якого паралелограма?
- I. $AO=OC$.
- II. $AC=BD$.
- III. $\angle BAD=\angle BCD$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [2, 3], C: [9, 3], D: [7, 0], O: [4.5, 1.5] },
      labelPos: { O: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "C" },
        { t: "seg", a: "B", b: "D" },
      ],
    },
    options: ["лише I", "лише II", "лише I та II", "лише I та III", "I, II та III"],
    answer: "Г",
    explanation: m`I — правильне: діагоналі паралелограма точкою перетину діляться навпіл.
II — неправильне: рівні діагоналі має лише прямокутник.
III — правильне: протилежні кути паралелограма рівні.
Відповідь: Г.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    text: m`Один з кутів паралелограма на $40°$ більший за інший (див. рисунок). Визначте градусну міру більшого кута паралелограма.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: pol(3.5, 70), C: add(pol(3.5, 70), [6, 0]), D: [6, 0] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "angle", at: "A", from: "D", to: "B" },
        { t: "angle", at: "B", from: "A", to: "C", label: "?", accent: true },
      ],
    },
    options: ["70°", "140°", "110°", "130°", "100°"],
    answer: "В",
    explanation: m`Кути паралелограма, прилеглі до однієї сторони, у сумі $180°$ (а протилежні — рівні, тож різними можуть бути лише сусідні кути).
$x+x+40°=180°$, $x=70°$.
Більший кут: $70°+40°=110°$.
Відповідь: В.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 1,
    text: m`Основи трапеції $ABCD$ дорівнюють 7 і 13, $MN$ — її середня лінія (див. рисунок). Визначте довжину $MN$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], D: [13, 0], B: [2, 4], C: [9, 4], M: [1, 2], N: [11, 2] },
      labelPos: { M: "w", N: "e" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "M", b: "N", accent: true },
        { t: "seg", a: "A", b: "M", ticks: 1 },
        { t: "seg", a: "M", b: "B", ticks: 1 },
        { t: "seg", a: "D", b: "N", ticks: 2 },
        { t: "seg", a: "N", b: "C", ticks: 2 },
        { t: "seg", a: "B", b: "C", label: "7", labelPos: "n" },
        { t: "seg", a: "A", b: "D", label: "13", labelPos: "s" },
      ],
    },
    options: ["20", "6", "10", "3", "13"],
    answer: "В",
    explanation: m`Середня лінія трапеції дорівнює півсумі основ.
$MN=\dfrac{7+13}{2}=10$.
Відповідь: В.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`Трафарет складено з квадрата зі стороною 8 і прямокутника $10\times4$, накладених так, як показано на рисунку; їхня спільна частина — прямокутник шириною 3. Визначте площу трафарету.`,
    figure: {
      kind: "scene",
      points: { _a: [0, 0], _b: [0, 8], _c: [8, 8], _d: [8, 0], _e: [5, 2], _f: [5, 6], _g: [15, 6], _h: [15, 2] },
      items: [
        { t: "poly", pts: ["_a", "_b", "_c", "_d"], fill: true },
        { t: "poly", pts: ["_e", "_f", "_g", "_h"], fill: true },
        { t: "poly", pts: [[5, 2], [5, 6], [8, 6], [8, 2]], fill: true, accent: true },
        { t: "seg", a: "_a", b: "_d", label: "8", labelPos: "s" },
        { t: "seg", a: "_a", b: "_b", label: "8", labelPos: "w" },
        { t: "seg", a: "_g", b: "_h", label: "4", labelPos: "e" },
        { t: "text", at: [10, 6], text: "10", pos: "n" },
        { t: "text", at: [6.5, 2], text: "3", pos: "s" },
      ],
      height: 190,
    },
    options: ["104", "80", "92", "116", "88"],
    answer: "В",
    explanation: m`Площа квадрата $8^2=64$, прямокутника $10\cdot4=40$.
Спільна частина — прямокутник $3\times4$ (його висота дорівнює ширині смуги 4): площа $12$. У сумі $64+40$ вона врахована двічі.
$S=64+40-12=92$.
($104$ — якщо не відняти спільну частину, $80$ — якщо відняти її двічі.)
Відповідь: В.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`На стороні $AD$ квадрата $ABCD$ позначено точку $K$ так, що $\angle BKD=120°$, $BK=8$ (див. рисунок). Визначте радіус кола, описаного навколо квадрата.`,
    figure: (() => {
      const a = 4 * S3;
      return {
        kind: "scene",
        points: { A: [0, 0], B: [0, r3(a)], C: [r3(a), r3(a)], D: [r3(a), 0], K: [4, 0], _O: [r3(a / 2), r3(a / 2)] },
        labelPos: { K: "s" },
        items: [
          { t: "circle", c: "_O", r: r3((a * Math.SQRT2) / 2), dash: true },
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "B", b: "K", label: "8", labelPos: "ne" },
          { t: "angle", at: "K", from: "D", to: "B", label: "120°" },
          { t: "dot", at: "_O" },
        ],
      };
    })(),
    options: ["4√3", "2√6", "4√6", "2√3", "4"],
    answer: "Б",
    explanation: m`$\angle AKB=180°-120°=60°$ (суміжні кути).
У прямокутному трикутнику $ABK$: $AB=BK\cdot\sin60°=8\cdot\dfrac{\sqrt3}{2}=4\sqrt3$.
Центр описаного кола — точка перетину діагоналей квадрата, $R=\dfrac{d}{2}=\dfrac{AB\sqrt2}{2}=\dfrac{4\sqrt3\cdot\sqrt2}{2}=2\sqrt6$.
($4\sqrt6$ — це діагональ, а не радіус.)
Відповідь: Б.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`У паралелограмі $ABCD$ $AB=12$, $\angle A=30°$, діагональ $BD$ перпендикулярна до сторони $AB$ (див. рисунок). Визначте площу паралелограма.`,
    figure: (() => {
      const B = pol(12, 30);
      const D = pt(8 * S3, 0);
      return {
        kind: "scene",
        points: { A: [0, 0], B, C: add(B, D), D },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "B", b: "D" },
          { t: "seg", a: "A", b: "B", label: "12" },
          { t: "angle", at: "A", from: "D", to: "B", label: "30°" },
          { t: "angle", at: "B", from: "A", to: "D", right: true },
        ],
      };
    })(),
    options: ["96√3", "48√3", "72", "36√3", "144"],
    answer: "Б",
    explanation: m`Трикутник $ABD$ прямокутний ($\angle B=90°$): $AD=\dfrac{AB}{\cos30°}=\dfrac{12}{\frac{\sqrt3}{2}}=8\sqrt3$.
$S=AB\cdot AD\cdot\sin30°=12\cdot8\sqrt3\cdot\dfrac12=48\sqrt3$.
(Інакше: $S=2S_{ABD}=2\cdot\dfrac12\cdot AB\cdot BD$, де $BD=AB\,\mathrm{tg}\,30°=4\sqrt3$; $S=12\cdot4\sqrt3=48\sqrt3$.)
Відповідь: Б.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`У ромб $ABCD$ вписано коло з центром $O$, $K$ — точка дотику кола до сторони $AD$, $OK=5$, $\angle ABD=75°$ (див. рисунок). Визначте площу ромба.`,
    figure: (() => {
      const B = pol(20, 30);
      const C = add(B, [20, 0]);
      const O = pt(C[0] / 2, C[1] / 2);
      return {
        kind: "scene",
        points: { A: [0, 0], B, C, D: [20, 0], O, K: [O[0], 0] },
        labelPos: { K: "s", O: "w", D: "se" },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "circle", c: "O", r: 5 },
          { t: "seg", a: "B", b: "D" },
          { t: "seg", a: "O", b: "K", label: "5", labelPos: "w" },
          { t: "dot", at: "O" },
          { t: "angle", at: "B", from: "A", to: "D", label: "75°" },
        ],
      };
    })(),
    options: ["100", "200", "400", "100√3", "50"],
    answer: "Б",
    explanation: m`Діагональ ромба ділить його кут навпіл: $\angle ABC=2\cdot75°=150°$, тож гострий кут ромба $\angle A=180°-150°=30°$.
Діаметр вписаного кола дорівнює висоті ромба: $h=2\cdot5=10$.
Висота — катет проти кута $30°$ у трикутнику, де гіпотенуза — сторона ромба: $a=2h=20$.
$S=ah=20\cdot10=200$.
Відповідь: Б.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`У рівнобічній трапеції $ABCD$ основи $BC=5$ і $AD=13$, $\angle A=60°$ (див. рисунок). Визначте площу трапеції.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], D: [13, 0], B: [4, r3(4 * S3)], C: [9, r3(4 * S3)] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "C", b: "D", ticks: 1 },
        { t: "seg", a: "B", b: "C", label: "5", labelPos: "n" },
        { t: "seg", a: "A", b: "D", label: "13", labelPos: "s" },
        { t: "angle", at: "A", from: "D", to: "B", label: "60°" },
      ],
    },
    options: ["72√3", "36√3", "18√3", "36", "48√3"],
    answer: "Б",
    explanation: m`Опустимо висоту $BH$ на $AD$. У рівнобічній трапеції $AH=\dfrac{AD-BC}{2}=\dfrac{13-5}{2}=4$.
З прямокутного трикутника $ABH$: $BH=AH\cdot\mathrm{tg}\,60°=4\sqrt3$.
$S=\dfrac{BC+AD}{2}\cdot BH=\dfrac{5+13}{2}\cdot4\sqrt3=36\sqrt3$.
Відповідь: Б.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`У прямокутнику $ABCD$ коло з центром $O$ дотикається до сторін $AB$, $AD$ і $BC$; $K$ — точка дотику кола до сторони $BC$. $OD=16$, $\angle ADO=30°$ (див. рисунок). Визначте площу чотирикутника $OKCD$.`,
    figure: (() => {
      const w = 8 + 8 * S3;
      return {
        kind: "scene",
        points: { A: [0, 0], B: [0, 16], C: [r3(w), 16], D: [r3(w), 0], O: [8, 8], K: [8, 16] },
        labelPos: { O: "w" },
        items: [
          { t: "poly", pts: ["O", "K", "C", "D"], fill: true, accent: true },
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "circle", c: "O", r: 8 },
          { t: "seg", a: "O", b: "D", label: "16", labelPos: "ne" },
          { t: "seg", a: "O", b: "K" },
          { t: "dot", at: "O" },
          { t: "angle", at: "D", from: "A", to: "O", label: "30°" },
        ],
      };
    })(),
    options: ["48√3", "96√3", "128", "192√3", "64√3"],
    answer: "Б",
    explanation: m`Опустимо з $O$ перпендикуляр на $AD$; його довжина дорівнює радіусу $r$. У прямокутному трикутнику з гіпотенузою $OD=16$ і кутом $30°$ при вершині $D$: $r=\dfrac{16}{2}=8$, а проєкція $OD$ на $AD$ дорівнює $16\cos30°=8\sqrt3$.
Коло дотикається до протилежних сторін $AD$ і $BC$, тому $CD=AB=2r=16$, $OK=r=8$, $OK\perp BC$.
$OKCD$ — прямокутна трапеція з основами $OK=8$, $CD=16$ і висотою, що дорівнює відстані від $O$ до $CD$: $8\sqrt3$.
$S=\dfrac{8+16}{2}\cdot8\sqrt3=96\sqrt3$.
Відповідь: Б.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`Висоти $BK$ і $BM$ паралелограма $ABCD$, проведені з вершини тупого кута, утворюють кут $60°$, $BK=3\sqrt3$, $AD=10$ (див. рисунок). Визначте довжину діагоналі $BD$.`,
    figure: (() => {
      const B = pol(6, 60);
      const C = add(B, [10, 0]);
      return {
        kind: "scene",
        points: { A: [0, 0], B, C, D: [10, 0], K: [B[0], 0], M: foot(B, [10, 0], C) },
        labelPos: { K: "s", M: "e" },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "B", b: "K", label: "3√3", labelPos: "w" },
          { t: "seg", a: "B", b: "M" },
          { t: "seg", a: "B", b: "D", dash: true, accent: true },
          { t: "seg", a: "A", b: "D", label: "10", labelPos: "s" },
          { t: "angle", at: "B", from: "K", to: "M", label: "60°" },
          { t: "angle", at: "K", from: "D", to: "B", right: true },
          { t: "angle", at: "M", from: "D", to: "B", right: true },
        ],
      };
    })(),
    options: ["14", "2√19", "√46", "8", "2√7"],
    answer: "Б",
    explanation: m`У чотирикутнику $BKDM$ кути $K$ і $M$ прямі, тож $\angle KBM+\angle D=180°$, а $\angle A=180°-\angle D$. Отже, $\angle A=\angle KBM=60°$.
З прямокутного трикутника $ABK$: $AB=\dfrac{BK}{\sin60°}=\dfrac{3\sqrt3}{\frac{\sqrt3}{2}}=6$.
За теоремою косинусів у трикутнику $ABD$: $BD^2=6^2+10^2-2\cdot6\cdot10\cdot\cos60°=136-60=76$.
$BD=\sqrt{76}=2\sqrt{19}$.
($14$ — якщо взяти $\cos120°$: це довжина іншої діагоналі $AC$.)
Відповідь: Б.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 2,
    text: m`Кут правильного многокутника дорівнює $140°$ (на рисунку зображено його частину). Скільки сторін має цей многокутник?`,
    figure: (() => {
      // Consecutive vertices of a regular 9-gon (side 2): turn by 40° at each vertex.
      const P0: Pt2 = [0, 0];
      const P1 = pol(2, 0, P0);
      const P2 = pol(2, 40, P1);
      const Pm = pol(2, -40, P0);
      const P3 = pol(2, 80, P2);
      return {
        kind: "scene",
        points: { _0: P0, _1: P1, _2: P2, _m: Pm, _3: P3 },
        items: [
          { t: "path", pts: ["_0", "_1", "_2"] },
          { t: "seg", a: "_m", b: "_0", dash: true },
          { t: "seg", a: "_2", b: "_3", dash: true },
          { t: "angle", at: "_1", from: "_0", to: "_2", label: "140°" },
          { t: "seg", a: "_0", b: "_1", ticks: 1 },
          { t: "seg", a: "_1", b: "_2", ticks: 1 },
        ],
        height: 150,
      };
    })(),
    options: ["7", "8", "9", "10", "12"],
    answer: "В",
    explanation: m`Зовнішній кут правильного многокутника: $180°-140°=40°$. Сума зовнішніх кутів (по одному при кожній вершині) дорівнює $360°$.
$n=360°:40°=9$.
(Перевірка: $\dfrac{180°\cdot(9-2)}{9}=140°$.)
Відповідь: В.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`Діагоналі прямокутника $ABCD$ дорівнюють 10 і перетинаються під кутом $60°$ (див. рисунок). Визначте площу прямокутника.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 5], C: [r3(5 * S3), 5], D: [r3(5 * S3), 0], O: [r3(2.5 * S3), 2.5] },
      labelPos: { O: "e" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "C" },
        { t: "seg", a: "B", b: "D" },
        { t: "angle", at: "O", from: "A", to: "B", label: "60°" },
      ],
    },
    options: ["25√3", "50√3", "25", "50", "100"],
    answer: "А",
    explanation: m`Діагоналі прямокутника рівні й діляться навпіл: $OA=OB=5$. Трикутник $AOB$ рівнобедрений з кутом $60°$ при вершині, тобто рівносторонній: $AB=5$.
$AD=\sqrt{AC^2-CD^2}=\sqrt{100-25}=5\sqrt3$.
$S=5\cdot5\sqrt3=25\sqrt3$.
(Інакше: $S=\dfrac12d^2\sin60°=\dfrac12\cdot100\cdot\dfrac{\sqrt3}{2}=25\sqrt3$.)
Відповідь: А.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`Рівнобічна трапеція з основами 8 і 18 описана навколо кола (див. рисунок). Визначте площу трапеції.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], D: [18, 0], B: [5, 12], C: [13, 12], _O: [9, 6] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "circle", c: "_O", r: 6 },
        { t: "dot", at: "_O" },
        { t: "seg", a: "B", b: "C", label: "8", labelPos: "n" },
        { t: "seg", a: "A", b: "D", label: "18", labelPos: "s" },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "C", b: "D", ticks: 1 },
      ],
    },
    options: ["312", "156", "169", "130", "78"],
    answer: "Б",
    explanation: m`У чотирикутник можна вписати коло, якщо суми протилежних сторін рівні: $AB+CD=8+18=26$, тож бічна сторона $13$.
Проєкція бічної сторони на більшу основу: $\dfrac{18-8}{2}=5$; висота $h=\sqrt{13^2-5^2}=12$.
$S=\dfrac{8+18}{2}\cdot12=156$.
Відповідь: Б.`,
  },
  {
    id: "19",
    type: "open",
    difficulty: 1,
    text: m`Діагоналі ромба $ABCD$ дорівнюють 10 і 24 (див. рисунок). Знайдіть периметр ромба.`,
    figure: {
      kind: "scene",
      points: { A: [-12, 0], B: [0, 5], C: [12, 0], D: [0, -5], _O: [0, 0] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "C", dash: true },
        { t: "seg", a: "B", b: "D", dash: true },
        { t: "angle", at: "_O", from: "C", to: "B", right: true },
        { t: "text", at: [-6, 0], text: "AC = 24", pos: "s" },
        { t: "text", at: [0, 2.5], text: "BD = 10", pos: "w" },
      ],
      height: 170,
    },
    answer: "52",
    explanation: m`Діагоналі ромба перпендикулярні й діляться навпіл: половини дорівнюють 12 і 5.
Сторона — гіпотенуза прямокутного трикутника з такими катетами: $a=\sqrt{12^2+5^2}=13$.
$P=4\cdot13=52$.
Відповідь: 52.`,
  },
  {
    id: "20",
    type: "open",
    difficulty: 3,
    text: m`Основи прямокутної трапеції $ABCD$ дорівнюють 6 і 14, а більша бічна сторона — 10 (див. рисунок). Знайдіть площу трапеції.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 6], C: [6, 6], D: [14, 0] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "B", b: "C", label: "6", labelPos: "n" },
        { t: "seg", a: "A", b: "D", label: "14", labelPos: "s" },
        { t: "seg", a: "C", b: "D", label: "10" },
        { t: "angle", at: "A", from: "D", to: "B", right: true },
        { t: "angle", at: "B", from: "A", to: "C", right: true },
      ],
    },
    answer: "60",
    explanation: m`Опустимо висоту $CH$ на $AD$: $HD=14-6=8$.
З прямокутного трикутника $CHD$: $CH=\sqrt{10^2-8^2}=6$ — це висота трапеції (вона ж дорівнює $AB$).
$S=\dfrac{6+14}{2}\cdot6=60$.
Відповідь: 60.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 3,
    slot: 18,
    text: m`$ABCD$ — квадрат зі стороною 6, $E$ — середина сторони $BC$, відрізок $AE$ перетинає діагональ $BD$ у точці $F$ (див. рисунок). Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 6], C: [6, 6], D: [6, 0], E: [3, 6], F: [2, 4] },
      labelPos: { E: "n", F: "e" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "E" },
        { t: "seg", a: "B", b: "D" },
        { t: "seg", a: "B", b: "E", ticks: 1 },
        { t: "seg", a: "E", b: "C", ticks: 1 },
        { t: "seg", a: "A", b: "D", label: "6" },
      ],
    },
    rows: [m`довжина відрізка $AE$`, m`площа трикутника $ABE$`, m`площа трикутника $ABF$`],
    options: ["6", "3√5", "9", "12", "6√2"],
    answer: ["Б", "В", "А"],
    explanation: m`1) $BE=3$, з прямокутного трикутника $ABE$: $AE=\sqrt{6^2+3^2}=\sqrt{45}=3\sqrt5$ — Б.
2) $S_{ABE}=\dfrac12\cdot6\cdot3=9$ — В.
3) $BE\parallel AD$, тому $\triangle FBE\sim\triangle FDA$ з коефіцієнтом $\dfrac{BE}{AD}=\dfrac12$, і $BF:FD=1:2$, тобто $BF=\dfrac13BD$.
Трикутники $ABF$ і $ABD$ мають спільну висоту з вершини $A$: $S_{ABF}=\dfrac13S_{ABD}=\dfrac13\cdot18=6$ — А.
Відповідь: 1 — Б, 2 — В, 3 — А.`,
  },
  {
    id: "22",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`Зовні квадрата $ABCD$ на стороні $BC$ побудовано рівносторонній трикутник $BKC$ (див. рисунок). Установіть відповідність між кутом (1–3) та його градусною мірою (А–Д).`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 4], C: [4, 4], D: [4, 0], K: [2, r3(4 + 2 * S3)] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "poly", pts: ["B", "K", "C"] },
        { t: "seg", a: "A", b: "K" },
        { t: "seg", a: "D", b: "K" },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "B", b: "K", ticks: 1 },
        { t: "seg", a: "K", b: "C", ticks: 1 },
        { t: "seg", a: "C", b: "D", ticks: 1 },
      ],
    },
    rows: [m`$\angle ABK$`, m`$\angle BAK$`, m`$\angle AKD$`],
    options: ["15°", "30°", "75°", "150°", "120°"],
    answer: ["Г", "А", "Б"],
    explanation: m`1) $\angle ABK=\angle ABC+\angle CBK=90°+60°=150°$ — Г.
2) $AB=BC=BK$, тож трикутник $ABK$ рівнобедрений: $\angle BAK=\angle BKA=\dfrac{180°-150°}{2}=15°$ — А.
3) Аналогічно $\angle CKD=15°$. Тоді $\angle AKD=\angle BKC-\angle BKA-\angle CKD=60°-15°-15°=30°$ — Б.
Відповідь: 1 — Г, 2 — А, 3 — Б.`,
  },
  {
    id: "23",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`У паралелограмі $ABCD$ $\angle BAD=70°$, бісектриса кута $A$ перетинає сторону $BC$ у точці $K$ (див. рисунок). Установіть відповідність між кутом (1–3) та його градусною мірою (А–Д).`,
    figure: (() => {
      const B = pol(4, 70);
      return {
        kind: "scene",
        points: { A: [0, 0], B, C: add(B, [9, 0]), D: [9, 0], K: add(B, [4, 0]) },
        labelPos: { K: "n" },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "A", b: "K" },
          { t: "angle", at: "A", from: "D", to: "K" },
          { t: "angle", at: "A", from: "K", to: "B" },
        ],
      };
    })(),
    rows: [m`$\angle ABC$`, m`$\angle AKB$`, m`$\angle AKC$`],
    options: ["35°", "70°", "110°", "145°", "55°"],
    answer: ["В", "А", "Г"],
    explanation: m`1) Кути паралелограма, прилеглі до сторони $AB$, у сумі $180°$: $\angle ABC=180°-70°=110°$ — В.
2) $\angle KAD=70°:2=35°$, а $\angle AKB=\angle KAD$ як різносторонні при $BC\parallel AD$ і січній $AK$: $35°$ — А.
3) $\angle AKC$ суміжний з $\angle AKB$: $180°-35°=145°$ — Г.
Відповідь: 1 — В, 2 — А, 3 — Г.`,
  },
  {
    id: "24",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`У прямокутнику $ABCD$ $AB=6$, $AD=8$, $O$ — точка перетину діагоналей, $M$ — середина сторони $AD$ (див. рисунок). Установіть відповідність між відрізком (1–3) та його довжиною (А–Д).`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 6], C: [8, 6], D: [8, 0], O: [4, 3], M: [4, 0] },
      labelPos: { O: "n", M: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "C" },
        { t: "seg", a: "B", b: "D" },
        { t: "seg", a: "O", b: "M", dash: true },
        { t: "seg", a: "B", b: "M", dash: true },
        { t: "seg", a: "A", b: "B", label: "6" },
        { t: "text", at: [4, -0.9], text: "AD = 8" },
        { t: "seg", a: "A", b: "M", ticks: 1 },
        { t: "seg", a: "M", b: "D", ticks: 1 },
      ],
    },
    rows: [m`$AC$`, m`$OM$`, m`$BM$`],
    options: ["3", "2√13", "5", "10", "4"],
    answer: ["Г", "А", "Б"],
    explanation: m`1) $AC=\sqrt{6^2+8^2}=10$ — Г.
2) $OM$ — середня лінія трикутника $ACD$ (сполучає середини $AC$ і $AD$): $OM=\dfrac{CD}{2}=3$ — А.
3) $AM=4$, з прямокутного трикутника $ABM$: $BM=\sqrt{6^2+4^2}=\sqrt{52}=2\sqrt{13}$ — Б. ($5$ — це $OA$.)
Відповідь: 1 — Г, 2 — А, 3 — Б.`,
  },
  {
    id: "25",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`На папері в клітинку зі стороною клітинки 1 см зображено трикутник $KLM$, паралелограм $PQRS$ і трапецію $TUVW$ (див. рисунок). Установіть відповідність між фігурою (1–3) та її площею в см² (А–Д).`,
    figure: {
      kind: "scene",
      // Shifted away from the origin so that only the squared paper (no axes) is in view.
      view: [20.5, 20.5, 31.5, 27.5],
      axes: { x: [0, 32], y: [0, 28], grid: true, numbers: false },
      points: { K: [21, 21], L: [25, 21], M: [23, 24], P: [27, 21], Q: [30, 21], R: [31, 24], S: [28, 24], T: [21, 25], U: [28, 25], V: [26, 27], W: [23, 27] },
      labelPos: { K: "sw", L: "se", M: "n", P: "sw", Q: "se", R: "ne", S: "nw", T: "sw", U: "se", V: "ne", W: "nw" },
      items: [
        { t: "poly", pts: ["K", "L", "M"], fill: true },
        { t: "poly", pts: ["P", "Q", "R", "S"], fill: true },
        { t: "poly", pts: ["T", "U", "V", "W"], fill: true },
      ],
      height: 240,
    },
    rows: [m`трикутник $KLM$`, m`паралелограм $PQRS$`, m`трапеція $TUVW$`],
    options: ["9", "6", "12", "10", "7,5"],
    answer: ["Б", "А", "Г"],
    explanation: m`1) Основа $KL=4$, висота з вершини $M$ — 3 клітинки: $S=\dfrac12\cdot4\cdot3=6$ — Б.
2) Основа $PQ=3$, висота 3: $S=3\cdot3=9$ — А.
3) Основи $TU=7$ і $WV=3$, висота 2: $S=\dfrac{7+3}{2}\cdot2=10$ — Г.
Відповідь: 1 — Б, 2 — А, 3 — Г.`,
  },
];

export default tasks;
