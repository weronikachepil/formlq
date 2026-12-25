import type { NmtTask } from "./types";
import type { Pt3, SceneItem } from "@/lib/figures/types";

const m = String.raw;

/** Dashed "coordinate box" lines from a point down to the xy-plane and to the x and y axes. */
const drop = ([x, y, z]: Pt3): SceneItem[] => [
  ...(z !== 0 ? [{ t: "seg", a: [x, y, z], b: [x, y, 0], dash: true } as SceneItem] : []),
  { t: "seg", a: [x, y, 0], b: [x, 0, 0], dash: true },
  { t: "seg", a: [x, y, 0], b: [0, y, 0], dash: true },
];

/** Edges of a box [0,a]×[0,b]×[0,c] seen in the ortho view: the three edges at the origin are hidden. */
const boxEdges = (a: number, b: number, c: number): SceneItem[] => {
  const v = (i: number, j: number, k: number): Pt3 => [i * a, j * b, k * c];
  const res: SceneItem[] = [];
  for (const [p, q] of [
    [v(0, 0, 0), v(1, 0, 0)],
    [v(0, 0, 0), v(0, 1, 0)],
    [v(0, 0, 0), v(0, 0, 1)],
  ] as [Pt3, Pt3][])
    res.push({ t: "seg", a: p, b: q, dash: true });
  for (const [p, q] of [
    [v(1, 0, 0), v(1, 1, 0)],
    [v(0, 1, 0), v(1, 1, 0)],
    [v(1, 0, 0), v(1, 0, 1)],
    [v(0, 1, 0), v(0, 1, 1)],
    [v(1, 1, 0), v(1, 1, 1)],
    [v(0, 0, 1), v(1, 0, 1)],
    [v(0, 0, 1), v(0, 1, 1)],
    [v(1, 0, 1), v(1, 1, 1)],
    [v(0, 1, 1), v(1, 1, 1)],
  ] as [Pt3, Pt3][])
    res.push({ t: "seg", a: p, b: q });
  return res;
};

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Знайдіть довжину вектора $\vec a(2;\,-6;\,3)$.`,
    options: [m`$11$`, m`$7$`, m`$49$`, m`$1$`, m`$5$`],
    answer: "Б",
    explanation: m`Довжина вектора $\vec a(a_1;\,a_2;\,a_3)$: $|\vec a|=\sqrt{a_1^2+a_2^2+a_3^2}$.
