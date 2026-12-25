import type { NmtTask } from "./types";

const m = String.raw;

const tasks: NmtTask[] = [
  {
    id: "01",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Дано точки $A(-3;\,5)$ і $B(7;\,-1)$. Знайдіть координати середини відрізка $AB$.`,
    figure: {
      kind: "scene",
      axes: { x: [-4, 8], y: [-2, 6], step: 0 },
      items: [
        { t: "seg", a: [-3, 5], b: [7, -1] },
        { t: "dot", at: [-3, 5], label: "A(−3; 5)", labelPos: "e" },
        { t: "dot", at: [7, -1], label: "B(7; −1)", labelPos: "s" },
      ],
    },
    options: [m`$(5;\,-3)$`, m`$(2;\,2)$`, m`$(4;\,4)$`, m`$(10;\,-6)$`, m`$(2;\,3)$`],
    answer: "Б",
    explanation: m`Координати середини — півсуми відповідних координат кінців.
$x=\dfrac{-3+7}{2}=2$, $y=\dfrac{5+(-1)}{2}=2$.
Середина відрізка $AB$ — точка $(2;\,2)$.
Пастки: $(4;\,4)$ — суми без ділення на 2; $(10;\,-6)$ — координати вектора $\overrightarrow{AB}$.
Відповідь: Б.`,
  },
  {
    id: "02",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Знайдіть довжину відрізка $AB$, якщо $A(1;\,-2)$, $B(4;\,2)$.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 5], y: [-3, 3], step: 0 },
      items: [
        { t: "seg", a: [1, -2], b: [4, 2], bold: true },
        { t: "dot", at: [1, -2], label: "A(1; −2)", labelPos: "e" },
        { t: "dot", at: [4, 2], label: "B(4; 2)", labelPos: "w" },
      ],
    },
    options: ["7", m`$\sqrt7$`, "25", "5", "3"],
    answer: "Г",
    explanation: m`$AB=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}=\sqrt{(4-1)^2+(2-(-2))^2}$.
$AB=\sqrt{9+16}=\sqrt{25}=5$.
Пастка: 25 — це $AB^2$, а не довжина.
Відповідь: Г.`,
  },
  {
    id: "03",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Дано точки $A(2;\,-1)$ і $B(-1;\,3)$. Знайдіть координати вектора $\overrightarrow{AB}$.`,
    figure: {
      kind: "scene",
      axes: { x: [-2, 3], y: [-2, 4.5], step: 0 },
      items: [
        { t: "vec", a: [2, -1], b: [-1, 3], bold: true },
        { t: "dot", at: [2, -1], label: "A(2; −1)", labelPos: "w" },
        { t: "text", at: [-1, 3], text: "B(−1; 3)", pos: "n" },
      ],
    },
    options: [m`$(3;\,-4)$`, m`$(1;\,2)$`, m`$(-3;\,4)$`, m`$(-3;\,2)$`, m`$(4;\,-3)$`],
    answer: "В",
    explanation: m`Координати вектора — «кінець мінус початок»: $\overrightarrow{AB}(x_B-x_A;\ y_B-y_A)$.
$\overrightarrow{AB}(-1-2;\ 3-(-1))=(-3;\,4)$.
Пастка: $(3;\,-4)$ — це вектор $\overrightarrow{BA}$ (початок мінус кінець).
Відповідь: В.`,
  },
  {
    id: "04",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`На координатній площині зображено вектор $\vec a$ (див. рисунок). Укажіть його координати.`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 4], y: [-1, 4], grid: true },
      items: [{ t: "vec", a: [-2, 1], b: [3, 3], label: "a", bold: true, accent: true }],
    },
    options: [m`$(5;\,2)$`, m`$(2;\,5)$`, m`$(3;\,3)$`, m`$(-5;\,-2)$`, m`$(1;\,4)$`],
    answer: "А",
    explanation: m`За рисунком початок вектора — точка $(-2;\,1)$, кінець — точка $(3;\,3)$.
Координати вектора: $(3-(-2);\ 3-1)=(5;\,2)$.
Пастка: $(3;\,3)$ — координати лише кінця; вони збігаються з координатами вектора, тільки якщо вектор відкладено від початку координат.
Відповідь: А.`,
  },
  {
    id: "05",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`Знайдіть модуль вектора $\vec a(-6;\,8)$.`,
    figure: {
      kind: "scene",
      axes: { x: [-7, 1], y: [-1, 9], step: 2, grid: true },
      items: [{ t: "vec", a: [0, 0], b: [-6, 8], label: "a", bold: true, accent: true }],
    },
    options: ["14", "2", "10", "100", "48"],
    answer: "В",
    explanation: m`$|\vec a|=\sqrt{a_1^2+a_2^2}=\sqrt{(-6)^2+8^2}=\sqrt{36+64}=\sqrt{100}=10$.
Пастки: $14$ і $2$ — суми модулів і координат без квадратів, $100$ — квадрат модуля.
Відповідь: В.`,
  },
  {
    id: "06",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Дано вектори $\vec a(3;\,-2)$ і $\vec b(-1;\,5)$ (див. рисунок). Знайдіть координати вектора $2\vec a-\vec b$.`,
    figure: {
      kind: "scene",
      axes: { x: [-2, 4], y: [-3, 6], grid: true },
      height: 280,
      items: [
        { t: "vec", a: [0, 0], b: [3, -2], label: "a", bold: true },
        { t: "vec", a: [0, 0], b: [-1, 5], label: "b", bold: true },
      ],
    },
    options: [m`$(5;\,1)$`, m`$(7;\,-9)$`, m`$(5;\,-9)$`, m`$(7;\,-1)$`, m`$(4;\,-7)$`],
    answer: "Б",
    explanation: m`$2\vec a=(2\cdot3;\ 2\cdot(-2))=(6;\,-4)$.
$2\vec a-\vec b=(6-(-1);\ -4-5)=(7;\,-9)$.
Пастки: $(5;\,1)$ — це $2\vec a+\vec b$, $(4;\,-7)$ — це $\vec a-\vec b$.
Відповідь: Б.`,
  },
  {
    id: "07",
    type: "mcq",
    difficulty: 1,
    slot: 12,
    text: m`$ABCD$ — паралелограм (див. рисунок). Укажіть вектор, що дорівнює сумі $\overrightarrow{AB}+\overrightarrow{AD}$.`,
    figure: {
      kind: "scene",
      points: { A: [0, 0], B: [1.5, 3], C: [6.5, 3], D: [5, 0] },
      labelPos: { A: "sw", B: "nw", C: "ne", D: "se" },
      items: [
        { t: "vec", a: "A", b: "B", bold: true },
        { t: "vec", a: "A", b: "D", bold: true },
        { t: "seg", a: "B", b: "C" },
        { t: "seg", a: "D", b: "C" },
      ],
    },
    options: [
      m`$\overrightarrow{BD}$`,
      m`$\overrightarrow{AC}$`,
      m`$\overrightarrow{CA}$`,
      m`$\overrightarrow{DB}$`,
      m`$\overrightarrow{AO}$, де $O$ — точка перетину діагоналей`,
    ],
    answer: "Б",
    explanation: m`За правилом паралелограма сума двох векторів зі спільним початком — діагональ паралелограма, що виходить з того самого початку.
Інакше: $\overrightarrow{AD}=\overrightarrow{BC}$, тож $\overrightarrow{AB}+\overrightarrow{AD}=\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}$ (правило трикутника).
Пастка: $\overrightarrow{DB}=\overrightarrow{AB}-\overrightarrow{AD}$ — це різниця.
Відповідь: Б.`,
  },
  {
    id: "08",
    type: "mcq",
    difficulty: 1,
    slot: 8,
    text: m`Укажіть рівняння кола, зображеного на рисунку.`,
    figure: {
      kind: "scene",
      axes: { x: [-6, 2], y: [-3, 5], grid: true },
      items: [
        { t: "circle", c: [-2, 1], r: 3, bold: true },
        { t: "dot", at: [-2, 1] },
      ],
    },
    options: [
      m`$(x-2)^2+(y+1)^2=9$`,
      m`$(x+2)^2+(y-1)^2=3$`,
      m`$(x+2)^2+(y+1)^2=9$`,
      m`$(x+2)^2+(y-1)^2=9$`,
      m`$(x-2)^2+(y-1)^2=9$`,
    ],
    answer: "Г",
    explanation: m`За рисунком центр кола — точка $(-2;\,1)$, радіус $R=3$ (від центра до кола 3 клітинки).
