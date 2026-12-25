import type { NmtTask } from "./types";
import type { Figure, LabelPos, Pt3, SceneItem } from "@/lib/figures/types";

const m = String.raw;

/* ── figure helpers: convex solids with hidden edges dashed automatically ── */

type Pts = Record<string, Pt3>;
const sub = (a: Pt3, b: Pt3): Pt3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Pt3, b: Pt3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const avg = (ps: Pt3[]): Pt3 => [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as Pt3;
/** Direction towards the viewer of the cabinet projection (screen = x + 0.354y, z + 0.354y). */
const VIEW: Pt3 = [0.3536, -1, 0.3536];

/** Edges of a convex polyhedron given by its faces; an edge is dashed when all its faces turn away from the viewer. */
function hull(P: Pts, faces: string[][]): SceneItem[] {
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
    return s * dot(n, VIEW) > 1e-9;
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

const sub1 = (n: string) => `${n}₁`;
/** Prism over a base polygon (names in order, counter-clockwise from above) of height h. */
function prism(base: Record<string, [number, number]>, h: number): { P: Pts; faces: string[][] } {
  const names = Object.keys(base);
  const P: Pts = {};
  for (const n of names) {
    P[n] = [base[n][0], base[n][1], 0];
    P[sub1(n)] = [base[n][0], base[n][1], h];
  }
  const faces = [names, names.map(sub1), ...names.map((n, i) => { const k = names[(i + 1) % names.length]; return [n, k, sub1(k), sub1(n)]; })];
  return { P, faces };
}
function pyramid(base: Record<string, [number, number]>, apex: Pt3, s = "S"): { P: Pts; faces: string[][] } {
  const names = Object.keys(base);
  const P: Pts = { [s]: apex };
  for (const n of names) P[n] = [base[n][0], base[n][1], 0];
  const faces = [names, ...names.map((n, i) => [s, names[(i + 1) % names.length], n])];
  return { P, faces };
}
/** Regular n-gon of side a centred at the origin, first vertex front-left, counter-clockwise from above. */
function regular(names: string[], a: number): Record<string, [number, number]> {
  const n = names.length;
  const R = a / (2 * Math.sin(Math.PI / n));
  const start = -90 - 180 / n;
  return Object.fromEntries(names.map((nm, i) => {
    const t = ((start + (360 * i) / n) * Math.PI) / 180;
    return [nm, [R * Math.cos(t), R * Math.sin(t)]];
  }));
}
const cubeBase = (a: number) => ({ A: [0, 0] as [number, number], B: [a, 0] as [number, number], C: [a, a] as [number, number], D: [0, a] as [number, number] });

function solid(
  s: { P: Pts; faces: string[][] },
  extra: SceneItem[] = [],
  o: { more?: Pts; labelPos?: Record<string, LabelPos>; height?: number; before?: SceneItem[] } = {},
): Figure {
  return {
    kind: "scene",
    space: true,
    points: { ...s.P, ...o.more },
    labelPos: o.labelPos,
    items: [...(o.before ?? []), ...hull(s.P, s.faces), ...extra],
    height: o.height,
  };
}

const cube = prism(cubeBase(4), 4);
const HEX = ["A", "B", "C", "D", "E", "F"];
const HEX_LABELS: Record<string, LabelPos> = { "A₁": "n", "F₁": "nw", F: "w", A: "sw" };
const TET: Record<string, [number, number]> = { A: [0, 2], B: [3.5, 0], C: [7, 2.5] };

/** A plane drawn as a parallelogram, with a perpendicular from P to A and obliques. */
function plane(P: Pts, x0: number, x1: number, y0: number, y1: number, extra: SceneItem[], labelPos?: Record<string, LabelPos>): Figure {
  return {
    kind: "scene",
    space: true,
    points: { ...P, _p1: [x0, y0, 0], _p2: [x1, y0, 0], _p3: [x1, y1, 0], _p4: [x0, y1, 0] },
    labelPos,
    items: [{ t: "poly", pts: ["_p1", "_p2", "_p3", "_p4"], fill: true }, { t: "text", at: [x1 - 0.8, y1 - 1.2, 0], text: "α", pos: "w" }, ...extra],
  };
}

/* ── tasks ── */

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Яка з прямих **мимобіжна** з прямою $AB$?`,
    figure: solid(cube, [{ t: "seg", a: "A", b: "B", accent: true, bold: true }]),
    options: [m`$DC$`, m`$A_1B_1$`, m`$CC_1$`, m`$AD$`, m`$BB_1$`],
    answer: "В",
    explanation: m`Мимобіжні прямі не перетинаються й не паралельні.
- $DC\parallel AB$ і $A_1B_1\parallel AB$ (протилежні сторони квадратів-граней) — паралельні.
- $AD$ і $BB_1$ мають з $AB$ спільні точки $A$ і $B$ — перетинаються.
- $CC_1$ перетинає площину $ABCD$ у точці $C$, яка не лежить на прямій $AB$, тому за ознакою $CC_1$ і $AB$ мимобіжні.
Відповідь: В.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Скільки ребер куба, відмінних від $AA_1$, паралельні прямій $AA_1$?`,
    figure: solid(cube, [{ t: "seg", a: "A", b: "A₁", accent: true, bold: true }]),
    options: ["1", "2", "3", "4", "7"],
    answer: "В",
    explanation: m`Пряма $AA_1$ — бічне ребро куба, перпендикулярне до основ.
- Їй паралельні інші бічні ребра: $BB_1$, $CC_1$, $DD_1$.
- Ребра основ лежать у площинах, перпендикулярних до $AA_1$, тож паралельними бути не можуть.
Отже, таких ребер 3.
Відповідь: В.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Скільки існує прямих, що проходять через дві вершини куба й паралельні прямій $A_1D$?`,
    figure: solid(cube, [{ t: "seg", a: "A₁", b: "D", accent: true, dash: true }]),
    options: ["жодної", "одна", "дві", "три", "чотири"],
    answer: "Б",
    explanation: m`$A_1D$ — діагональ грані $AA_1D_1D$.
- Паралельна їй пряма має бути діагоналлю грані, паралельної до $AA_1D_1D$, тобто грані $BB_1C_1C$, і йти в тому самому напрямку.
- У грані $BB_1C_1C$ це діагональ $B_1C$ (друга діагональ $BC_1$ — «навхрест»).
- Діагональ $AD_1$ тієї самої грані перетинає $A_1D$, а ребра й діагоналі куба мають інші напрямки.
Отже, пряма одна — $B_1C$.
Відповідь: Б.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Задано правильну трикутну призму $ABCA_1B_1C_1$. Скільки ребер призми лежать на прямих, **мимобіжних** із прямою $AB_1$?`,
    figure: solid(prism(regular(["A", "B", "C"], 5), 5), [{ t: "seg", a: "A", b: "B₁", accent: true, bold: true }]),
    options: ["2", "3", "4", "5", "6"],
    answer: "Б",
    explanation: m`Призма має 9 ребер. Відкидаємо ті, що мають спільну точку з $AB_1$.
- З точки $A$ виходять $AB$, $AC$, $AA_1$; з точки $B_1$ — $B_1A_1$, $B_1C_1$, $B_1B$. Це 6 ребер, вони перетинають $AB_1$.
- Залишаються $BC$, $CC_1$, $A_1C_1$. Жодне з них не паралельне $AB_1$ і не має з нею спільних точок (вони перетинають площину $ABB_1A_1$ поза прямою $AB_1$ або паралельні цій площині).
Отже, мимобіжних ребер 3.
Відповідь: Б.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`$SO$ — висота правильної шестикутної піраміди $SABCDEF$. Скільки існує прямих, що проходять через дві вершини **основи** піраміди й перпендикулярні до прямої $SO$?`,
    figure: (() => {
      const s = pyramid(regular(HEX, 3), [0, 0, 6]);
      return solid(s, [{ t: "seg", a: "S", b: "O", dash: true, accent: true }, { t: "angle", at: "O", from: "S", to: "B", right: true }, { t: "seg", a: "O", b: "B", dash: true }], { more: { O: [0, 0, 0] }, labelPos: { O: "sw" } });
    })(),
    options: ["6", "9", "12", "15", "30"],
    answer: "Г",
    explanation: m`Висота $SO$ перпендикулярна до площини основи, а отже — до **кожної** прямої, що лежить у цій площині.
- Усі прямі через дві вершини основи лежать у площині основи: це сторони, малі й великі діагоналі шестикутника.
- Їх кількість — кількість пар із 6 вершин: $C_6^2=\dfrac{6\cdot5}{2}=15$.
Пастка: 6 — це лише сторони, 9 — лише діагоналі.
Відповідь: Г.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Точка $M$ лежить на ребрі $SB$ трикутної піраміди $SABC$ (і не збігається з його кінцями). По якій прямій перетинаються площини $SAB$ і $AMC$?`,
    figure: (() => {
      const s = pyramid(TET, [3.5, 2, 6]);
      const M: Pt3 = [3.5, 2 - 0.55 * 2, 6 * 0.45];
      return solid(s, [{ t: "seg", a: "A", b: "M", accent: true }, { t: "seg", a: "M", b: "C", accent: true }, { t: "dot", at: "M" }], { more: { M }, labelPos: { M: "e" }, before: [{ t: "poly", pts: ["A", "M", "C"], fill: true, accent: true, dash: true }] });
    })(),
    options: [m`$SA$`, m`$AM$`, m`$MC$`, m`$AC$`, m`$SM$`],
    answer: "Б",
    explanation: m`Лінія перетину двох площин проходить через дві їхні спільні точки.
- Точка $A$ лежить в обох площинах.
- Точка $M$ лежить на $SB$, тобто в площині $SAB$, і належить площині $AMC$.
- Отже, площини перетинаються по прямій $AM$.
Відповідь: Б.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`У кубі $ABCDA_1B_1C_1D_1$ точки $O$ і $O_1$ — центри граней $ABCD$ і $A_1B_1C_1D_1$. По якій прямій перетинаються площини $ACC_1$ і $BDD_1$?`,
    figure: solid(cube, [
      { t: "seg", a: "A", b: "C", dash: true }, { t: "seg", a: "B", b: "D", dash: true },
      { t: "seg", a: "A₁", b: "C₁" }, { t: "seg", a: "B₁", b: "D₁" },
      { t: "dot", at: "O" }, { t: "dot", at: "O₁" },
    ], { more: { O: [2, 2, 0], "O₁": [2, 2, 4] }, labelPos: { O: "s", "O₁": "n" } }),
    options: [m`$AC$`, m`$BD$`, m`$OO_1$`, m`$AA_1$`, m`$BD_1$`],
    answer: "В",
    explanation: m`Площина $ACC_1$ — це діагональний переріз $AA_1C_1C$, площина $BDD_1$ — переріз $BB_1D_1D$.
- $O$ — точка перетину діагоналей $AC$ і $BD$, тому лежить в обох площинах.
- $O_1$ — точка перетину $A_1C_1$ і $B_1D_1$, теж спільна.
- Дві спільні точки задають лінію перетину: $OO_1$.
Відповідь: В.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Пряма $PA$ перпендикулярна до площини квадрата $ABCD$. Яка з прямих перпендикулярна до прямої $PB$?`,
    figure: solid(pyramid({ A: [0, 0], B: [4, 0], C: [4, 4], D: [0, 4] }, [0, 0, 4.5], "P"), [{ t: "angle", at: "A", from: "P", to: "B", right: true }], { labelPos: { A: "sw" } }),
    options: [m`$AC$`, m`$BD$`, m`$CD$`, m`$BC$`, m`$PC$`],
    answer: "Г",
    explanation: m`$PA$ — перпендикуляр до площини, $PB$ — похила, $AB$ — її проєкція.
- $BC\perp AB$ (сусідні сторони квадрата), тому за теоремою про три перпендикуляри $BC\perp PB$.
- $CD\parallel AB$, а $AB$ не перпендикулярна до $PB$ (кут $PBA$ гострий), тож і $CD$ — ні.
- $AC$ і $BD$ утворюють з $AB$ кути $45^\circ$, а $PC$ перетинає $PB$ під гострим кутом.
Відповідь: Г.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Пряма $PB$ перпендикулярна до площини ромба $ABCD$. Яка з прямих перпендикулярна до площини $PBD$?`,
    figure: solid(pyramid({ A: [0, 0], B: [4, 0], C: [6.4, 3.2], D: [2.4, 3.2] }, [4, 0, 4.5], "P"), [
      { t: "poly", pts: ["P", "B", "D"], fill: true, accent: true, dash: true },
      { t: "seg", a: "A", b: "C", dash: true },
    ], { labelPos: { B: "s" } }),
    options: [m`$AB$`, m`$AC$`, m`$BC$`, m`$PA$`, m`$PD$`],
    answer: "Б",
    explanation: m`Пряма перпендикулярна до площини, якщо вона перпендикулярна до двох прямих цієї площини, що перетинаються.
- $AC\perp BD$ — діагоналі ромба перпендикулярні.
- $AC\perp PB$, бо $PB$ перпендикулярна до всієї площини ромба, а $AC$ у ній лежить.
- $BD$ і $PB$ перетинаються й лежать у площині $PBD$, отже $AC\perp(PBD)$.
Інші прямі мають з площиною $PBD$ спільну точку, але утворюють з $BD$ не прямий кут.
Відповідь: Б.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Задано правильну шестикутну призму $ABCDEFA_1B_1C_1D_1E_1F_1$. Скільки **ребер** призми паралельні площині грані $ABB_1A_1$?`,
    figure: (() => {
      const s = prism(regular(HEX, 3), 5);
      return solid(s, [], { before: [{ t: "poly", pts: ["A", "B", "B₁", "A₁"], fill: true, accent: true }], height: 240, labelPos: HEX_LABELS });
    })(),
    options: ["2", "4", "5", "6", "8"],
    answer: "Г",
    explanation: m`Ребро паралельне площині, якщо воно не лежить у ній і паралельне якійсь прямій цієї площини.
- Ребра $AB$, $A_1B_1$, $AA_1$, $BB_1$ лежать у грані — не підходять.
- Бічні ребра $CC_1$, $DD_1$, $EE_1$, $FF_1$ паралельні $AA_1$ — це 4 ребра.
- У правильному шестикутнику $DE\parallel AB$, тому $DE$ і $D_1E_1$ паралельні площині — ще 2.
- Ребра $BC$, $CD$, $EF$, $FA$ (і відповідні у верхній основі) перетинають пряму $AB$ або її продовження — не паралельні.
Разом $4+2=6$.
Відповідь: Г.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Скільки ребер куба перпендикулярні до площини $ABCD$?`,
    figure: solid(cube, [], { before: [{ t: "poly", pts: ["A", "B", "C", "D"], fill: true, accent: true, dash: true }] }),
    options: ["1", "2", "4", "6", "8"],
    answer: "В",
    explanation: m`Бічні ребра куба перпендикулярні до двох сторін основи, що перетинаються (наприклад, $AA_1\perp AB$ і $AA_1\perp AD$), отже — до площини $ABCD$.
- Це $AA_1$, $BB_1$, $CC_1$, $DD_1$ — 4 ребра.
- Ребра основ лежать у площині $ABCD$ або паралельні їй.
Відповідь: В.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Прямі $a$ і $b$ мимобіжні. Скільки існує площин, що проходять через пряму $a$ і паралельні прямій $b$?`,
    options: ["жодної", "лише одна", "лише дві", "безліч", "залежить від кута між прямими"],
    answer: "Б",
    explanation: m`Через довільну точку прямої $a$ проведемо пряму $b'\parallel b$.
- Прямі $a$ і $b'$ перетинаються, тож задають єдину площину $\alpha$.
- $b\parallel b'\subset\alpha$ і $b$ не лежить в $\alpha$ (інакше $a$ і $b$ були б в одній площині), отже $b\parallel\alpha$.
- Будь-яка інша площина через $a$ перетинає пряму $b'$, а тому не паралельна $b$.
Отже, така площина одна.
Відповідь: Б.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Яке з тверджень **правильне**?`,
    options: [
      "Дві прямі, паралельні одній площині, паралельні між собою",
      "Дві прямі, перпендикулярні до однієї площини, паралельні між собою",
      "Дві прямі, перпендикулярні до третьої прямої, паралельні між собою",
      "Пряма, паралельна площині, паралельна кожній прямій цієї площини",
      "Дві прямі, що не мають спільних точок, паралельні",
    ],
    answer: "Б",
    explanation: m`Перевіряємо кожне твердження на кубі $ABCDA_1B_1C_1D_1$.
- А: $A_1B_1$ і $B_1C_1$ паралельні площині $ABCD$, але перетинаються — неправильно.
- Б: дві прямі, перпендикулярні до однієї площини, паралельні — це теорема (бічні ребра куба) — правильно.
- В: $AB\perp AA_1$ і $AD\perp AA_1$, але $AB$ і $AD$ перетинаються — неправильно.
- Г: $A_1B_1\parallel(ABCD)$, але $A_1B_1$ і $BC$ мимобіжні — неправильно.
- Д: мимобіжні прямі теж не мають спільних точок — неправильно.
Відповідь: Б.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Знайдіть тангенс кута між прямою $B_1D$ і площиною $ABCD$.`,
    figure: solid(cube, [
      { t: "seg", a: "B₁", b: "D", dash: true, accent: true },
      { t: "seg", a: "B", b: "D", dash: true },
      { t: "angle", at: "D", from: "B", to: "B₁", label: "φ", accent: true },
    ]),
    options: ["1", m`$\sqrt2$`, m`$\dfrac{\sqrt2}{2}$`, m`$\dfrac{\sqrt3}{3}$`, m`$\sqrt3$`],
    answer: "В",
    explanation: m`$B_1B\perp(ABCD)$, тому проєкція похилої $B_1D$ на площину основи — $BD$, а шуканий кут — $\angle B_1DB$.
- Нехай ребро куба $a$. Тоді $BB_1=a$, $BD=a\sqrt2$ (діагональ квадрата).
- У прямокутному трикутнику $B_1BD$: $\mathrm{tg}\,\varphi=\dfrac{BB_1}{BD}=\dfrac{a}{a\sqrt2}=\dfrac{\sqrt2}{2}$.
Відповідь: В.`,
  },
  {
    id: "15",
    type: "matching",
    difficulty: 2,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Установіть відповідність між кутом (1–3) та його градусною мірою (А–Д).`,
    figure: solid(cube, [{ t: "seg", a: "A", b: "B₁", accent: true }, { t: "seg", a: "B₁", b: "C", accent: true }]),
    rows: [m`кут між прямою $AB_1$ і площиною $ABCD$`, m`кут між прямою $AA_1$ і площиною $ABCD$`, m`кут між прямими $AB_1$ і $B_1C$`],
    options: [m`$0^\circ$`, m`$30^\circ$`, m`$45^\circ$`, m`$60^\circ$`, m`$90^\circ$`],
    answer: ["В", "Д", "Г"],
    explanation: m`1) $B_1B\perp(ABCD)$, проєкція $AB_1$ — це $AB$. Кут $B_1AB$ — кут між діагоналлю квадрата $ABB_1A_1$ і його стороною: $45^\circ$ (В).
2) $AA_1$ перпендикулярна до площини основи: $90^\circ$ (Д).
3) $AB_1$, $B_1C$, $AC$ — діагоналі рівних квадратів-граней, тож трикутник $AB_1C$ рівносторонній і $\angle AB_1C=60^\circ$ (Г).
Відповідь: 1 — В, 2 — Д, 3 — Г.`,
  },
  {
    id: "16",
    type: "open",
    difficulty: 2,
    text: m`З точки $P$ до площини $\alpha$ проведено перпендикуляр $PA$ і похилі $PB$ та $PC$. Знайдіть довжину проєкції похилої $PC$ на площину $\alpha$, якщо $PB=17$, $PC=10$, а проєкція похилої $PB$ дорівнює 15.`,
    figure: plane(
      { P: [6, 4, 8], A: [6, 4, 0], B: [6 + 15 * 0.96, 4 - 15 * 0.28, 0], C: [6 - 6 * 0.8, 4 - 6 * 0.6, 0] },
      -2, 23, -4, 9,
      [
        { t: "seg", a: "P", b: "A" }, { t: "seg", a: "P", b: "B", label: "17" }, { t: "seg", a: "P", b: "C", label: "10", labelPos: "w" },
        { t: "seg", a: "A", b: "B", label: "15", labelPos: "s" }, { t: "seg", a: "A", b: "C", accent: true, label: "?", labelPos: "s" },
        { t: "angle", at: "A", from: "P", to: "B", right: true },
      ],
      { A: "ne" },
    ),
    answer: "6",
    explanation: m`Перпендикуляр, похила та її проєкція утворюють прямокутний трикутник з прямим кутом при основі перпендикуляра.
- З трикутника $PAB$: $PA=\sqrt{PB^2-AB^2}=\sqrt{17^2-15^2}=\sqrt{64}=8$.
- З трикутника $PAC$: $AC=\sqrt{PC^2-PA^2}=\sqrt{10^2-8^2}=\sqrt{36}=6$.
Відповідь: 6.`,
  },
  {
    id: "17",
    type: "open",
    difficulty: 3,
    text: m`З точки до площини проведено дві похилі завдовжки 10 і 17. Їхні проєкції на площину відносяться як $2:5$. Знайдіть відстань від точки до площини.`,
    figure: plane(
      { P: [6, 4, 8], A: [6, 4, 0], B: [6 - 6 * 0.8, 4 - 6 * 0.6, 0], C: [6 + 15 * 0.96, 4 - 15 * 0.28, 0] },
      -2, 23, -4, 9,
      [
        { t: "seg", a: "P", b: "A", accent: true, label: "?" }, { t: "seg", a: "P", b: "B", label: "10", labelPos: "w" }, { t: "seg", a: "P", b: "C", label: "17" },
        { t: "seg", a: "A", b: "B" }, { t: "seg", a: "A", b: "C" },
        { t: "angle", at: "A", from: "P", to: "C", right: true },
      ],
      { A: "ne" },
    ),
    answer: "8",
    explanation: m`Нехай $PA=d$ — перпендикуляр, а проєкції похилих дорівнюють $2k$ і $5k$ (більшій похилій відповідає більша проєкція).
- З двох прямокутних трикутників: $d^2=10^2-(2k)^2$ і $d^2=17^2-(5k)^2$.
- $100-4k^2=289-25k^2$, звідки $21k^2=189$, $k^2=9$, $k=3$.
- $d^2=100-4\cdot9=64$, $d=8$.
Відповідь: 8.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Похила завдовжки 12 утворює з площиною кут $30^\circ$. Знайдіть відстань від кінця похилої, що не лежить у площині, до цієї площини.`,
    figure: plane(
      { P: [4, 3, 6], A: [4, 3, 0], B: [4 + 6 * Math.sqrt(3), 3, 0] },
      -1, 17, -2, 8,
      [
        { t: "seg", a: "P", b: "A", accent: true }, { t: "seg", a: "P", b: "B", label: "12" }, { t: "seg", a: "A", b: "B" },
        { t: "angle", at: "B", from: "A", to: "P", label: "30°" }, { t: "angle", at: "A", from: "P", to: "B", right: true },
      ],
      { A: "s", B: "s" },
    ),
    options: ["6", m`$6\sqrt3$`, m`$12\sqrt3$`, "24", m`$4\sqrt3$`],
    answer: "А",
    explanation: m`Відстань від точки до площини — довжина перпендикуляра $PA$. Похила $PB$, перпендикуляр $PA$ і проєкція $AB$ утворюють прямокутний трикутник, у якому $\angle PBA=30^\circ$.
- $PA=PB\cdot\sin30^\circ=12\cdot\dfrac12=6$.
- $6\sqrt3$ — це довжина проєкції $AB$, а не відстань.
Відповідь: А.`,
  },
  {
    id: "19",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Ребро куба $ABCDA_1B_1C_1D_1$ дорівнює 6. Знайдіть відстань від вершини $A_1$ до прямої $BD$.`,
    figure: solid(cube, [
      { t: "seg", a: "B", b: "D", dash: true }, { t: "seg", a: "A", b: "_O", dash: true },
      { t: "seg", a: "A₁", b: "_O", dash: true, accent: true }, { t: "angle", at: "_O", from: "A", to: "B", right: true },
      { t: "seg", a: "A", b: "B", label: "6", labelPos: "s" },
    ], { more: { _O: [2, 2, 0] } }),
    options: [m`$6\sqrt2$`, m`$3\sqrt6$`, m`$3\sqrt2$`, m`$6\sqrt3$`, "9"],
    answer: "Б",
    explanation: m`Нехай $O$ — центр квадрата $ABCD$. Тоді $AO\perp BD$ (діагоналі квадрата перпендикулярні).
- $A_1A\perp(ABCD)$, $AO$ — проєкція похилої $A_1O$, тому за теоремою про три перпендикуляри $A_1O\perp BD$. Отже, шукана відстань — $A_1O$.
- $AO=\dfrac{AC}{2}=\dfrac{6\sqrt2}{2}=3\sqrt2$.
- $A_1O=\sqrt{AA_1^2+AO^2}=\sqrt{36+18}=\sqrt{54}=3\sqrt6$.
Відповідь: Б.`,
  },
  {
    id: "20",
    type: "matching",
    difficulty: 3,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Установіть відповідність між парою прямих (1–3) та їхнім взаємним розміщенням (А–Д).`,
    figure: solid(cube, [{ t: "seg", a: "A", b: "C₁", dash: true }, { t: "seg", a: "A₁", b: "C", dash: true }, { t: "seg", a: "A", b: "B₁" }]),
    rows: [m`$AB$ і $C_1D_1$`, m`$AB_1$ і $CD$`, m`$AC_1$ і $A_1C$`],
    options: ["перетинаються, але не перпендикулярні", "паралельні", "мимобіжні", "перетинаються під прямим кутом", "збігаються"],
    answer: ["Б", "В", "А"],
    explanation: m`1) $AB\parallel DC$ і $DC\parallel D_1C_1$, тому $AB\parallel C_1D_1$ (Б).
2) $AB_1$ лежить у площині $ABB_1A_1$, а $CD\parallel AB$ паралельна цій площині й не паралельна $AB_1$. Прямі не перетинаються й не паралельні — мимобіжні (В).
3) $AC_1$ і $A_1C$ — діагоналі прямокутника $AA_1C_1C$, вони перетинаються в центрі куба. Сторони прямокутника $a$ і $a\sqrt2$ різні, тож він не квадрат і діагоналі не перпендикулярні (А).
Відповідь: 1 — Б, 2 — В, 3 — А.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 2,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Установіть відповідність між запитанням (1–3) та відповіддю (А–Д).`,
    figure: solid(cube, [{ t: "seg", a: "A", b: "B", accent: true, bold: true }]),
    rows: [
      m`Скільки ребер куба, відмінних від $AB$, паралельні прямій $AB$?`,
      m`Скільки ребер куба перетинають пряму $AB$?`,
      m`Скільки граней куба паралельні прямій $AB$?`,
    ],
    options: ["1", "2", "3", "4", "6"],
    answer: ["В", "Г", "Б"],
    explanation: m`1) Паралельні $AB$: $DC$, $A_1B_1$, $D_1C_1$ — 3 ребра (В).
2) Перетинають $AB$ ребра, що виходять з $A$ і $B$: $AD$, $AA_1$, $BC$, $BB_1$ — 4 ребра (Г).
3) $AB$ лежить у гранях $ABCD$ і $ABB_1A_1$ — вони не паралельні їй. Грані $ADD_1A_1$ і $BCC_1B_1$ вона перетинає. Паралельні — $A_1B_1C_1D_1$ і $DCC_1D_1$: 2 грані (Б).
Відповідь: 1 — В, 2 — Г, 3 — Б.`,
  },
  {
    id: "22",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано трикутну піраміду $SABC$. Яка пара прямих **мимобіжна**?`,
    figure: solid(pyramid(TET, [3.5, 2, 6])),
    options: [m`$SA$ і $AB$`, m`$SB$ і $BC$`, m`$SA$ і $BC$`, m`$SC$ і $AC$`, m`$AB$ і $BC$`],
    answer: "В",
    explanation: m`У парах А, Б, Г, Д прямі мають спільну вершину ($A$, $B$, $C$, $B$), тобто перетинаються.
- $BC$ лежить у площині $ABC$, а $SA$ перетинає цю площину в точці $A$, яка не лежить на $BC$.
- За ознакою мимобіжних прямих $SA$ і $BC$ мимобіжні.
Відповідь: В.`,
  },
  {
    id: "23",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Задано правильну шестикутну призму $ABCDEFA_1B_1C_1D_1E_1F_1$. Скільки існує прямих, відмінних від $AD$, що проходять через дві вершини призми й паралельні прямій $AD$?`,
    figure: solid(prism(regular(HEX, 3), 5), [{ t: "seg", a: "A", b: "D", dash: true, accent: true }], { height: 240, labelPos: HEX_LABELS }),
    options: ["2", "3", "4", "5", "6"],
    answer: "Г",
    explanation: m`$AD$ — велика діагональ шестикутника; вона горизонтальна, тому паралельні їй прямі лежать у площинах основ.
- У правильному шестикутнику $BC\parallel AD$ і $FE\parallel AD$ (велика діагональ ділить шестикутник на дві рівнобічні трапеції $ABCD$ і $ADEF$).
- Нижня основа: $BC$, $FE$ — 2 прямі.
- Верхня основа: $A_1D_1$, $B_1C_1$, $F_1E_1$ — 3 прямі.
- Прямі, що з'єднують вершини різних основ, не горизонтальні.
Разом $2+3=5$.
Відповідь: Г.`,
  },
  {
    id: "24",
    type: "mcq",
    difficulty: 3,
    slot: 5,
    text: m`Основою піраміди $SABCD$ є паралелограм $ABCD$. Як розміщена лінія перетину площин $SAB$ і $SCD$?`,
    figure: solid(pyramid({ A: [0, 0], B: [5, 0], C: [6.5, 3.2], D: [1.5, 3.2] }, [3.2, 1.4, 5])),
    options: [
      m`це пряма $SA$`,
      m`це пряма $AC$`,
      m`проходить через $S$ паралельно $AD$`,
      m`проходить через $S$ паралельно $AB$`,
      m`проходить через $S$ і центр основи`,
    ],
    answer: "Г",
    explanation: m`Точка $S$ спільна для обох площин, тож лінія перетину $l$ проходить через $S$.
- $AB\parallel CD$, а $CD$ лежить у площині $SCD$, отже $AB\parallel(SCD)$.
- Площина $SAB$ проходить через пряму $AB$, паралельну площині $SCD$, і перетинає її. Лінія перетину паралельна $AB$.
- Отже, $l$ проходить через $S$ паралельно $AB$ (і $CD$).
Відповідь: Г.`,
  },
  {
    id: "25",
    type: "mcq",
    difficulty: 1,
    slot: 5,
    text: m`Задано куб $ABCDA_1B_1C_1D_1$. Яка з площин паралельна площині $ABB_1$?`,
    figure: solid(cube, [], { before: [{ t: "poly", pts: ["A", "B", "B₁", "A₁"], fill: true, accent: true }] }),
    options: [m`$ADD_1$`, m`$BCC_1$`, m`$DCC_1$`, m`$A_1B_1C_1$`, m`$ACC_1$`],
    answer: "В",
    explanation: m`Площина $ABB_1$ — це передня грань $ABB_1A_1$. Паралельна їй протилежна грань $DCC_1D_1$, тобто площина $DCC_1$.
- $ADD_1$ і $BCC_1$ — бічні грані, вони перетинають $ABB_1$ по ребрах $AA_1$ і $BB_1$.
- $A_1B_1C_1$ — верхня основа, перетинає по $A_1B_1$.
- $ACC_1$ — діагональний переріз, перетинає по прямій через $A$.
Відповідь: В.`,
  },
];

export default tasks;