$|\vec a|=\sqrt{2^2+(-6)^2+3^2}=\sqrt{4+36+9}=\sqrt{49}=7$.
Відповідь: Б.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Дано точки $A(4;\,2;\,6)$ і $B(2;\,6;\,0)$. Знайдіть координати середини $M$ відрізка $AB$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 7,
      points: { A: [4, 2, 6], B: [2, 6, 0], M: [3, 4, 3] },
      labelPos: { A: "w", B: "s", M: "ne" },
      items: [
        ...drop([4, 2, 6]),
        { t: "seg", a: "A", b: "B", bold: true },
        { t: "dot", at: "A" },
        { t: "dot", at: "B" },
        { t: "dot", at: "M", accent: true },
      ],
    },
    options: [m`$(6;\,8;\,6)$`, m`$(-1;\,2;\,-3)$`, m`$(3;\,4;\,3)$`, m`$(1;\,-2;\,3)$`, m`$(3;\,4;\,6)$`],
    answer: "В",
    explanation: m`Кожна координата середини — середнє арифметичне відповідних координат кінців.
$x=\dfrac{4+2}{2}=3$, $y=\dfrac{2+6}{2}=4$, $z=\dfrac{6+0}{2}=3$.
$M(3;\,4;\,3)$.
Відповідь: В.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Яка з наведених точок розташована найближче до початку координат?`,
    options: [m`$(-4;\,0;\,0)$`, m`$(2;\,2;\,3)$`, m`$(0;\,0;\,-5)$`, m`$(1;\,-2;\,3)$`, m`$(0;\,3;\,3)$`],
    answer: "Г",
    explanation: m`Відстань від точки $(x;\,y;\,z)$ до початку координат: $\sqrt{x^2+y^2+z^2}$. Порівнюємо квадрати відстаней:
- А: $16$;
- Б: $4+4+9=17$;
- В: $25$;
- Г: $1+4+9=14$;
- Д: $9+9=18$.
Найменший квадрат відстані — $14$, тобто точка $(1;\,-2;\,3)$.
Відповідь: Г.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Вектор $\overrightarrow{KM}$ має координати $(3;\,-1;\,4)$, точка $M(5;\,2;\,6)$. Знайдіть координати точки $K$.`,
    options: [m`$(8;\,1;\,10)$`, m`$(2;\,3;\,2)$`, m`$(-2;\,-3;\,-2)$`, m`$(4;\,0{,}5;\,5)$`, m`$(2;\,1;\,2)$`],
    answer: "Б",
    explanation: m`Координати вектора $\overrightarrow{KM}$ — це координати кінця мінус координати початку: $\overrightarrow{KM}=M-K$.
Тому $K=M-\overrightarrow{KM}$.
$K(5-3;\ 2-(-1);\ 6-4)=K(2;\,3;\,2)$.
Відповідь: Б.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Дано вектори $\vec a(4;\,1;\,2)$ і $\vec b(-2;\,2;\,4)$. Знайдіть модуль вектора $\vec c=\vec a+\vec b$.`,
    options: [m`$49$`, m`$11$`, m`$5$`, m`$7$`, m`$\sqrt{61}$`],
    answer: "Г",
    explanation: m`Додаємо відповідні координати: $\vec c(4-2;\ 1+2;\ 2+4)=\vec c(2;\,3;\,6)$.
$|\vec c|=\sqrt{2^2+3^2+6^2}=\sqrt{4+9+36}=\sqrt{49}=7$.
Відповідь: Г.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Точки $O_1(-1;\,2;\,3)$ і $O_2(5;\,-1;\,5)$ — центри основ циліндра. Знайдіть довжину твірної циліндра.`,
    options: [m`$7$`, m`$49$`, m`$9$`, m`$3{,}5$`, m`$11$`],
    answer: "А",
    explanation: m`Твірна циліндра дорівнює його висоті, тобто відстані між центрами основ.
$O_1O_2=\sqrt{(5-(-1))^2+(-1-2)^2+(5-3)^2}=\sqrt{36+9+4}=\sqrt{49}=7$.
Відповідь: А.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Знайдіть координати точки, симетричної точці $A(4;\,3;\,5)$ відносно координатної площини $yz$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 6,
      points: { A: [4, 3, 5] },
      labelPos: { A: "n" },
      items: [...drop([4, 3, 5]), { t: "dot", at: "A" }],
    },
    options: [m`$(4;\,-3;\,5)$`, m`$(4;\,3;\,-5)$`, m`$(-4;\,-3;\,-5)$`, m`$(-4;\,-3;\,5)$`, m`$(-4;\,3;\,5)$`],
    answer: "Д",
    explanation: m`Площина $yz$ задається рівнянням $x=0$. При симетрії відносно неї змінюється знак лише координати $x$, а $y$ і $z$ не змінюються.
