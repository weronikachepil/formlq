import type { NmtTask } from "./types";
import type { Figure, LabelPos, Pt3, SceneItem } from "@/lib/figures/types";
import { ORTHO_AZ, ORTHO_EL } from "@/lib/figures/geom";

const m = String.raw;

/* ── figure helpers: convex solids with hidden edges dashed automatically ── */

type Pts = Record<string, Pt3>;
type Base = Record<string, [number, number]>;
const sub = (a: Pt3, b: Pt3): Pt3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Pt3, b: Pt3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const avg = (ps: Pt3[]): Pt3 => [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as Pt3;
const mid = (a: Pt3, b: Pt3): Pt3 => avg([a, b]);
/** Directions towards the viewer: cabinet (screen = x + 0.354y, z + 0.354y) and ortho (see Figure.tsx). */
const VIEW_CAB: Pt3 = [0.3536, -1, 0.3536];
const VIEW_ORTHO: Pt3 = [Math.cos(ORTHO_AZ) * Math.cos(ORTHO_EL), Math.sin(ORTHO_AZ) * Math.cos(ORTHO_EL), Math.sin(ORTHO_EL)];

/** Edges of a convex polyhedron given by its faces; an edge is dashed when all its faces turn away from the viewer. */
function hull(P: Pts, faces: string[][], ortho = false): SceneItem[] {
  const view = ortho ? VIEW_ORTHO : VIEW_CAB;
  const c = avg([...new Set(faces.flat())].map((n) => P[n]));
  const vis = faces.map((f) => {
    const q = f.map((n) => P[n]);
    const n: Pt3 = [0, 0, 0];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      n[0] += (a[1] - b[1]) * (a[2] + b[2]);
      n[1] += (a[2] - b[2]) * (a[0] + b[0]);
      n[2] += (a[0] - b[0]) * (a[1] + b[1]);
    });
    const s = dot(n, sub(avg(q), c)) < 0 ? -1 : 1;
    return s * dot(n, view) > 1e-9;
  });
  const edges = new Map<string, { a: string; b: string; v: boolean }>();
  faces.forEach((f, i) =>
    f.forEach((a, j) => {
      const b = f[(j + 1) % f.length];
      const k = [a, b].sort().join("|");
      const e = edges.get(k);
      if (e) e.v ||= vis[i];
      else edges.set(k, { a, b, v: vis[i] });
    }),
  );
  return [...edges.values()].map((e): SceneItem => (e.v ? { t: "seg", a: e.a, b: e.b } : { t: "seg", a: e.a, b: e.b, dash: true }));
}

type Solid = { P: Pts; faces: string[][] };
const sub1 = (n: string) => `${n}₁`;
/** Prism over a base polygon (names in order, counter-clockwise from above) of height h. */
function prism(base: Base, h: number): Solid {
  const names = Object.keys(base);
  const P: Pts = {};
  for (const n of names) {
    P[n] = [base[n][0], base[n][1], 0];
    P[sub1(n)] = [base[n][0], base[n][1], h];
  }
  const faces = [names, names.map(sub1), ...names.map((n, i) => { const k = names[(i + 1) % names.length]; return [n, k, sub1(k), sub1(n)]; })];
  return { P, faces };
}
function pyramid(base: Base, apex: Pt3, s = "S"): Solid {
  const names = Object.keys(base);
  const P: Pts = { [s]: apex };
  for (const n of names) P[n] = [base[n][0], base[n][1], 0];
  const faces = [names, ...names.map((n, i) => [s, names[(i + 1) % names.length], n])];
  return { P, faces };
}
/** Regular n-gon of side a centred at the origin, first vertex front-left, counter-clockwise from above. */
function regular(names: string[], a: number, turn = 0): Base {
  const n = names.length;
  const R = a / (2 * Math.sin(Math.PI / n));
  const start = -90 - 180 / n + turn;
  return Object.fromEntries(names.map((nm, i) => {
    const t = ((start + (360 * i) / n) * Math.PI) / 180;
    return [nm, [R * Math.cos(t), R * Math.sin(t)]];
  }));
}
/** Rectangle a × b (AB = a along x, AD = b in depth). */
const rect = (a: number, b: number): Base => ({ A: [0, 0], B: [a, 0], C: [a, b], D: [0, b] });
/** Square of side a centred at the origin. */
const square = (a: number): Base => ({ A: [-a / 2, -a / 2], B: [a / 2, -a / 2], C: [a / 2, a / 2], D: [-a / 2, a / 2] });

