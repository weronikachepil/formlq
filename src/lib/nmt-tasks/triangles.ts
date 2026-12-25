import type { Pt2 } from "@/lib/figures/types";
import type { NmtTask } from "./types";

const m = String.raw;

// Coordinates are computed from the data, so every figure is to scale.
const RAD = Math.PI / 180;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const pt = (x: number, y: number): Pt2 => [r3(x), r3(y)];
/** Point at distance `len` from `o` in direction `deg`. */
const pol = (len: number, deg: number, o: Pt2 = [0, 0]): Pt2 => pt(o[0] + len * Math.cos(deg * RAD), o[1] + len * Math.sin(deg * RAD));
/** Vertex C above AB (A left of B on the x-axis-ish) with ∠A = a, ∠B = b. */
const apex = (A: Pt2, B: Pt2, a: number, b: number): Pt2 => {
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ac = (d * Math.sin(b * RAD)) / Math.sin((180 - a - b) * RAD);
  const base = (Math.atan2(B[1] - A[1], B[0] - A[0]) * 180) / Math.PI;
  return pol(ac, base + a, A);
};
/** Foot of the perpendicular from P to line AB. */
const foot = (P: Pt2, A: Pt2, B: Pt2): Pt2 => {
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / (dx * dx + dy * dy);
  return pt(A[0] + t * dx, A[1] + t * dy);
};
const lerp = (A: Pt2, B: Pt2, t: number): Pt2 => pt(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t);
const S3 = Math.sqrt(3);

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`У трикутнику $ABC$ $\angle A=48°$, $\angle B=67°$ (див. рисунок). Визначте градусну міру кута $C$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [6, 0], C: apex([0, 0], [6, 0], 48, 67) },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "angle", at: "A", from: "B", to: "C", label: "48°" },
        { t: "angle", at: "B", from: "A", to: "C", label: "67°" },
        { t: "angle", at: "C", from: "A", to: "B", label: "?", accent: true },
      ],
    },
    options: ["75°", "55°", "65°", "115°", "67°"],
    answer: "В",
    explanation: m`Сума кутів трикутника $180°$.
$\angle C=180°-48°-67°=65°$.
Відповідь: В.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`У рівнобедреному трикутнику $ABC$ $AB=BC$, кут $B$ на $30°$ більший за кут $A$ (див. рисунок). Визначте градусну міру кута $B$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [6, 0], B: apex([0, 0], [6, 0], 50, 50) },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "B", b: "C", ticks: 1 },
        { t: "angle", at: "A", from: "C", to: "B" },
        { t: "angle", at: "C", from: "A", to: "B" },
        { t: "angle", at: "B", from: "A", to: "C", label: "?", accent: true },
      ],
    },
    options: ["50°", "70°", "60°", "80°", "100°"],
    answer: "Г",
    explanation: m`$AB=BC$, тому кути при основі $AC$ рівні: $\angle A=\angle C=x$, а $\angle B=x+30°$.
Сума кутів: $x+x+x+30°=180°$, $3x=150°$, $x=50°$.
$\angle B=50°+30°=80°$.
($50°$ — це кут $A$, а не $B$.)
Відповідь: Г.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`Ділянка складається з прямокутника і прямокутного трикутника з катетами 12 м і 5 м (див. рисунок, розміри в метрах). Визначте периметр ділянки.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 7], C: [12, 7], D: [12, 0], E: [12, 12] },
      labelPos: { C: "e", E: "ne" },
      items: [
        { t: "poly", pts: ["A", "B", "E", "D"], fill: true },
        { t: "seg", a: "B", b: "C", dash: true, label: "12", labelPos: "s" },
        { t: "seg", a: "A", b: "B", label: "7" },
        { t: "seg", a: "C", b: "D", label: "7", labelPos: "e" },
        { t: "seg", a: "A", b: "D", label: "12" },
        { t: "seg", a: "C", b: "E", label: "5", labelPos: "e" },
        { t: "angle", at: "C", from: "B", to: "E", right: true },
      ],
    },
    options: ["44 м", "31 м", "56 м", "49 м", "38 м"],
    answer: "А",
    explanation: m`Гіпотенуза трикутника за теоремою Піфагора: $BE=\sqrt{12^2+5^2}=\sqrt{169}=13$ м.