$A(4;\,3;\,5)\ \to\ (-4;\,3;\,5)$.
Відповідь: Д.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Сфера з центром $M(3;\,4;\,2)$ дотикається до координатної площини $xy$ у точці $N$. Знайдіть координати точки $N$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 7,
      points: { M: [3, 4, 2], N: [3, 4, 0] },
      labelPos: { M: "e", N: "s" },
      items: [
        { t: "ball", c: "M", r: 2 },
        { t: "seg", a: "M", b: "N", dash: true },
        { t: "dot", at: "M" },
        { t: "dot", at: "N", accent: true },
      ],
    },
    options: [m`$(3;\,4;\,-2)$`, m`$(0;\,0;\,2)$`, m`$(3;\,4;\,0)$`, m`$(3;\,0;\,2)$`, m`$(0;\,4;\,2)$`],
    answer: "В",
    explanation: m`Радіус, проведений у точку дотику, перпендикулярний до площини $xy$, тобто паралельний осі $z$.
Тому $N$ — проєкція центра на площину $xy$: координати $x$ і $y$ ті самі, а $z=0$.
$N(3;\,4;\,0)$.
Відповідь: В.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Дано точки $A(4;\,1;\,2)$ і $B(2;\,5;\,3)$, $O$ — початок координат. Знайдіть координати вектора $\overrightarrow{OA}+\overrightarrow{AB}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 6,
      points: { A: [4, 1, 2], B: [2, 5, 3] },
      labelPos: { A: "w", B: "n" },
      items: [
        { t: "vec", a: [0, 0, 0], b: "A" },
        { t: "vec", a: "A", b: "B" },
        { t: "dot", at: "A" },
        { t: "dot", at: "B" },
      ],
    },
    options: [m`$(2;\,5;\,3)$`, m`$(6;\,6;\,5)$`, m`$(-2;\,4;\,1)$`, m`$(4;\,1;\,2)$`, m`$(2;\,-4;\,-1)$`],
    answer: "А",
    explanation: m`За правилом трикутника $\overrightarrow{OA}+\overrightarrow{AB}=\overrightarrow{OB}$.
Координати вектора $\overrightarrow{OB}$ збігаються з координатами точки $B$, бо $O$ — початок координат.
$\overrightarrow{OB}(2;\,5;\,3)$.
Відповідь: А.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Дано вектори $\vec a(4;\,-1;\,6)$ і $\vec b(-2;\,3;\,6)$. Знайдіть координати вектора $\vec c=\vec a-\vec b$.`,
    options: [m`$(2;\,2;\,12)$`, m`$(-6;\,4;\,0)$`, m`$(6;\,2;\,0)$`, m`$(2;\,-4;\,0)$`, m`$(6;\,-4;\,0)$`],
    answer: "Д",
    explanation: m`Віднімаємо відповідні координати:
$\vec c(4-(-2);\ -1-3;\ 6-6)=\vec c(6;\,-4;\,0)$.
Відповідь: Д.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Сфера з центром $M(5;\,3;\,4)$ дотикається до координатної площини $xz$. Знайдіть діаметр сфери.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 8,
      points: { M: [5, 3, 4], _T: [5, 0, 4] },
      labelPos: { M: "e" },
      items: [
        { t: "ball", c: "M", r: 3 },
        { t: "seg", a: "M", b: "_T", dash: true },
        { t: "dot", at: "M" },
        { t: "dot", at: "_T", accent: true },
      ],
    },
    options: [m`$3$`, m`$4$`, m`$5$`, m`$6$`, m`$8$`],
    answer: "Г",
    explanation: m`Площина $xz$ задається рівнянням $y=0$. Відстань від точки до неї дорівнює $|y|$.
Сфера дотикається до площини, тому радіус дорівнює відстані від центра до площини: $R=|3|=3$.
Діаметр: $2R=6$.
Відповідь: Г.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Точки $M(-1;\,5;\,3)$ і $N(3;\,-3;\,-5)$ — найвіддаленіші одна від одної точки сфери. Знайдіть радіус сфери.`,
    options: [m`$6$`, m`$12$`, m`$3$`, m`$36$`, m`$2\sqrt6$`],
    answer: "А",
    explanation: m`Найбільша відстань між точками сфери — її діаметр, тож $MN$ — діаметр.
$MN=\sqrt{(3+1)^2+(-3-5)^2+(-5-3)^2}=\sqrt{16+64+64}=\sqrt{144}=12$.
Радіус: $R=\dfrac{12}{2}=6$.
Відповідь: А.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Прямокутний паралелепіпед $ABCDA_1B_1C_1D_1$ розміщено в прямокутній системі координат так, як показано на рисунку: $AB=2$, $AD=4$, $AA_1=3$. Знайдіть координати вектора $\overrightarrow{DB_1}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 6,
      points: {
        A: [0, 0, 0],
        B: [2, 0, 0],
        C: [2, 4, 0],
        D: [0, 4, 0],
        "A₁": [0, 0, 3],
        "B₁": [2, 0, 3],
        "C₁": [2, 4, 3],
        "D₁": [0, 4, 3],
      },
      labelPos: { A: "e", B: "sw", C: "s", D: "s", "A₁": "n", "B₁": "w", "C₁": "e", "D₁": "ne" },
      items: [
        ...boxEdges(2, 4, 3),
        { t: "vec", a: "D", b: "B₁", accent: true },
        { t: "text", at: [1, 0, 0], text: "2", pos: "se" },
        { t: "text", at: [2, 2, 0], text: "4", pos: "s" },
        { t: "text", at: [0, 0, 1.5], text: "3", pos: "w" },
      ],
      height: 240,
    },
    options: [m`$(-2;\,4;\,-3)$`, m`$(2;\,4;\,3)$`, m`$(2;\,-4;\,3)$`, m`$(0;\,-4;\,3)$`, m`$(2;\,-4;\,-3)$`],
    answer: "В",
    explanation: m`За рисунком $A$ — початок координат, $AB$ лежить на осі $x$, $AD$ — на осі $y$, $AA_1$ — на осі $z$.