function solid(
  s: Solid,
  extra: SceneItem[] = [],
  o: { more?: Pts; labelPos?: Record<string, LabelPos>; height?: number; before?: SceneItem[]; ortho?: boolean } = {},
): Figure {
  return {
    kind: "scene",
    space: true,
    projection: o.ortho ? "ortho" : undefined,
    points: { ...s.P, ...o.more },
    labelPos: o.labelPos,
    items: [...(o.before ?? []), ...hull(s.P, s.faces, o.ortho), ...extra],
    height: o.height,
  };
}

/** A base given in screen-aligned coordinates (u to the right, v away from the viewer), turned for the ortho view. */
function orthoBase(local: Base, turnDeg = 0): Base {
  const az = ORTHO_AZ + (turnDeg * Math.PI) / 180;
  const r = [-Math.sin(az), Math.cos(az)];
  const b = [-Math.cos(az), -Math.sin(az)];
  return Object.fromEntries(Object.entries(local).map(([n, [u, v]]) => [n, [u * r[0] + v * b[0], u * r[1] + v * b[1]]]));
}

const HEX = ["A", "B", "C", "D", "E", "F"];
const HEX_LABELS: Record<string, LabelPos> = { "A₁": "n", "F₁": "nw", F: "w", A: "sw" };

/** Regular quadrilateral pyramid SABCD (side a, height h) with its height SO. */
function quadPyramid(a: number, h: number, extra: SceneItem[] = [], more: Pts = {}, labelPos: Record<string, LabelPos> = {}): Figure {
  const s = pyramid(square(a), [0, 0, h]);
  return solid(s, [{ t: "seg", a: "S", b: "O", dash: true }, ...extra], { more: { O: [0, 0, 0], ...more }, labelPos: { O: "e", ...labelPos } });
}

/* ── tasks ── */

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Скільки ребер має шестикутна призма?`,
    figure: solid(prism(regular(HEX, 3), 5), [], { height: 220, labelPos: HEX_LABELS }),
    options: ["6", "8", "12", "18", "24"],
    answer: "Г",
    explanation: m`У $n$-кутної призми $3n$ ребер: по $n$ ребер у кожній з двох основ і $n$ бічних ребер.
- Для $n=6$: $6+6+6=18$.
12 — лише ребра основ, 6 — лише бічні ребра.
Відповідь: Г.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Скільки граней має п'ятикутна піраміда?`,
    figure: solid(pyramid(regular(["A", "B", "C", "D", "E"], 4), [0, 0, 5.5])),
    options: ["5", "6", "7", "10", "11"],
    answer: "Б",
    explanation: m`У $n$-кутної піраміди $n$ бічних граней-трикутників і одна основа: всього $n+1$ граней.
- Для $n=5$: $5+1=6$.
5 — лише бічні грані (основу забули), 10 — кількість ребер.
Відповідь: Б.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Многогранник має 10 ребер і лише одну основу. Який це многогранник?`,
    options: ["п'ятикутна призма", "п'ятикутна піраміда", "десятикутна піраміда", "чотирикутна призма", "шестикутна піраміда"],
    answer: "Б",
    explanation: m`Многогранник з однією основою — піраміда. У $n$-кутної піраміди $2n$ ребер ($n$ в основі й $n$ бічних).
- $2n=10$, тому $n=5$ — п'ятикутна піраміда.
- Перевірка: десятикутна піраміда має 20 ребер, шестикутна — 12; призми мають дві основи.
Відповідь: Б.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`$SM$ — апофема правильної шестикутної піраміди $SABCDEF$. Скільки всього апофем можна провести в цій піраміді?`,
    figure: (() => {
      const s = pyramid(regular(HEX, 3), [0, 0, 6]);
      const M = mid(s.P.A, s.P.B);
      return solid(s, [{ t: "seg", a: "S", b: "M", accent: true }, { t: "angle", at: "M", from: "S", to: "B", right: true }], { more: { M }, labelPos: { M: "s", A: "sw" } });
    })(),
    options: ["1", "3", "6", "7", "12"],
    answer: "В",
    explanation: m`Апофема — висота бічної грані правильної піраміди, проведена з вершини $S$. У кожній бічній грані вона одна.