Рівняння кола: $(x-x_0)^2+(y-y_0)^2=R^2$, тобто $(x-(-2))^2+(y-1)^2=3^2$.
$(x+2)^2+(y-1)^2=9$.
Пастка: праворуч стоїть $R^2=9$, а не $R=3$.
Відповідь: Г.`,
  },
  {
    id: "09",
    type: "mcq",
    difficulty: 1,
    slot: 8,
    text: m`На рисунку зображено пряму $y=2x-3$. Графік якої з функцій паралельний цій прямій?`,
    figure: {
      kind: "scene",
      axes: { x: [-2, 4], y: [-4, 4], grid: true },
      items: [{ t: "fn", f: (x) => 2 * x - 3, label: "y = 2x − 3", labelAt: 2.8, bold: true }],
    },
    options: [m`$y=-2x-3$`, m`$y=-\dfrac12x+1$`, m`$y=2x+5$`, m`$y=3x-2$`, m`$y=\dfrac12x-3$`],
    answer: "В",
    explanation: m`Прямі $y=k_1x+b_1$ і $y=k_2x+b_2$ паралельні, якщо $k_1=k_2$ і $b_1\ne b_2$.
Потрібен кутовий коефіцієнт $k=2$: це лише $y=2x+5$, причому $5\ne-3$.
Пастка: $y=-\frac12x+1$ перпендикулярна до даної прямої ($2\cdot(-\frac12)=-1$).
Відповідь: В.`,
  },
  {
    id: "10",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`При якому значенні $m$ вектори $\vec a(3;\,m)$ і $\vec b(-2;\,6)$ перпендикулярні?`,
    options: ["1", "−1", "−9", "9", "4"],
    answer: "А",
    explanation: m`Вектори перпендикулярні, якщо їхній скалярний добуток дорівнює нулю.