Межа ділянки: $AB+BE+EC+CD+DA=7+13+5+7+12=44$ м.
Відрізок $BC$ — спільна сторона частин, він усередині ділянки й до периметра не входить ($56$ — якщо його додати).
Відповідь: А.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`Діагональ $AC$ прямокутника $ABCD$ дорівнює 14 і утворює зі стороною $AB$ кут $60°$ (див. рисунок). Визначте довжину сторони $AB$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [7, 0], C: [7, r3(7 * S3)], D: [0, r3(7 * S3)] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "C", label: "14" },
        { t: "angle", at: "A", from: "B", to: "C", label: "60°" },
        { t: "seg", a: "A", b: "B", accent: true, bold: true, label: "?" },
      ],
    },
    options: ["7√3", "7", "14", "7√2", "28"],
    answer: "Б",
    explanation: m`Трикутник $ABC$ прямокутний ($\angle B=90°$), $AC$ — гіпотенуза, $AB$ — катет, прилеглий до кута $60°$.
$AB=AC\cdot\cos60°=14\cdot\dfrac12=7$.
(Або: $\angle ACB=30°$, а катет проти кута $30°$ — половина гіпотенузи.)
Відповідь: Б.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 4,
    text: m`Сторону $BC$ трикутника $ABC$ продовжено за точку $C$ до точки $D$. $\angle ACD=125°$, $\angle BAC=47°$ (див. рисунок). Визначте градусну міру кута $ABC$.`,
    figure: {
      kind: "scene",
      points: { B: [0, 0], C: [6, 0], A: apex([0, 0], [6, 0], 78, 55), D: [9, 0] },
      labelPos: { C: "s", D: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "C", b: "D" },
        { t: "angle", at: "C", from: "D", to: "A", label: "125°" },
        { t: "angle", at: "A", from: "B", to: "C", label: "47°" },
        { t: "angle", at: "B", from: "C", to: "A", label: "?", accent: true },
      ],
    },
    options: ["55°", "78°", "47°", "133°", "102°"],
    answer: "Б",
    explanation: m`Зовнішній кут трикутника дорівнює сумі двох внутрішніх кутів, не суміжних із ним: $\angle ACD=\angle A+\angle B$.
$\angle B=125°-47°=78°$.
(Перевірка: $\angle ACB=180°-125°=55°$, $47°+78°+55°=180°$.)
Відповідь: Б.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 9,
    text: m`Які з наведених тверджень правильні?
- I. Прямий кут дорівнює половині розгорнутого кута.
- II. У рівносторонньому трикутнику сума будь-яких двох кутів дорівнює $120°$.
- III. У гострокутному трикутнику кожен кут більший за $60°$.`,
    options: ["лише I", "лише II", "лише I та II", "лише II та III", "I, II та III"],
    answer: "В",
    explanation: m`I — правильне: $180°:2=90°$.
II — правильне: усі кути рівностороннього трикутника по $60°$, тож $60°+60°=120°$.
III — неправильне: сума трьох кутів, більших за $60°$, перевищила б $180°$. Наприклад, трикутник з кутами $50°$, $60°$, $70°$ гострокутний.
Відповідь: В.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 9,
    text: m`У рівнобедреному трикутнику $ABC$ $AB=BC$, $BK$ — бісектриса (див. рисунок). Які з наведених тверджень правильні?
- I. $AB+BC=AC$.
- II. $BK\perp AC$.
- III. $AK=KC$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [7, 0], B: [3.5, 4.2], K: [3.5, 0] },
      labelPos: { K: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "B", b: "C", ticks: 1 },
        { t: "seg", a: "B", b: "K" },
        { t: "angle", at: "B", from: "A", to: "K" },
        { t: "angle", at: "B", from: "K", to: "C" },
      ],
    },
    options: ["лише I", "лише II", "лише I та III", "лише II та III", "I, II та III"],
    answer: "Г",
    explanation: m`I — неправильне: за нерівністю трикутника $AB+BC>AC$.