- Шестикутна піраміда має 6 бічних граней, тож апофем 6.
7 — кількість усіх граней (з основою), 12 — кількість ребер.
Відповідь: В.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Ребро куба $ABCDA_1B_1C_1D_1$ дорівнює 5. Знайдіть довжину діагоналі куба $AC_1$.`,
    figure: solid(prism(rect(5, 5), 5), [{ t: "seg", a: "A", b: "C₁", accent: true, dash: true }, { t: "seg", a: "A", b: "B", label: "5", labelPos: "s" }]),
    options: [m`$5\sqrt2$`, m`$5\sqrt3$`, "15", "10", "25"],
    answer: "Б",
    explanation: m`Діагональ куба з ребром $a$: $d^2=a^2+a^2+a^2=3a^2$, тобто $d=a\sqrt3$.
- $AC_1=5\sqrt3$.
$5\sqrt2$ — це діагональ грані, а не куба.
Відповідь: Б.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Виміри прямокутного паралелепіпеда дорівнюють 3, 4 і 12. Знайдіть довжину його діагоналі.`,
    figure: solid(prism(rect(12, 4), 3), [
      { t: "seg", a: "A", b: "C₁", accent: true, dash: true },
      { t: "seg", a: "A", b: "B", label: "12", labelPos: "s" }, { t: "seg", a: "B", b: "C", label: "4", labelPos: "se" }, { t: "seg", a: "A", b: "A₁", label: "3", labelPos: "w" },
    ], { height: 170 }),
    options: ["13", "19", "12", m`$\sqrt{19}$`, "5"],
    answer: "А",
    explanation: m`Квадрат діагоналі прямокутного паралелепіпеда дорівнює сумі квадратів трьох його вимірів:
- $d^2=3^2+4^2+12^2=9+16+144=169$;
- $d=13$.
19 — сума вимірів, 5 — діагональ основи $3\times4$.
Відповідь: А.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Сторона основи правильної чотирикутної піраміди дорівнює 6, а висота — 4. Знайдіть об'єм піраміди.`,
    figure: quadPyramid(6, 4, [{ t: "seg", a: "A", b: "B", label: "6", labelPos: "s" }, { t: "text", at: [0, 0, 2], text: "4", pos: "w" }, { t: "angle", at: "O", from: "S", to: "B", right: true }, { t: "seg", a: "O", b: "B", dash: true }]),
    options: ["48", "144", "72", "24", "96"],
    answer: "А",
    explanation: m`В основі правильної чотирикутної піраміди — квадрат: $S_\text{осн}=6^2=36$.
- $V=\dfrac13S_\text{осн}H=\dfrac13\cdot36\cdot4=48$.
144 — це $S_\text{осн}H$ без множника $\dfrac13$.
Відповідь: А.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Сторона основи правильної чотирикутної піраміди дорівнює 6, а апофема — 5. Знайдіть площу **повної** поверхні піраміди.`,
    figure: (() => {
      const s = pyramid(square(6), [0, 0, 4]);
      return solid(s, [{ t: "seg", a: "S", b: "M", label: "5", labelPos: "e", accent: true }, { t: "angle", at: "M", from: "S", to: "B", right: true }, { t: "seg", a: "B", b: "C", label: "6", labelPos: "se" }], { more: { M: mid(s.P.A, s.P.B) }, labelPos: { M: "s" } });
    })(),
    options: ["60", "96", "120", "156", "132"],
    answer: "Б",
    explanation: m`Бічна поверхня правильної піраміди: $S_\text{б}=\dfrac12P_\text{осн}m$.
- $P_\text{осн}=4\cdot6=24$, $S_\text{б}=\dfrac12\cdot24\cdot5=60$.
- $S_\text{осн}=6^2=36$.
- $S_\text{повн}=S_\text{б}+S_\text{осн}=60+36=96$.
60 — лише бічна поверхня.
Відповідь: Б.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Сторона основи правильної чотирикутної піраміди дорівнює 8, а висота — 3. Знайдіть площу бічної поверхні піраміди.`,
    figure: (() => {
      const s = pyramid(square(8), [0, 0, 3]);
      return solid(s, [
        { t: "seg", a: "S", b: "O", dash: true }, { t: "text", at: [0, 0, 2.3], text: "3", pos: "e" }, { t: "seg", a: "O", b: "M", dash: true }, { t: "seg", a: "S", b: "M", accent: true },
        { t: "angle", at: "O", from: "S", to: "M", right: true }, { t: "seg", a: "A", b: "B", label: "8", labelPos: "s" },
      ], { more: { O: [0, 0, 0], M: mid(s.P.A, s.P.B) }, labelPos: { O: "ne", M: "s" } });
    })(),
    options: ["48", "80", "96", "64", "120"],
    answer: "Б",
    explanation: m`Знайдемо апофему $SM$ ($M$ — середина $AB$). Трикутник $SOM$ прямокутний, $OM$ — половина сторони квадрата (радіус вписаного кола).
- $OM=\dfrac82=4$, $SM=\sqrt{SO^2+OM^2}=\sqrt{9+16}=5$.
- $S_\text{б}=\dfrac12P_\text{осн}\cdot SM=\dfrac12\cdot32\cdot5=80$.
Відповідь: Б.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Сторона основи правильної трикутної призми дорівнює 4, а бічне ребро — 5. Знайдіть об'єм призми.`,
    figure: solid(prism(regular(["A", "B", "C"], 4), 5), [{ t: "seg", a: "A", b: "B", label: "4", labelPos: "s" }, { t: "seg", a: "B", b: "B₁", label: "5", labelPos: "e" }]),
    options: [m`$20\sqrt3$`, "80", "60", "20", m`$40\sqrt3$`],
    answer: "А",
    explanation: m`В основі — правильний трикутник: $S_\text{осн}=\dfrac{a^2\sqrt3}{4}=\dfrac{16\sqrt3}{4}=4\sqrt3$.
- Призма пряма, тому висота дорівнює бічному ребру: $H=5$.
- $V=S_\text{осн}H=4\sqrt3\cdot5=20\sqrt3$.
Відповідь: А.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Сторона основи правильної шестикутної призми дорівнює 2, а бічне ребро — 5. Знайдіть об'єм призми.`,
    figure: solid(prism(regular(HEX, 2), 5), [{ t: "seg", a: "A", b: "B", label: "2", labelPos: "s" }, { t: "seg", a: "B", b: "B₁", label: "5", labelPos: "e" }], { labelPos: HEX_LABELS }),
    options: [m`$30\sqrt3$`, "60", m`$15\sqrt3$`, m`$60\sqrt3$`, m`$10\sqrt3$`],
    answer: "А",
    explanation: m`Правильний шестикутник складається з шести правильних трикутників зі стороною $a$:
- $S_\text{осн}=6\cdot\dfrac{a^2\sqrt3}{4}=6\cdot\dfrac{4\sqrt3}{4}=6\sqrt3$.
- $V=S_\text{осн}H=6\sqrt3\cdot5=30\sqrt3$.
60 — площа бічної поверхні $6\cdot2\cdot5$.
Відповідь: А.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Ребро куба $ABCDA_1B_1C_1D_1$ дорівнює 4. Знайдіть площу діагонального перерізу $AA_1C_1C$.`,
    figure: solid(prism(rect(4, 4), 4), [{ t: "seg", a: "A₁", b: "C₁", accent: true }, { t: "seg", a: "A", b: "B", label: "4", labelPos: "s" }], {
      before: [{ t: "poly", pts: ["A", "C", "C₁", "A₁"], fill: true, accent: true, dash: true }],
    }),
    options: ["16", m`$16\sqrt2$`, "32", m`$8\sqrt2$`, m`$16\sqrt3$`],
    answer: "Б",
    explanation: m`Діагональний переріз — прямокутник зі сторонами $AC$ (діагональ основи) і $AA_1$ (ребро).
- $AC=4\sqrt2$, $AA_1=4$.
- $S=4\sqrt2\cdot4=16\sqrt2$.
16 — площа грані, а не перерізу.
Відповідь: Б.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Основою прямокутного паралелепіпеда $ABCDA_1B_1C_1D_1$ є прямокутник зі сторонами $AB=8$ і $AD=6$. Діагональ паралелепіпеда $B_1D$ утворює з площиною основи кут $45^\circ$. Знайдіть об'єм паралелепіпеда.`,
    figure: solid(prism(rect(8, 6), 10), [
      { t: "seg", a: "B₁", b: "D", dash: true, accent: true }, { t: "seg", a: "B", b: "D", dash: true },
      { t: "angle", at: "D", from: "B", to: "B₁", label: "45°" },
      { t: "seg", a: "A", b: "B", label: "8", labelPos: "s" }, { t: "seg", a: "B", b: "C", label: "6", labelPos: "se" },
    ], { height: 250 }),
    options: ["480", "240", "600", "800", "288"],
    answer: "А",
    explanation: m`$BB_1\perp(ABCD)$, тому $BD$ — проєкція діагоналі $B_1D$, і $\angle B_1DB=45^\circ$.
- $BD=\sqrt{8^2+6^2}=10$.
- Трикутник $B_1BD$ прямокутний і рівнобедрений: $BB_1=BD=10$.
- $V=8\cdot6\cdot10=480$.
Відповідь: А.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Ребро куба $ABCDA_1B_1C_1D_1$ дорівнює 6. Знайдіть площу перерізу куба площиною, що проходить через вершини $A$, $C$ і $B_1$.`,
    figure: solid(prism(rect(6, 6), 6), [{ t: "seg", a: "A", b: "B₁", accent: true }, { t: "seg", a: "B₁", b: "C", accent: true }, { t: "seg", a: "A", b: "B", label: "6", labelPos: "s" }], {
      before: [{ t: "poly", pts: ["A", "C", "B₁"], fill: true, accent: true, dash: true }],
    }),
    options: [m`$18\sqrt3$`, "36", m`$36\sqrt3$`, m`$9\sqrt3$`, m`$18\sqrt2$`],
    answer: "А",
    explanation: m`Переріз — трикутник $ACB_1$. Його сторони — діагоналі рівних квадратів-граней, тож він рівносторонній.
- Сторона: $a\sqrt2=6\sqrt2$.
- $S=\dfrac{(6\sqrt2)^2\sqrt3}{4}=\dfrac{72\sqrt3}{4}=18\sqrt3$.
Відповідь: А.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Сторона основи правильної чотирикутної піраміди дорівнює $6\sqrt2$, а бічне ребро — 10. Знайдіть об'єм піраміди.`,
    figure: quadPyramid(6 * Math.SQRT2, 8, [
      { t: "seg", a: "S", b: "C", label: "10", labelPos: "e" }, { t: "seg", a: "A", b: "B", label: "6√2", labelPos: "s" },
      { t: "seg", a: "O", b: "C", dash: true }, { t: "angle", at: "O", from: "S", to: "C", right: true },
    ], {}, { O: "w" }),
    options: ["192", "576", "96", "240", "288"],
    answer: "А",
    explanation: m`Вершина правильної піраміди проєктується в центр $O$ квадрата. $OC$ — половина діагоналі квадрата.
- Діагональ: $6\sqrt2\cdot\sqrt2=12$, тому $OC=6$.
- З прямокутного трикутника $SOC$: $SO=\sqrt{10^2-6^2}=8$.
- $S_\text{осн}=(6\sqrt2)^2=72$, $V=\dfrac13\cdot72\cdot8=192$.
576 — без множника $\dfrac13$.
Відповідь: А.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Сторона основи правильної чотирикутної піраміди дорівнює 6, а бічна грань нахилена до площини основи під кутом $60^\circ$. Знайдіть площу бічної поверхні піраміди.`,
    figure: (() => {
      const s = pyramid(square(6), [0, 0, 3 * Math.sqrt(3)]);
      return solid(s, [
        { t: "seg", a: "S", b: "O", dash: true }, { t: "seg", a: "O", b: "M", dash: true }, { t: "seg", a: "S", b: "M" },
        { t: "angle", at: "M", from: "O", to: "S", label: "60°", accent: true },
        { t: "seg", a: "A", b: "B", label: "6", labelPos: "s" },
      ], { more: { O: [0, 0, 0], M: mid(s.P.A, s.P.B) }, labelPos: { O: "ne", M: "s" } });
    })(),
    options: ["72", "36", m`$36\sqrt3$`, m`$72\sqrt3$`, "108"],
    answer: "А",
    explanation: m`Нехай $M$ — середина $AB$. Тоді $OM\perp AB$ і $SM\perp AB$, тому $\angle SMO=60^\circ$ — кут між бічною гранню й основою.
- $OM=\dfrac62=3$ (радіус вписаного кола квадрата).
- З прямокутного трикутника $SOM$: $SM=\dfrac{OM}{\cos60^\circ}=\dfrac{3}{0{,}5}=6$ — апофема.
- $S_\text{б}=\dfrac12\cdot P\cdot SM=\dfrac12\cdot24\cdot6=72$.
Відповідь: А.`,
  },
  {
    id: "17",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між многогранником (1–3) та кількістю його елементів (А–Д).`,
    rows: ["кількість ребер трикутної призми", "кількість вершин шестикутної піраміди", "кількість граней куба"],
    options: ["5", "6", "7", "8", "9"],
    answer: ["Д", "В", "Б"],
    explanation: m`1) Трикутна призма: $3n=3\cdot3=9$ ребер (Д).