Тому $D(0;\,4;\,0)$, $B_1(2;\,0;\,3)$.
$\overrightarrow{DB_1}(2-0;\ 0-4;\ 3-0)=\overrightarrow{DB_1}(2;\,-4;\,3)$.
Відповідь: В.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 3,
    slot: 12,
    text: m`Куб $ABCDA_1B_1C_1D_1$ з ребром $2$ розміщено в прямокутній системі координат так, як показано на рисунку (вершина $B$ — початок координат). Знайдіть координати вектора $\overrightarrow{AD_1}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 3.6,
      points: {
        A: [2, 0, 0],
        B: [0, 0, 0],
        C: [0, 2, 0],
        D: [2, 2, 0],
        "A₁": [2, 0, 2],
        "B₁": [0, 0, 2],
        "C₁": [0, 2, 2],
        "D₁": [2, 2, 2],
      },
      labelPos: { A: "w", B: "e", C: "n", D: "s", "A₁": "w", "B₁": "w", "C₁": "ne", "D₁": "e" },
      items: [...boxEdges(2, 2, 2), { t: "vec", a: "A", b: "D₁", accent: true }],
      height: 230,
    },
    options: [m`$(2;\,2;\,2)$`, m`$(2;\,0;\,2)$`, m`$(0;\,-2;\,2)$`, m`$(-2;\,2;\,2)$`, m`$(0;\,2;\,2)$`],
    answer: "Д",
    explanation: m`За рисунком $B$ — початок координат, ребро $BA$ лежить на осі $x$, $BC$ — на осі $y$, $BB_1$ — на осі $z$.