II і III — правильні: у рівнобедреному трикутнику бісектриса, проведена до основи, є також висотою і медіаною.
Відповідь: Г.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 9,
    text: m`$BM$ — медіана довільного трикутника $ABC$ (див. рисунок). Які з наведених тверджень правильні?
- I. Площі трикутників $ABM$ і $CBM$ рівні.
- II. Периметри трикутників $ABM$ і $CBM$ рівні.
- III. Медіана $BM$ ділить кут $B$ навпіл.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [8, 0], B: [2.2, 4.5], M: [4, 0] },
      labelPos: { M: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "B", b: "M" },
        { t: "seg", a: "A", b: "M", ticks: 1 },
        { t: "seg", a: "M", b: "C", ticks: 1 },
      ],
    },
    options: ["лише I", "лише II", "лише III", "лише I та II", "лише I та III"],
    answer: "А",
    explanation: m`I — правильне: у трикутників $ABM$ і $CBM$ рівні основи $AM=MC$ і спільна висота з вершини $B$.
II — неправильне: $P_{ABM}-P_{CBM}=AB-BC$, тож периметри рівні лише при $AB=BC$.
III — неправильне: кут ділить навпіл бісектриса; у довільному трикутнику медіана з нею не збігається.
Відповідь: А.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 9,
    text: m`У гострокутному трикутнику $ABC$ $\angle A<\angle B<\angle C$, $AH$ — висота (див. рисунок). Які з наведених тверджень правильні?
- I. $AB$ — найбільша сторона трикутника.
- II. Трикутник $ABC$ може бути рівнобедреним.
- III. $AH<AC$.`,
    figure: (() => {
      const B: Pt2 = [0, 0];
      const C: Pt2 = [6, 0];
      const A = apex(B, C, 62, 72);
      return {
        kind: "scene",
        points: { A, B, C, H: foot(A, B, C) },
        labelPos: { H: "s" },
        items: [
          { t: "poly", pts: ["A", "B", "C"] },
          { t: "seg", a: "A", b: "H", dash: true },
          { t: "angle", at: "H", from: "B", to: "A", right: true },
        ],
      };
    })(),
    options: ["лише I", "лише II", "лише I та II", "лише I та III", "I, II та III"],
    answer: "Г",
    explanation: m`I — правильне: проти більшого кута лежить більша сторона; найбільший кут $C$, а проти нього лежить сторона $AB$.
II — неправильне: усі три кути різні, тож і всі сторони різні.
III — правильне: $AH$ — перпендикуляр, а $AC$ — похила, проведені з точки $A$ до прямої $BC$; перпендикуляр коротший за похилу.
Відповідь: Г.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`У прямокутнику $ABCD$ на стороні $BC$ позначено точку $K$ так, що $\angle AKD=90°$, $AB=4\sqrt3$, $\angle KAD=60°$ (див. рисунок). Визначте довжину сторони $AD$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, r3(4 * S3)], C: [16, r3(4 * S3)], D: [16, 0], K: [4, r3(4 * S3)] },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "K" },
        { t: "seg", a: "K", b: "D" },
        { t: "seg", a: "A", b: "B", label: "4√3", labelPos: "e" },
        { t: "angle", at: "A", from: "D", to: "K", label: "60°" },
        { t: "angle", at: "K", from: "A", to: "D", right: true },
      ],
    },
    options: ["12", "8√3", "16", "8", "12√3"],
    answer: "В",
    explanation: m`$\angle BAK=90°-60°=30°$. У прямокутному трикутнику $ABK$ катет $AB$ прилеглий до кута $30°$: $AK=\dfrac{AB}{\cos30°}=\dfrac{4\sqrt3}{\frac{\sqrt3}{2}}=8$.
У прямокутному трикутнику $AKD$ ($\angle K=90°$) $\angle KAD=60°$, тож $\angle ADK=30°$, і катет $AK$ лежить проти кута $30°$.
$AD=2AK=16$.
Відповідь: В.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`У трикутнику $ABC$ $AB=BC$, $\angle B=120°$, $AC=12$. Точки $K$ і $M$ — середини сторін $AB$ і $AC$ відповідно (див. рисунок). Визначте площу чотирикутника $KBCM$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [12, 0], B: [6, r3(2 * S3)], K: [3, r3(S3)], M: [6, 0] },
      labelPos: { M: "s", K: "nw" },
      items: [
        { t: "poly", pts: ["K", "B", "C", "M"], fill: true, accent: true },
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "K", b: "M" },
        { t: "seg", a: "A", b: "K", ticks: 1 },
        { t: "seg", a: "K", b: "B", ticks: 1 },
        { t: "seg", a: "A", b: "M", ticks: 2 },
        { t: "seg", a: "M", b: "C", ticks: 2 },
        { t: "angle", at: "B", from: "A", to: "C", label: "120°" },
        { t: "text", at: [6, -0.9], text: "AC = 12" },
      ],
    },
    options: ["12√3", "9√3", "3√3", "6√3", "36√3"],
    answer: "Б",
    explanation: m`Кути при основі: $\angle A=\angle C=\dfrac{180°-120°}{2}=30°$. Висота $BH$ є медіаною, $AH=6$, $BH=AH\cdot\mathrm{tg}\,30°=6\cdot\dfrac{\sqrt3}{3}=2\sqrt3$.
$S_{ABC}=\dfrac12\cdot12\cdot2\sqrt3=12\sqrt3$.
$KM$ — середня лінія, $\triangle AKM\sim\triangle ABC$ з $k=\dfrac12$, тому $S_{AKM}=\dfrac14S_{ABC}=3\sqrt3$.
$S_{KBCM}=12\sqrt3-3\sqrt3=9\sqrt3$.
Відповідь: Б.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`На катеті та гіпотенузі прямокутного трикутника побудовано квадрати площами 64 м² і 289 м² (див. рисунок). Визначте радіус кола, вписаного в цей трикутник.`,
    figure: {
      kind: "scene",
      points: { C: [0, 0], A: [8, 0], B: [0, 15], _A1: [8, -8], _C1: [0, -8], _A2: [23, 8], _B2: [15, 23] },
      labelPos: { C: "w", A: "ne", B: "w" },
      items: [
        { t: "poly", pts: ["C", "A", "_A1", "_C1"], fill: true },
        { t: "poly", pts: ["A", "_A2", "_B2", "B"], fill: true },
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "angle", at: "C", from: "A", to: "B", right: true },
        { t: "text", at: [4, -4], text: "64 м²" },
        { t: "text", at: [11.5, 11.5], text: "289 м²" },
        { t: "circle", c: [3, 3], r: 3, dash: true, accent: true },
      ],
      height: 260,
    },
    options: ["6 м", "4 м", "3 м", "8,5 м", "2,5 м"],
    answer: "В",
    explanation: m`Катет $a=\sqrt{64}=8$ м, гіпотенуза $c=\sqrt{289}=17$ м.