$\vec a\cdot\vec b=3\cdot(-2)+m\cdot6=6m-6=0$.
$m=1$.
Пастка: $m=-9$ дає колінеарні вектори $\left(\frac{3}{-2}=\frac{m}{6}\right)$.
Відповідь: А.`,
  },
  {
    id: "11",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`При якому значенні $m$ вектори $\vec a(2;\,-3)$ і $\vec b(m;\,6)$ колінеарні?`,
    options: ["4", "−4", "9", "−9", "3"],
    answer: "Б",
    explanation: m`Ненульові вектори колінеарні, якщо їхні координати пропорційні: $\dfrac{m}{2}=\dfrac{6}{-3}$.
$\dfrac{m}{2}=-2$, $m=-4$. Тоді $\vec b(-4;\,6)=-2\vec a$.
Пастка: $m=9$ — умова перпендикулярності ($2m-18=0$).
Відповідь: Б.`,
  },
  {
    id: "12",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Знайдіть кут між векторами $\vec a(-1;\,1)$ і $\vec b(3;\,0)$ (див. рисунок).`,
    figure: {
      kind: "scene",
      axes: { x: [-2, 4], y: [-1, 2], grid: true },
      items: [
        { t: "vec", a: [0, 0], b: [-1, 1], label: "a", bold: true },
        { t: "vec", a: [0, 0], b: [3, 0], label: "b", bold: true },
        { t: "angle", at: [0, 0], from: [3, 0], to: [-1, 1], label: "?", accent: true },
      ],
    },
    options: ["45°", "90°", "120°", "135°", "150°"],
    answer: "Г",
    explanation: m`$\vec a\cdot\vec b=(-1)\cdot3+1\cdot0=-3$.
$|\vec a|=\sqrt{1+1}=\sqrt2$, $|\vec b|=3$.
$\cos\varphi=\dfrac{-3}{\sqrt2\cdot3}=-\dfrac{1}{\sqrt2}=-\dfrac{\sqrt2}{2}$, отже, $\varphi=135°$.
Скалярний добуток від'ємний — кут тупий, тому $45°$ не підходить.
Відповідь: Г.`,
  },
  {
    id: "13",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`$|\vec a|=4$, $|\vec b|=3$, кут між векторами $\vec a$ і $\vec b$ дорівнює $120°$ (див. рисунок). Знайдіть скалярний добуток $\vec a\cdot\vec b$.`,
    figure: {
      kind: "scene",
      points: { _O: [0, 0], _A: [4, 0], _B: [3 * Math.cos((2 * Math.PI) / 3), 3 * Math.sin((2 * Math.PI) / 3)] },
      items: [
        { t: "vec", a: "_O", b: "_A", label: "a", bold: true },
        { t: "vec", a: "_O", b: "_B", label: "b", bold: true },
        { t: "angle", at: "_O", from: "_A", to: "_B", label: "120°" },
      ],
    },
    options: ["6", "−6", m`$6\sqrt3$`, m`$-6\sqrt3$`, "12"],
    answer: "Б",
    explanation: m`$\vec a\cdot\vec b=|\vec a|\,|\vec b|\cos\varphi=4\cdot3\cdot\cos120°$.
$\cos120°=-\dfrac12$, тому $\vec a\cdot\vec b=12\cdot\left(-\dfrac12\right)=-6$.
Відповідь: Б.`,
  },
  {
    id: "14",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`$ABCD$ — паралелограм, $A(-2;\,-1)$, $B(1;\,3)$, $C(6;\,3)$ (див. рисунок). Знайдіть координати вершини $D$.`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 7], y: [-2, 4], step: 0 },
      items: [
        { t: "seg", a: [-2, -1], b: [1, 3] },
        { t: "seg", a: [1, 3], b: [6, 3] },
        { t: "dot", at: [-2, -1], label: "A(−2; −1)", labelPos: "s" },
        { t: "dot", at: [1, 3], label: "B(1; 3)", labelPos: "n" },
        { t: "dot", at: [6, 3], label: "C(6; 3)", labelPos: "n" },
      ],
    },
    options: [m`$(9;\,7)$`, m`$(-7;\,-1)$`, m`$(3;\,-1)$`, m`$(4;\,-1)$`, m`$(2;\,0)$`],
    answer: "В",
    explanation: m`У паралелограмі $\overrightarrow{AD}=\overrightarrow{BC}$.
$\overrightarrow{BC}(6-1;\ 3-3)=(5;\,0)$.
$D=(-2+5;\ -1+0)=(3;\,-1)$.
Перевірка: середина $AC$ — $(2;\,1)$, середина $BD$ — $\left(\frac{1+3}{2};\ \frac{3-1}{2}\right)=(2;\,1)$ ✓.
Відповідь: В.`,
  },
  {
    id: "15",
    type: "mcq",
    difficulty: 2,
    slot: 8,
    text: m`Укажіть рівняння прямої, що проходить через точки $A(-1;\,5)$ і $B(2;\,-1)$.`,
    figure: {
      kind: "scene",
      axes: { x: [-4, 3], y: [-2, 6], step: 0 },
      items: [
        { t: "line", a: [-1, 5], b: [2, -1] },
        { t: "dot", at: [-1, 5], label: "A(−1; 5)", labelPos: "w" },
        { t: "dot", at: [2, -1], label: "B(2; −1)", labelPos: "e" },
      ],
    },
    options: [m`$y=2x+7$`, m`$y=-2x+3$`, m`$y=-\dfrac12x+4{,}5$`, m`$y=-3x+5$`, m`$y=-2x+5$`],
    answer: "Б",
    explanation: m`Кутовий коефіцієнт: $k=\dfrac{y_B-y_A}{x_B-x_A}=\dfrac{-1-5}{2-(-1)}=\dfrac{-6}{3}=-2$.
Підставляємо $A$ в $y=-2x+b$: $5=-2\cdot(-1)+b$, $b=3$.
Пряма: $y=-2x+3$. Перевірка для $B$: $-2\cdot2+3=-1$ ✓.
Варіанти А і В проходять лише через $A$, Г — лише через $B$.
Відповідь: Б.`,
  },
  {
    id: "16",
    type: "mcq",
    difficulty: 2,
    slot: 8,
    text: m`Укажіть рівняння прямої, зображеної на рисунку.`,
    figure: {
      kind: "scene",
      axes: { x: [-2, 4], y: [-3, 5], grid: true },
      items: [
        { t: "fn", f: (x) => 2 * x - 2, bold: true },
        { t: "dot", at: [0, -2] },
        { t: "dot", at: [3, 4] },
      ],
    },
    options: [m`$y=2x+2$`, m`$y=-2x-2$`, m`$y=\dfrac12x-2$`, m`$y=2x-2$`, m`$y=-2x+2$`],
    answer: "Г",
    explanation: m`Пряма перетинає вісь $Oy$ у точці $(0;\,-2)$, отже, $b=-2$.
Вона проходить і через точку $(3;\,4)$: $k=\dfrac{4-(-2)}{3-0}=2$ (пряма зростає — $k>0$).
Рівняння: $y=2x-2$.
Відповідь: Г.`,
  },
  {
    id: "17",
    type: "mcq",
    difficulty: 2,
    slot: 12,
    text: m`Вектор $\vec b$ співнапрямлений з вектором $\vec a(3;\,4)$, а $|\vec b|=10$. Знайдіть координати вектора $\vec b$.`,
    options: [m`$(30;\,40)$`, m`$(-6;\,-8)$`, m`$(8;\,6)$`, m`$(13;\,14)$`, m`$(6;\,8)$`],
    answer: "Д",
    explanation: m`Співнапрямлений вектор: $\vec b=\lambda\vec a$, $\lambda>0$.
$|\vec a|=\sqrt{9+16}=5$, тому $\lambda=\dfrac{10}{5}=2$.
$\vec b=(6;\,8)$.
Пастка: $(-6;\,-8)$ має той самий модуль, але протилежно напрямлений.
Відповідь: Д.`,
  },
  {
    id: "18",
    type: "matching",
    difficulty: 2,
    text: m`Дано точки $A(1;\,2)$, $B(4;\,6)$, $C(5;\,-1)$ (див. рисунок). Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      axes: { x: [0, 6], y: [-2, 7], grid: true },
      items: [
        { t: "poly", pts: [[1, 2], [4, 6], [5, -1]] },
        { t: "dot", at: [1, 2], label: "A", labelPos: "w" },
        { t: "dot", at: [4, 6], label: "B", labelPos: "n" },
        { t: "dot", at: [5, -1], label: "C", labelPos: "e" },
      ],
    },
    rows: [m`Довжина відрізка $AB$`, m`Скалярний добуток $\overrightarrow{AB}\cdot\overrightarrow{AC}$`, m`Довжина відрізка $BC$`],
    options: ["0", "5", m`$5\sqrt2$`, "7", "25"],
    answer: ["Б", "А", "В"],
    explanation: m`$\overrightarrow{AB}(3;\,4)$, $\overrightarrow{AC}(4;\,-3)$, $\overrightarrow{BC}(1;\,-7)$.
1) $AB=\sqrt{9+16}=5$ — Б.
2) $\overrightarrow{AB}\cdot\overrightarrow{AC}=3\cdot4+4\cdot(-3)=0$ — А (кут $A$ прямий).
3) $BC=\sqrt{1+49}=\sqrt{50}=5\sqrt2$ — В.
Відповідь: 1 — Б, 2 — А, 3 — В.`,
  },
  {
    id: "19",
    type: "matching",
    difficulty: 2,
    text: m`Установіть відповідність між прямою (1–3) та її властивістю (А–Д).`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 3], y: [-3, 4], grid: true },
      items: [{ t: "fn", f: (x) => 2 * x, label: "y = 2x", labelAt: 1.6, dash: true }],
    },
    rows: [m`$y=2x+4$`, m`$y=-\dfrac12x+1$`, m`$y=-3x$`],
    options: [
      "проходить через початок координат",
      m`паралельна осі $Ox$`,
      m`перпендикулярна до прямої $y=2x$`,
      m`паралельна прямій $y=2x$`,
      m`перетинає вісь $Oy$ у точці $(0;\,-3)$`,
    ],
    answer: ["Г", "В", "А"],
    explanation: m`1) $y=2x+4$: $k=2$, як у прямої $y=2x$, а $b=4\ne0$ — прямі паралельні — Г.