2) Шестикутна піраміда: 6 вершин основи й вершина піраміди — $6+1=7$ (В).
3) Куб — чотирикутна призма: $n+2=6$ граней (Б).
Відповідь: 1 — Д, 2 — В, 3 — Б.`,
  },
  {
    id: "18",
    type: "matching",
    difficulty: 2,
    text: m`Виміри прямокутного паралелепіпеда дорівнюють 2, 4 і 4. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: solid(prism(rect(4, 4), 2), [
      { t: "seg", a: "A", b: "B", label: "4", labelPos: "s" }, { t: "seg", a: "B", b: "C", label: "4", labelPos: "se" }, { t: "seg", a: "B", b: "B₁", label: "2", labelPos: "e" },
    ], { height: 180 }),
    rows: ["довжина діагоналі паралелепіпеда", "об'єм паралелепіпеда", "площа повної поверхні паралелепіпеда"],
    options: ["6", "32", "64", "36", "40"],
    answer: ["А", "Б", "В"],
    explanation: m`1) $d=\sqrt{2^2+4^2+4^2}=\sqrt{36}=6$ (А).
2) $V=2\cdot4\cdot4=32$ (Б).
3) $S=2(2\cdot4+4\cdot4+2\cdot4)=2(8+16+8)=64$ (В).
Відповідь: 1 — А, 2 — Б, 3 — В.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 3,
    text: m`Сторона основи правильної чотирикутної піраміди $SABCD$ дорівнює 6, а висота $SO$ — 4. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: quadPyramid(6, 4, [{ t: "seg", a: "A", b: "B", label: "6", labelPos: "s" }, { t: "text", at: [0, 0, 2], text: "4", pos: "w" }]),
    rows: ["апофема піраміди", "бічне ребро піраміди", "площа бічної поверхні піраміди"],
    options: ["5", m`$\sqrt{34}$`, "60", "48", m`$2\sqrt{13}$`],
    answer: ["А", "Б", "В"],
    explanation: m`1) Апофема $SM$ ($M$ — середина сторони): $OM=3$, $SM=\sqrt{4^2+3^2}=5$ (А).
2) Бічне ребро $SA$: $OA$ — половина діагоналі квадрата, $OA=\dfrac{6\sqrt2}{2}=3\sqrt2$, $SA=\sqrt{16+18}=\sqrt{34}$ (Б).
3) $S_\text{б}=\dfrac12\cdot24\cdot5=60$ (В).
48 — об'єм $\dfrac13\cdot36\cdot4$, $2\sqrt{13}=\sqrt{52}$ отримують, якщо взяти $OA=6$.
Відповідь: 1 — А, 2 — Б, 3 — В.`,
  },
  {
    id: "20",
    type: "open",
    difficulty: 2,
    slot: 21,
    text: m`Циліндр вписано в правильну чотирикутну призму: основи циліндра вписані в основи призми. Об'єм циліндра дорівнює $36\pi$, а висота — 4. Обчисліть площу бічної поверхні призми.`,
    figure: solid(prism(orthoBase(square(6), 30), 4), [{ t: "cylinder", c: [0, 0, 0], r: 3, h: 4 }, { t: "seg", a: "B", b: "B₁", label: "4", labelPos: "e" }], { ortho: true, labelPos: { "A₁": "sw" } }),
    answer: "96",
    explanation: m`Спільний елемент — радіус основи циліндра: коло вписане в квадрат, тому сторона квадрата $a=2r$.
- $V_\text{ц}=\pi r^2h=36\pi$, $4r^2=36$, $r=3$.
- Сторона основи призми $a=6$, периметр $P=24$, висота призми $H=4$.
- $S_\text{б}=PH=24\cdot4=96$.
Відповідь: 96.`,
  },
  {
    id: "21",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Конус описано навколо правильної чотирикутної піраміди: вони мають спільну вершину, а основа піраміди вписана в основу конуса. Твірна конуса дорівнює 10, а площа його бічної поверхні — $60\pi$. Обчисліть об'єм піраміди.`,
    figure: (() => {
      const R = 6;
      const base: Base = Object.fromEntries(["A", "B", "C", "D"].map((n, i) => [n, [R * Math.cos(((200 + 90 * i) * Math.PI) / 180), R * Math.sin(((200 + 90 * i) * Math.PI) / 180)]]));
      return solid(pyramid(base, [0, 0, 8]), [{ t: "cone", c: [0, 0, 0], r: R, h: 8 }, { t: "seg", a: "S", b: "O", dash: true }], { ortho: true, more: { O: [0, 0, 0] }, labelPos: { O: "e" } });
    })(),
    answer: "192",
    explanation: m`Конус: $S_\text{б}=\pi RL=60\pi$, $10R=60$, $R=6$; висота $H=\sqrt{L^2-R^2}=\sqrt{100-36}=8$.
- Піраміда має ту саму висоту $H=8$, а її основа — квадрат, вписаний у коло радіуса 6. Діагональ квадрата $=2R=12$.
- $S_\text{осн}=\dfrac{d^2}{2}=\dfrac{144}{2}=72$.
- $V=\dfrac13\cdot72\cdot8=192$.
Відповідь: 192.`,
  },
  {
    id: "22",
    type: "open",
    difficulty: 2,
    slot: 21,
    text: m`Основою прямої призми є ромб з діагоналями 10 і 24. Площа бічної поверхні призми дорівнює 312. Обчисліть об'єм призми.`,
    figure: solid(prism({ A: [-12, 0], B: [0, -5], C: [12, 0], D: [0, 5] }, 6), [
      { t: "seg", a: "A", b: "C", dash: true }, { t: "seg", a: "B", b: "D", dash: true },
      { t: "text", at: [-6.5, 0, 0], text: "24", pos: "n" }, { t: "text", at: [0, -2.6, 0], text: "10", pos: "e" },
    ], { labelPos: { A: "w", C: "e" } }),
    answer: "720",
    explanation: m`Діагоналі ромба перпендикулярні й діляться навпіл, тому сторона ромба:
- $a=\sqrt{5^2+12^2}=13$, периметр $P=52$.
- $S_\text{б}=PH$: $52H=312$, $H=6$.
- $S_\text{осн}=\dfrac12\cdot10\cdot24=120$.
- $V=S_\text{осн}H=120\cdot6=720$.
Відповідь: 720.`,
  },
  {
    id: "23",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Основою прямої призми є рівнобічна трапеція з основами 4 і 16. У призму вписано циліндр (його основи вписані в основи призми). Площа бічної поверхні циліндра дорівнює $40\pi$. Обчисліть площу бічної поверхні призми.`,
    figure: solid(prism(orthoBase({ A: [-8, -4], B: [8, -4], C: [2, 4], D: [-2, 4] }), 5), [
      { t: "cylinder", c: [0, 0, 0], r: 4, h: 5 },
      { t: "seg", a: "A", b: "B", label: "16", labelPos: "s" }, { t: "seg", a: "C₁", b: "D₁", label: "4", labelPos: "n" },
    ], { ortho: true }),
    answer: "200",
    explanation: m`У трапецію вписано коло, тому сума основ дорівнює сумі бічних сторін: $4+16=2c$, бічна сторона $c=10$.
- Висота трапеції: $h=\sqrt{10^2-\left(\dfrac{16-4}{2}\right)^2}=\sqrt{100-36}=8$; радіус вписаного кола $r=\dfrac h2=4$.
- Циліндр: $2\pi rH=40\pi$, $8H=40$, $H=5$ — це й висота призми.
- Периметр трапеції $P=4+16+10+10=40$, $S_\text{б}=PH=40\cdot5=200$.
Відповідь: 200.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    slot: 21,
    text: m`Правильна чотирикутна піраміда й правильна чотирикутна призма мають спільну нижню основу, а вершина піраміди — центр верхньої основи призми. Сторона основи дорівнює $6\sqrt2$, а бічне ребро піраміди — 10. Обчисліть об'єм призми.`,
    figure: (() => {
      const a = 6 * Math.SQRT2;
      const pr = prism(square(a), 8);
      const py = pyramid(square(a), [0, 0, 8]);
      return {
        kind: "scene",
        space: true,
        points: { ...pr.P, S: [0, 0, 8] },
        labelPos: { S: "n" },
        items: [...hull(pr.P, pr.faces), ...hull(py.P, py.faces).filter((it) => it.t === "seg" && (it.a === "S" || it.b === "S")), { t: "seg", a: "S", b: "C", label: "10", labelPos: "e" }, { t: "seg", a: "A", b: "B", label: "6√2", labelPos: "s" }],
      } satisfies Figure;
    })(),
    answer: "576",
    explanation: m`Висота піраміди дорівнює висоті призми. Знайдемо її з піраміди.
- Діагональ квадрата: $6\sqrt2\cdot\sqrt2=12$; вершина проєктується в центр, тож відстань від центра до вершини основи $R=6$.
- $H=\sqrt{10^2-6^2}=8$.
- $S_\text{осн}=(6\sqrt2)^2=72$, $V_\text{призми}=72\cdot8=576$.
Відповідь: 576.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 1,
    slot: 21,
    text: m`Діагональ куба дорівнює $6\sqrt3$. Обчисліть площу повної поверхні куба.`,
    figure: solid(prism(rect(6, 6), 6), [{ t: "seg", a: "A", b: "C₁", accent: true, dash: true, label: "6√3", labelPos: "n" }]),
    answer: "216",
    explanation: m`Діагональ куба з ребром $a$ дорівнює $a\sqrt3$.
- $a\sqrt3=6\sqrt3$, тож $a=6$.
- $S_\text{повн}=6a^2=6\cdot36=216$.
Відповідь: 216.`,
  },
];

export default tasks;