Другий катет: $b=\sqrt{17^2-8^2}=\sqrt{225}=15$ м.
Радіус вписаного кола прямокутного трикутника: $r=\dfrac{a+b-c}{2}=\dfrac{8+15-17}{2}=3$ м.
(Перевірка: $S=\dfrac12\cdot8\cdot15=60$, $p=20$, $r=\dfrac Sp=3$.)
Відповідь: В.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`У прямокутник $ABCD$ вписано прямокутний трикутник $AKM$ ($K\in BC$, $M\in CD$, $\angle AKM=90°$). $AK=12$, $AD=7\sqrt3$, $\angle KAD=30°$ (див. рисунок). Визначте площу трикутника $AKM$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [0, 6], C: [r3(7 * S3), 6], D: [r3(7 * S3), 0], K: [r3(6 * S3), 6], M: [r3(7 * S3), 3] },
      labelPos: { K: "n", M: "e" },
      items: [
        { t: "poly", pts: ["A", "K", "M"], fill: true, accent: true },
        { t: "poly", pts: ["A", "B", "C", "D"] },
        { t: "seg", a: "A", b: "K", label: "12", labelPos: "nw" },
        { t: "seg", a: "A", b: "D", label: "7√3" },
        { t: "angle", at: "A", from: "D", to: "K", label: "30°" },
        { t: "angle", at: "K", from: "A", to: "M", right: true },
      ],
    },
    options: ["24√3", "12√3", "6√3", "36", "18√3"],
    answer: "Б",
    explanation: m`$BC\parallel AD$, тому $\angle AKB=\angle KAD=30°$ (різносторонні). З трикутника $ABK$: $BK=AK\cos30°=12\cdot\dfrac{\sqrt3}{2}=6\sqrt3$.