Тоді $A(2;\,0;\,0)$, $D(2;\,2;\,0)$, $D_1(2;\,2;\,2)$.
$\overrightarrow{AD_1}(2-2;\ 2-0;\ 2-0)=\overrightarrow{AD_1}(0;\,2;\,2)$.
Відповідь: Д.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Основа піраміди лежить у координатній площині $xy$, а її вершина — точка $S(6;\,8;\,5)$. Точка $K$ — основа висоти піраміди. Знайдіть відстань від точки $K$ до початку координат.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 11,
      points: { S: [6, 8, 5], K: [6, 8, 0], _A: [3, 6, 0], _B: [9, 6, 0], _C: [6, 11, 0] },
      labelPos: { S: "n", K: "e" },
      items: [
        { t: "seg", a: "_A", b: "_B", dash: true },
        { t: "seg", a: "_A", b: "_C", dash: true },
        { t: "seg", a: "_B", b: "_C" },
        { t: "seg", a: "S", b: "_A", dash: true },
        { t: "seg", a: "S", b: "_B" },
        { t: "seg", a: "S", b: "_C" },
        { t: "seg", a: "S", b: "K", dash: true },
        { t: "seg", a: [0, 0, 0], b: "K", dash: true, accent: true },
        { t: "dot", at: "K" },
      ],
      height: 220,
    },
    options: [m`$10$`, m`$5$`, m`$5\sqrt5$`, m`$14$`, m`$\sqrt{89}$`],
    answer: "А",
    explanation: m`Висота піраміди перпендикулярна до площини $xy$, тому $K$ — проєкція точки $S$ на цю площину: $K(6;\,8;\,0)$.
$OK=\sqrt{6^2+8^2+0^2}=\sqrt{100}=10$.
Відповідь: А.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Сфера з центром у точці $M(2;\,3;\,6)$ проходить через початок координат. Знайдіть діаметр сфери.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 10,
      points: { M: [2, 3, 6] },
      labelPos: { M: "e" },
      items: [
        { t: "ball", c: "M", r: 7 },
        { t: "seg", a: "M", b: [0, 0, 0], dash: true },
        { t: "dot", at: "M" },
        { t: "dot", at: [0, 0, 0] },
      ],
      height: 240,
    },
    options: [m`$7$`, m`$49$`, m`$11$`, m`$22$`, m`$14$`],
    answer: "Д",
    explanation: m`Початок координат лежить на сфері, тому радіус — відстань від центра до точки $O$:
$R=OM=\sqrt{2^2+3^2+6^2}=\sqrt{49}=7$.
Діаметр: $2R=14$.
Відповідь: Д.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`При якому значенні $n$ вектори $\vec a(2;\,-1;\,3)$ і $\vec b(1;\,n;\,2)$ перпендикулярні?`,
    options: [m`$-8$`, m`$-4$`, m`$4$`, m`$8$`, m`$6$`],
    answer: "Г",
    explanation: m`Вектори перпендикулярні, коли їхній скалярний добуток дорівнює нулю.
$\vec a\cdot\vec b=2\cdot1+(-1)\cdot n+3\cdot2=8-n$.
$8-n=0$, звідки $n=8$.
Відповідь: Г.`,
  },
  {
    id: "18",
    type: "mcq",
    difficulty: 3,
    slot: 12,
    text: m`Знайдіть кут між векторами $\vec a(2;\,0;\,2)$ і $\vec b(0;\,2;\,2)$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 3.4,
      points: { _A: [2, 0, 2], _B: [0, 2, 2] },
      items: [
        ...boxEdges(2, 2, 2),
        { t: "vec", a: [0, 0, 0], b: "_A", accent: true, label: "a" },
        { t: "vec", a: [0, 0, 0], b: "_B", accent: true, label: "b" },
        { t: "seg", a: "_A", b: "_B", dash: true },
      ],
      height: 220,
    },
    options: [m`$30^\circ$`, m`$45^\circ$`, m`$60^\circ$`, m`$90^\circ$`, m`$120^\circ$`],
    answer: "В",
    explanation: m`$\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}$.