2) $y=-\frac12x+1$: $2\cdot\left(-\frac12\right)=-1$ — пряма перпендикулярна до $y=2x$ — В.
3) $y=-3x$: $b=0$, при $x=0$ маємо $y=0$ — проходить через початок координат — А.
Варіант Б ($k=0$) і Д ($b=-3$) жодній прямій не підходять.
Відповідь: 1 — Г, 2 — В, 3 — А.`,
  },
  {
    id: "20",
    type: "matching",
    difficulty: 3,
    text: m`Дано вектори $\vec a(2;\,-1)$ і $\vec b(1;\,3)$ (див. рисунок). Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 3], y: [-2, 4], grid: true },
      items: [
        { t: "vec", a: [0, 0], b: [2, -1], label: "a", bold: true },
        { t: "vec", a: [0, 0], b: [1, 3], label: "b", bold: true },
      ],
    },
    rows: [m`$\vec a\cdot\vec b$`, m`$|\vec a+\vec b|$`, m`$|2\vec a-\vec b|$`],
    options: ["−1", "1", m`$\sqrt{13}$`, "5", m`$\sqrt{34}$`],
    answer: ["А", "В", "Д"],
    explanation: m`1) $\vec a\cdot\vec b=2\cdot1+(-1)\cdot3=-1$ — А.
2) $\vec a+\vec b=(3;\,2)$, $|\vec a+\vec b|=\sqrt{9+4}=\sqrt{13}$ — В.
3) $2\vec a-\vec b=(4-1;\ -2-3)=(3;\,-5)$, $|2\vec a-\vec b|=\sqrt{9+25}=\sqrt{34}$ — Д.
Відповідь: 1 — А, 2 — В, 3 — Д.`,
  },
  {
    id: "21",
    type: "matching",
    difficulty: 3,
    text: m`Дано коло $(x-3)^2+(y+4)^2=25$. Установіть відповідність між величиною (1–3) та її значенням (А–Д).`,
    rows: ["Радіус кола", "Ордината центра кола", m`Кількість спільних точок кола з віссю $Ox$`],
    options: ["−4", "2", "5", "4", "1"],
    answer: ["В", "А", "Б"],
    explanation: m`Центр кола — $(3;\,-4)$, $R^2=25$.
1) $R=5$ — В.
2) Ордината центра $-4$ — А (не 4: у рівнянні $y+4=y-(-4)$).
3) Відстань від центра до осі $Ox$ дорівнює $|-4|=4<5$, тому коло перетинає вісь $Ox$ у двох точках. Перевірка: $y=0$: $(x-3)^2+16=25$, $x-3=\pm3$, $x=0$ або $x=6$ — Б.
Відповідь: 1 — В, 2 — А, 3 — Б.`,
  },
  {
    id: "22",
    type: "open",
    difficulty: 3,
    text: m`Дано вектори $\vec a(1;\,2)$ і $\vec b(3;\,-1)$. Обчисліть скалярний добуток $(\vec a+2\vec b)\cdot(\vec a-\vec b)$.`,
    answer: "-14",
    explanation: m`$\vec a+2\vec b=(1+6;\ 2-2)=(7;\,0)$.
$\vec a-\vec b=(1-3;\ 2+1)=(-2;\,3)$.
$(\vec a+2\vec b)\cdot(\vec a-\vec b)=7\cdot(-2)+0\cdot3=-14$.
Перевірка іншим способом: $|\vec a|^2+\vec a\cdot\vec b-2|\vec b|^2=5+1-20=-14$.
Відповідь: −14.`,
  },
  {
    id: "23",
    type: "open",
    difficulty: 3,
    text: m`На осі $Ox$ знайдіть точку, рівновіддалену від точок $A(1;\,3)$ і $B(5;\,1)$ (див. рисунок). У відповідь запишіть абсцису цієї точки.`,
    figure: {
      kind: "scene",
      axes: { x: [-1, 6], y: [-1, 4], grid: true },
      items: [
        { t: "dot", at: [1, 3], label: "A", labelPos: "n" },
        { t: "dot", at: [5, 1], label: "B", labelPos: "n" },
      ],
    },
    answer: "2",
    explanation: m`Шукана точка $M(x;\,0)$. Умова: $MA=MB$, тобто $MA^2=MB^2$.
$(x-1)^2+3^2=(x-5)^2+1^2$.
$x^2-2x+10=x^2-10x+26$.
$8x=16$, $x=2$.
Перевірка: $MA^2=1+9=10$, $MB^2=9+1=10$ ✓.
Відповідь: 2.`,
  },
  {
    id: "24",
    type: "open",
    difficulty: 3,
    text: m`Знайдіть площу трикутника з вершинами $A(-2;\,0)$, $B(4;\,2)$, $C(1;\,4)$ (див. рисунок).`,
    figure: {
      kind: "scene",
      axes: { x: [-3, 5], y: [-1, 5], grid: true },
      items: [
        { t: "poly", pts: [[-2, 0], [4, 2], [1, 4]], fill: true },
        { t: "dot", at: [-2, 0], label: "A", labelPos: "nw" },
        { t: "dot", at: [4, 2], label: "B", labelPos: "e" },
        { t: "dot", at: [1, 4], label: "C", labelPos: "n" },
      ],
    },
    answer: "9",
    explanation: m`Опишемо навколо трикутника прямокутник зі сторонами на прямих $x=-2$, $x=4$, $y=0$, $y=4$: його площа $6\cdot4=24$.
Від нього відрізаються три прямокутні трикутники:
- під $AB$: катети 6 і 2, площа $\frac12\cdot6\cdot2=6$;
- над $AC$: катети 3 і 4, площа $\frac12\cdot3\cdot4=6$;
- над $BC$: катети 3 і 2, площа $\frac12\cdot3\cdot2=3$.
$S_{ABC}=24-6-6-3=9$.
Відповідь: 9.`,
  },
  {
    id: "25",
    type: "open",
    difficulty: 3,
    text: m`Дано вектори $\vec a(4;\,-3)$ і $\vec b(1;\,2)$. При якому значенні $k$ вектор $\vec a+k\vec b$ перпендикулярний до вектора $\vec b$?`,
    answer: "0.4",
    explanation: m`$\vec a+k\vec b=(4+k;\ -3+2k)$.
Умова перпендикулярності: $(\vec a+k\vec b)\cdot\vec b=0$.
$(4+k)\cdot1+(-3+2k)\cdot2=0$.
$4+k-6+4k=0$, $5k=2$, $k=0{,}4$.
Відповідь: 0,4.`,
  },
];

export default tasks;