$KC=BC-BK=7\sqrt3-6\sqrt3=\sqrt3$.
$\angle MKC=180°-90°-30°=60°$, тож у прямокутному трикутнику $KCM$: $KM=\dfrac{KC}{\cos60°}=2\sqrt3$.
$S_{AKM}=\dfrac12\cdot AK\cdot KM=\dfrac12\cdot12\cdot2\sqrt3=12\sqrt3$.
Відповідь: Б.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    slot: 14,
    text: m`У рівнобедреному трикутнику $ABC$ $AB=BC$, $\angle B=30°$, висота $AH$, проведена до бічної сторони, дорівнює 7 (див. рисунок). Визначте площу трикутника $ABC$.`,
    figure: {
      kind: "scene",
      points: { B: [0, 0], C: [14, 0], A: pol(14, 30), H: [r3(7 * S3), 0] },
      labelPos: { H: "s", C: "se" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "A", b: "H", label: "7", labelPos: "w" },
        { t: "seg", a: "B", b: "A", ticks: 1 },
        { t: "seg", a: "B", b: "C", ticks: 1 },
        { t: "angle", at: "B", from: "C", to: "A", label: "30°" },
        { t: "angle", at: "H", from: "C", to: "A", right: true },
      ],
    },
    options: ["98", "49√3", "49", "24,5", "28"],
    answer: "В",
    explanation: m`У прямокутному трикутнику $ABH$ катет $AH$ лежить проти кута $30°$, тому $AB=2AH=14$.
$BC=AB=14$, а $AH$ — висота, проведена до сторони $BC$.
$S=\dfrac12\cdot BC\cdot AH=\dfrac12\cdot14\cdot7=49$.
(Перевірка: $\dfrac12\cdot14\cdot14\cdot\sin30°=49$.)
Відповідь: В.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 1,
    slot: 3,
    text: m`Стовпчик заввишки 3 м відкидає тінь завдовжки 2 м. Тієї самої миті дерево відкидає тінь завдовжки 10 м (див. рисунок). Визначте висоту дерева.`,
    figure: {
      kind: "scene",
      points: { _T0: [0, 0], _T1: [0, 15], _T2: [10, 0], _P0: [14, 0], _P1: [14, 3], _P2: [16, 0], _g0: [-1, 0], _g1: [17, 0] },
      items: [
        { t: "seg", a: "_g0", b: "_g1" },
        { t: "seg", a: "_T0", b: "_T1", bold: true, label: "?", labelPos: "w", accent: true },
        { t: "seg", a: "_T1", b: "_T2", dash: true },
        { t: "seg", a: "_P0", b: "_P1", bold: true, label: "3 м", labelPos: "w" },
        { t: "seg", a: "_P1", b: "_P2", dash: true },
        { t: "seg", a: "_T0", b: "_T2", label: "10 м", labelPos: "s" },
        { t: "seg", a: "_P0", b: "_P2", label: "2 м", labelPos: "s" },
      ],
    },
    options: ["15 м", "5 м", "20 м", "7,5 м", "12 м"],
    answer: "А",
    explanation: m`Сонячні промені паралельні, тож прямокутні трикутники «предмет — тінь — промінь» подібні (за двома кутами).