$\vec a\cdot\vec b=2\cdot0+0\cdot2+2\cdot2=4$.
$|\vec a|=\sqrt{4+0+4}=2\sqrt2$, $|\vec b|=2\sqrt2$.
$\cos\varphi=\dfrac{4}{2\sqrt2\cdot2\sqrt2}=\dfrac48=\dfrac12$, тож $\varphi=60^\circ$.
(Наочно: це діагоналі двох граней куба з ребром $2$, а трикутник, утворений ними й діагоналлю третьої грані, рівносторонній.)
Відповідь: В.`,
  },
  {
    id: "19",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Точка $C$ симетрична точці $A(1;\,-2;\,5)$ відносно точки $B(3;\,1;\,2)$. Знайдіть координати точки $C$.`,
    options: [
      m`$(2;\,-0{,}5;\,3{,}5)$`,
      m`$(5;\,4;\,-1)$`,
      m`$(-1;\,-5;\,8)$`,
      m`$(4;\,-1;\,7)$`,
      m`$(2;\,3;\,-3)$`,
    ],
    answer: "Б",
    explanation: m`Точка $B$ — середина відрізка $AC$, тому $C=2B-A$.
$x=2\cdot3-1=5$, $y=2\cdot1-(-2)=4$, $z=2\cdot2-5=-1$.
$C(5;\,4;\,-1)$.
Відповідь: Б.`,
  },
  {
    id: "20",
    type: "open",
    difficulty: 3,
    text: m`$ABCD$ — паралелограм, $A(2;\,1;\,4)$, $B(5;\,2;\,1)$, $C(4;\,6;\,2)$. Знайдіть координати вершини $D$. У відповідь запишіть суму координат точки $D$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 7,
      points: { A: [2, 1, 4], B: [5, 2, 1], C: [4, 6, 2], D: [1, 5, 5] },
      labelPos: { A: "w", B: "s", C: "e", D: "n" },
      items: [
        { t: "poly", pts: ["A", "B", "C", "D"], fill: true },
        { t: "dot", at: "D", accent: true },
      ],
    },
    answer: "11",
    explanation: m`У паралелограмі $\overrightarrow{AD}=\overrightarrow{BC}$.
$\overrightarrow{BC}(4-5;\ 6-2;\ 2-1)=(-1;\,4;\,1)$.
$D=A+\overrightarrow{BC}=(2-1;\ 1+4;\ 4+1)=(1;\,5;\,5)$.
(Перевірка: середини діагоналей $AC$ і $BD$ збігаються — $(3;\,3{,}5;\,3)$.)
Сума координат: $1+5+5=11$.
Відповідь: 11.`,
  },
  {
    id: "21",
    type: "open",
    difficulty: 3,
    text: m`Сферу задано рівнянням $x^2+y^2+z^2-4x+6y-2z-11=0$. Знайдіть її радіус.`,
    answer: "5",
    explanation: m`Виділяємо повні квадрати за кожною змінною:
$x^2-4x=(x-2)^2-4$, $y^2+6y=(y+3)^2-9$, $z^2-2z=(z-1)^2-1$.
Рівняння набуває вигляду $(x-2)^2+(y+3)^2+(z-1)^2-4-9-1-11=0$, тобто
$(x-2)^2+(y+3)^2+(z-1)^2=25$.
Центр $(2;\,-3;\,1)$, $R^2=25$, $R=5$.
Відповідь: 5.`,
  },
  {
    id: "22",
    type: "matching",
    difficulty: 1,
    text: m`Установіть відповідність між точкою (1–3) та її розташуванням у прямокутній системі координат (А–Д).`,
    rows: [m`$A(0;\,3;\,0)$`, m`$B(2;\,0;\,5)$`, m`$C(0;\,0;\,-4)$`],
    options: [
      m`лежить на осі $x$`,
      m`лежить на осі $y$`,
      m`лежить на осі $z$`,
      m`лежить у площині $xz$, але не на осі`,
      m`лежить у площині $yz$, але не на осі`,
    ],
    answer: ["Б", "Г", "В"],
    explanation: m`- $A(0;\,3;\,0)$: $x=0$ і $z=0$, ненульова лише $y$ — точка на осі $y$ (Б).
- $B(2;\,0;\,5)$: $y=0$, а $x\ne0$, $z\ne0$ — точка в площині $xz$, не на осі (Г).
- $C(0;\,0;\,-4)$: $x=0$ і $y=0$ — точка на осі $z$ (В).
Відповідь: 1 — Б, 2 — Г, 3 — В.`,
  },
  {
    id: "23",
    type: "matching",
    difficulty: 3,
    text: m`Дано точку $A(2;\,4;\,4)$. Установіть відповідність між відстанню (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 6,
      points: { A: [2, 4, 4] },
      labelPos: { A: "n" },
      items: [...drop([2, 4, 4]), { t: "seg", a: "A", b: [0, 0, 4], dash: true }, { t: "dot", at: "A" }],
    },
    rows: [
      m`відстань від точки $A$ до площини $xy$`,
      m`відстань від точки $A$ до осі $z$`,
      m`відстань від точки $A$ до початку координат`,
    ],
    options: [m`$2$`, m`$4$`, m`$6$`, m`$2\sqrt5$`, m`$4\sqrt2$`],
    answer: ["Б", "Г", "В"],
    explanation: m`- До площини $xy$ (рівняння $z=0$) відстань дорівнює $|z|=4$ — Б.
- Основа перпендикуляра з $A$ на вісь $z$ — точка $(0;\,0;\,4)$, тому відстань $\sqrt{x^2+y^2}=\sqrt{4+16}=\sqrt{20}=2\sqrt5$ — Г.
- До початку координат: $\sqrt{4+16+16}=\sqrt{36}=6$ — В.
Зайві: $2$ (відстань до площини $yz$), $4\sqrt2$ (відстань до осі $x$).
Відповідь: 1 — Б, 2 — Г, 3 — В.`,
  },
  {
    id: "24",
    type: "matching",
    difficulty: 2,
    text: m`Дано вектори $\vec a(1;\,2;\,-2)$ і $\vec b(2;\,-1;\,0)$. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    rows: [m`$|\vec a|$`, m`$\vec a\cdot\vec b$`, m`$|\vec a+\vec b|$`],
    options: [m`$0$`, m`$3$`, m`$9$`, m`$\sqrt{14}$`, m`$14$`],
    answer: ["Б", "А", "Г"],
    explanation: m`- $|\vec a|=\sqrt{1+4+4}=\sqrt9=3$ — Б.
- $\vec a\cdot\vec b=1\cdot2+2\cdot(-1)+(-2)\cdot0=0$ — А.
- $\vec a+\vec b=(3;\,1;\,-2)$, $|\vec a+\vec b|=\sqrt{9+1+4}=\sqrt{14}$ — Г.
Відповідь: 1 — Б, 2 — А, 3 — Г.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Прямокутний паралелепіпед $ABCDA_1B_1C_1D_1$ розміщено в прямокутній системі координат так, як показано на рисунку: $AB=4$, $AD=3$, $AA_1=2$. Знайдіть скалярний добуток $\overrightarrow{AC_1}\cdot\overrightarrow{BD_1}$.`,
    figure: {
      kind: "scene",
      space: true,
      projection: "ortho",
      axes3: 6,
      points: {
        A: [0, 0, 0],
        B: [0, 4, 0],
        C: [3, 4, 0],
        D: [3, 0, 0],
        "A₁": [0, 0, 2],
        "B₁": [0, 4, 2],
        "C₁": [3, 4, 2],
        "D₁": [3, 0, 2],
      },
      labelPos: { A: "e", B: "s", C: "s", D: "w", "A₁": "nw", "B₁": "ne", "C₁": "ne", "D₁": "w" },
      items: [
        ...boxEdges(3, 4, 2),
        { t: "vec", a: "A", b: "C₁", accent: true },
        { t: "vec", a: "B", b: "D₁", accent: true },
        { t: "text", at: [3, 2, 0], text: "4", pos: "s" },
        { t: "text", at: [1.5, 4, 0], text: "3", pos: "se" },
        { t: "text", at: [3, 0, 1], text: "2", pos: "w" },
      ],
      height: 220,
    },
    answer: "-3",
    explanation: m`За рисунком $A$ — початок координат, $AD$ лежить на осі $x$, $AB$ — на осі $y$, $AA_1$ — на осі $z$.
$A(0;\,0;\,0)$, $C_1(3;\,4;\,2)$, $B(0;\,4;\,0)$, $D_1(3;\,0;\,2)$.
$\overrightarrow{AC_1}(3;\,4;\,2)$, $\overrightarrow{BD_1}(3;\,-4;\,2)$.
$\overrightarrow{AC_1}\cdot\overrightarrow{BD_1}=3\cdot3+4\cdot(-4)+2\cdot2=9-16+4=-3$.
Відповідь: -3.`,
  },
];

export default tasks;