Відношення висоти до довжини тіні однакове: $\dfrac{h}{10}=\dfrac32$.
$h=15$ м.
Відповідь: А.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 2,
    text: m`У трикутнику $ABC$ $AB=12$, $AC=8$, $BC=15$, $AL$ — бісектриса (див. рисунок). Визначте довжину відрізка $BL$.`,
    figure: (() => {
      const ax = 305 / 30;
      return {
        kind: "scene",
        points: { B: [0, 0], C: [15, 0], A: pt(ax, Math.sqrt(144 - ax * ax)), L: [9, 0] },
        labelPos: { L: "s" },
        items: [
          { t: "poly", pts: ["A", "B", "C"] },
          { t: "seg", a: "A", b: "L" },
          { t: "seg", a: "A", b: "B", label: "12" },
          { t: "seg", a: "A", b: "C", label: "8" },
          { t: "text", at: [7.5, -1.1], text: "BC = 15" },
          { t: "angle", at: "A", from: "B", to: "L" },
          { t: "angle", at: "A", from: "L", to: "C" },
        ],
      };
    })(),
    options: ["6", "7,5", "9", "10", "8"],
    answer: "В",
    explanation: m`Бісектриса ділить протилежну сторону на відрізки, пропорційні прилеглим сторонам: $\dfrac{BL}{LC}=\dfrac{AB}{AC}=\dfrac{12}{8}=\dfrac32$.
Тоді $BL=\dfrac{3}{5}\cdot15=9$, $LC=6$.
Відповідь: В.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 2,
    text: m`У трикутнику $ABC$ $AB=5$, $AC=8$, $\angle A=60°$ (див. рисунок). Визначте довжину сторони $BC$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [8, 0], B: pol(5, 60) },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "A", b: "B", label: "5" },
        { t: "seg", a: "A", b: "C", label: "8" },
        { t: "angle", at: "A", from: "C", to: "B", label: "60°" },
        { t: "seg", a: "B", b: "C", label: "?", accent: true },
      ],
    },
    options: ["7", "√89", "√129", "13", "6"],
    answer: "А",
    explanation: m`За теоремою косинусів: $BC^2=AB^2+AC^2-2\cdot AB\cdot AC\cdot\cos60°$.
$BC^2=25+64-2\cdot5\cdot8\cdot\dfrac12=89-40=49$.
$BC=7$.
($\sqrt{129}$ — якщо взяти $\cos60°=-\dfrac12$, $\sqrt{89}$ — якщо забути останній доданок.)
Відповідь: А.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 2,
    text: m`Трикутник $ABC$ вписано в коло з центром $O$. $BC=6$, $\angle A=30°$ (див. рисунок). Визначте радіус кола.`,
    figure: {
      kind: "scene",
      points: { O: [0, 0], B: pol(6, 240), C: pol(6, 300), A: pol(6, 105) },
      labelPos: { O: "e" },
      items: [
        { t: "circle", c: "O", r: 6 },
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "B", b: "C", label: "6", labelPos: "n" },
        { t: "angle", at: "A", from: "B", to: "C", label: "30°" },
        { t: "dot", at: "O" },
      ],
    },
    options: ["3", "6", "12", "6√3", "2√3"],
    answer: "Б",
    explanation: m`За теоремою синусів $\dfrac{BC}{\sin A}=2R$.
$2R=\dfrac{6}{\sin30°}=\dfrac{6}{0{,}5}=12$, $R=6$.
($12$ — це діаметр, а не радіус.)
Відповідь: Б.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`Установіть відповідність між умовою (1–3) та площею трикутника (А–Д).`,
    rows: [
      m`у трикутнику $ABC$ $AB=6$, $BC=10$, $\angle B=150°$`,
      m`сторони трикутника дорівнюють 13, 14 і 15`,
      m`гіпотенуза прямокутного трикутника дорівнює 10, а один із катетів — 6`,
    ],
    options: ["15", "30", "24", "84", "42"],
    answer: ["А", "Г", "В"],
    explanation: m`1) $S=\dfrac12\cdot6\cdot10\cdot\sin150°=30\cdot\dfrac12=15$ — А. ($30$ — якщо забути $\frac12$.)
2) За формулою Герона: $p=21$, $S=\sqrt{21\cdot8\cdot7\cdot6}=\sqrt{7056}=84$ — Г.
3) Другий катет $\sqrt{10^2-6^2}=8$, $S=\dfrac12\cdot6\cdot8=24$ — В.
Відповідь: 1 — А, 2 — Г, 3 — В.`,
  },
  {
    id: "20",
    type: "mcq",
    difficulty: 3,
    slot: 14,
    text: m`Пряма, паралельна стороні $AC$ трикутника $ABC$, перетинає сторони $AB$ і $BC$ у точках $M$ і $N$, $BM:MA=2:3$. Площа трикутника $ABC$ дорівнює 75 (див. рисунок). Визначте площу чотирикутника $AMNC$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [10, 0], B: [3, 7], M: lerp([3, 7], [0, 0], 0.4), N: lerp([3, 7], [10, 0], 0.4) },
      labelPos: { M: "w", N: "e" },
      items: [
        { t: "poly", pts: ["A", "M", "N", "C"], fill: true, accent: true },
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "M", b: "N" },
      ],
    },
    options: ["12", "45", "63", "30", "50"],
    answer: "В",
    explanation: m`$MN\parallel AC$, тому $\triangle MBN\sim\triangle ABC$ з коефіцієнтом $k=\dfrac{BM}{BA}=\dfrac{2}{5}$.
Площі подібних трикутників відносяться як $k^2$: $S_{MBN}=\dfrac{4}{25}\cdot75=12$.
$S_{AMNC}=75-12=63$.
($30$ — якщо взяти відношення площ $k$, а не $k^2$.)
Відповідь: В.`,
  },
  {
    id: "21",
    type: "open",
    difficulty: 3,
    text: m`Висота $CH$ прямокутного трикутника $ABC$ ($\angle C=90°$) ділить гіпотенузу на відрізки $AH=9$ і $HB=16$ (див. рисунок). Знайдіть площу трикутника $ABC$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [25, 0], H: [9, 0], C: [9, 12] },
      labelPos: { H: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "C", b: "H", dash: true },
        { t: "seg", a: "A", b: "H", label: "9", labelPos: "s" },
        { t: "seg", a: "H", b: "B", label: "16", labelPos: "s" },
        { t: "angle", at: "C", from: "A", to: "B", right: true },
        { t: "angle", at: "H", from: "B", to: "C", right: true },
      ],
    },
    answer: "150",
    explanation: m`Висота, проведена до гіпотенузи, — середнє пропорційне між відрізками гіпотенузи: $CH^2=AH\cdot HB=9\cdot16=144$, $CH=12$.
(Це випливає з подібності трикутників $ACH$ і $CBH$: $\dfrac{AH}{CH}=\dfrac{CH}{HB}$.)
$AB=9+16=25$.
$S=\dfrac12\cdot AB\cdot CH=\dfrac12\cdot25\cdot12=150$.
Відповідь: 150.`,
  },
  {
    id: "22",
    type: "open",
    difficulty: 2,
    text: m`Катети прямокутного трикутника дорівнюють 7 і 24 (див. рисунок). Знайдіть довжину медіани, проведеної до гіпотенузи.`,
    figure: {
      kind: "scene",
      points: { C: [0, 0], A: [24, 0], B: [0, 7], M: [12, 3.5] },
      labelPos: { M: "ne" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "C", b: "M", accent: true },
        { t: "seg", a: "B", b: "M", ticks: 1 },
        { t: "seg", a: "M", b: "A", ticks: 1 },
        { t: "seg", a: "C", b: "B", label: "7" },
        { t: "seg", a: "C", b: "A", label: "24" },
        { t: "angle", at: "C", from: "A", to: "B", right: true },
      ],
    },
    answer: "12.5",
    explanation: m`Гіпотенуза: $AB=\sqrt{7^2+24^2}=\sqrt{625}=25$.
Середина гіпотенузи — центр описаного кола, тож медіана, проведена до гіпотенузи, дорівнює її половині.
$CM=\dfrac{25}{2}=12{,}5$.
Відповідь: 12,5.`,
  },
  {
    id: "23",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`У прямокутному трикутнику $ABC$ ($\angle C=90°$) $AC=8$, $BC=6$, $CH$ — висота, $CM$ — медіана (див. рисунок). Установіть відповідність між відрізком (1–3) та його довжиною (А–Д).`,
    figure: (() => {
      const A: Pt2 = [8, 0];
      const B: Pt2 = [0, 6];
      return {
        kind: "scene",
        points: { C: [0, 0], A, B, H: foot([0, 0], A, B), M: [4, 3] },
        labelPos: { H: "ne", M: "ne", C: "sw" },
        items: [
          { t: "poly", pts: ["A", "B", "C"] },
          { t: "seg", a: "C", b: "H", dash: true },
          { t: "seg", a: "C", b: "M" },
          { t: "seg", a: "C", b: "A", label: "8" },
          { t: "seg", a: "C", b: "B", label: "6" },
          { t: "angle", at: "C", from: "A", to: "B", right: true },
          { t: "angle", at: "H", from: "A", to: "C", right: true },
        ],
      };
    })(),
    rows: [m`$AB$`, m`$CM$`, m`$CH$`],
    options: ["4,8", "5", "10", "6,4", "3,6"],
    answer: ["В", "Б", "А"],
    explanation: m`1) $AB=\sqrt{8^2+6^2}=10$ — В.
2) Медіана до гіпотенузи дорівнює її половині: $CM=5$ — Б.
3) З двох формул площі: $\dfrac12\cdot AC\cdot BC=\dfrac12\cdot AB\cdot CH$, $CH=\dfrac{8\cdot6}{10}=4{,}8$ — А. ($6{,}4$ і $3{,}6$ — відрізки $AH$ і $BH$.)
Відповідь: 1 — В, 2 — Б, 3 — А.`,
  },
  {
    id: "24",
    type: "matching",
    difficulty: 2,
    slot: 18,
    text: m`Трикутник $ABC$ рівносторонній. На продовженні сторони $AC$ за точку $C$ позначено точку $D$ так, що $CD=CB$ (див. рисунок). Установіть відповідність між кутом (1–3) та його градусною мірою (А–Д).`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], C: [4, 0], B: [2, r3(2 * S3)], D: [8, 0] },
      labelPos: { C: "s" },
      items: [
        { t: "poly", pts: ["A", "B", "C"] },
        { t: "seg", a: "C", b: "D" },
        { t: "seg", a: "B", b: "D" },
        { t: "seg", a: "A", b: "B", ticks: 1 },
        { t: "seg", a: "B", b: "C", ticks: 1 },
        { t: "seg", a: "A", b: "C", ticks: 1 },
        { t: "seg", a: "C", b: "D", ticks: 1 },
      ],
    },
    rows: [m`$\angle BCD$`, m`$\angle CBD$`, m`$\angle ABD$`],
    options: ["30°", "60°", "90°", "120°", "150°"],
    answer: ["Г", "А", "В"],
    explanation: m`1) $\angle BCD$ суміжний з кутом $ACB=60°$: $180°-60°=120°$ — Г.
2) Трикутник $BCD$ рівнобедрений ($CB=CD$): $\angle CBD=\angle CDB=\dfrac{180°-120°}{2}=30°$ — А.
3) $\angle ABD=\angle ABC+\angle CBD=60°+30°=90°$ — В.
Відповідь: 1 — Г, 2 — А, 3 — В.`,
  },
  {
    id: "25",
    type: "matching",
    difficulty: 3,
    slot: 18,
    text: m`У прямокутнику $ABCD$ $AB=9$, $AD=12$, $BK$ — перпендикуляр, проведений з вершини $B$ до діагоналі $AC$ (див. рисунок). Установіть відповідність між відрізком (1–3) та його довжиною (А–Д).`,
    figure: (() => {
      const A: Pt2 = [0, 0];
      const C: Pt2 = [12, 9];
      return {
        kind: "scene",
        points: { A, B: [0, 9], C, D: [12, 0], K: foot([0, 9], A, C) },
        labelPos: { K: "se" },
        items: [
          { t: "poly", pts: ["A", "B", "C", "D"] },
          { t: "seg", a: "A", b: "C" },
          { t: "seg", a: "B", b: "K", dash: true },
          { t: "seg", a: "A", b: "B", label: "9" },
          { t: "seg", a: "A", b: "D", label: "12" },
          { t: "angle", at: "K", from: "C", to: "B", right: true },
        ],
      };
    })(),
    rows: [m`$AC$`, m`$BK$`, m`$AK$`],
    options: ["5,4", "9,6", "15", "7,2", "12"],
    answer: ["В", "Г", "А"],
    explanation: m`1) $AC=\sqrt{9^2+12^2}=15$ — В.
2) $S_{ABC}=\dfrac12\cdot AB\cdot BC=\dfrac12\cdot AC\cdot BK$, тож $BK=\dfrac{9\cdot12}{15}=7{,}2$ — Г.
3) З прямокутного трикутника $ABK$: $AK=\sqrt{9^2-7{,}2^2}=\sqrt{29{,}16}=5{,}4$ — А. (Або $AK=\dfrac{AB^2}{AC}=\dfrac{81}{15}$.) $9{,}6$ — це $KC$.
Відповідь: 1 — В, 2 — Г, 3 — А.`,
  },
];

export default tasks;
