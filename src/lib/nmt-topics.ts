/**
 * НМТ topics for practice. Sections follow the official ЗНО/НМТ mathematics program (МОН order
 * № 1513, 04.12.2019 — НМТ content follows it); topics split it into practice-sized pieces.
 *
 * Theory is split the way the exam is: `ref` — formulas printed in the official reference sheet
 * (довідкові матеріали НМТ-2026: worth knowing where they are), `memo` — what is NOT in the sheet
 * and has to be known by heart. `seen` — where the topic came up: Д26 = demo 2026, Н25 = НМТ-2025.
 */

const m = String.raw;

export type NmtSectionId = "numbers" | "equations" | "functions" | "stats" | "plane" | "solid";

export interface NmtSection {
  id: NmtSectionId;
  name: string;
  /** Old bank topics (lib/topics.ts) whose untagged questions belong here, for mixed practice. */
  legacy: string[];
}

export interface NmtTopic {
  id: string;
  section: NmtSectionId;
  name: string;
  /** Formulas from the official reference sheet. */
  ref: string[];
  /** To know by heart (not in the sheet). */
  memo: string[];
  /** Common traps. */
  traps?: string[];
  /** Where it came up in real variants. */
  seen?: string;
}

export const NMT_SECTIONS: NmtSection[] = [
  { id: "numbers", name: "Числа і вирази", legacy: ["numbers"] },
  { id: "equations", name: "Рівняння, нерівності та їх системи", legacy: ["equations"] },
  { id: "functions", name: "Функції", legacy: ["algebra"] },
  { id: "stats", name: "Комбінаторика, ймовірність, статистика", legacy: ["probability", "statistics"] },
  { id: "plane", name: "Планіметрія", legacy: ["geometry"] },
  { id: "solid", name: "Стереометрія", legacy: ["geometry"] },
];

export const NMT_TOPICS: NmtTopic[] = [
  // ── Числа і вирази ─────────────────────────────────────────────
  {
    id: "real-numbers",
    section: "numbers",
    name: "Числа, степені, корені, модуль",
    ref: [
      m`$a^0=1\ (a\ne0)$, $a^{-n}=\dfrac{1}{a^n}$`,
      m`$a^{\frac{m}{n}}=\sqrt[n]{a^m}$, $a>0$`,
      m`$a^x\cdot a^y=a^{x+y}$, $\dfrac{a^x}{a^y}=a^{x-y}$, $(a^x)^y=a^{xy}$`,
      m`$\sqrt{a^2}=|a|$; $|a|=a$, якщо $a\ge0$, і $|a|=-a$, якщо $a<0$`,
    ],
    memo: [
      m`Ознаки подільності: на 2 — остання цифра парна; на 5 — 0 або 5; на 10 — 0; на 3 і 9 — сума цифр ділиться на 3 (9)`,
      m`$\sqrt[n]{a}\cdot\sqrt[n]{b}=\sqrt[n]{ab}$, $\sqrt[n]{\sqrt[k]{a}}=\sqrt[nk]{a}$ ($a,b\ge0$)`,
      m`$\sqrt[n]{a^n}=a$ для непарного $n$ і $|a|$ для парного`,
      m`НСД — найбільший спільний дільник, НСК — найменше спільне кратне; $\text{НСД}\cdot\text{НСК}=a\cdot b$`,
    ],
    traps: [m`$\sqrt{(-3)^2}=3$, а не $-3$`, m`$(-2)^4=16$, але $-2^4=-16$`],
    seen: "Д26 №9, №17 · Н25 №4, №17",
  },
  {
    id: "percent",
    section: "numbers",
    name: "Відношення, пропорції, відсотки",
    ref: [],
    memo: [
      m`$p\%$ від числа $a$: $a\cdot\dfrac{p}{100}$; число, $p\%$ якого дорівнюють $b$: $b:\dfrac{p}{100}$`,
      m`Збільшити на $p\%$ — помножити на $1+\dfrac{p}{100}$; зменшити — на $1-\dfrac{p}{100}$`,
      m`Пропорція $\dfrac{a}{b}=\dfrac{c}{d}\ \Rightarrow\ ad=bc$`,
      m`Відношення $m:n$ — це $m+n$ рівних частин; сума величин ділиться на $m+n$`,
    ],
    traps: [m`Послідовні зміни у відсотках не додаються: $+20\%$, потім $-20\%$ дає $0{,}96$ від початкового`],
    seen: "Д26 №3, №7 · Н25 №7",
  },
  {
    id: "expressions",
    section: "numbers",
    name: "Раціональні вирази, скорочене множення",
    ref: [
      m`$a^2-b^2=(a-b)(a+b)$`,
      m`$(a\pm b)^2=a^2\pm2ab+b^2$`,
      m`$ax^2+bx+c=a(x-x_1)(x-x_2)$`,
    ],
    memo: [
      m`$a^3-b^3=(a-b)(a^2+ab+b^2)$, $a^3+b^3=(a+b)(a^2-ab+b^2)$`,
      m`Скорочуйте дріб лише на спільний множник: спершу розкладіть чисельник і знаменник`,
      m`Знаменник не може дорівнювати нулю — це обмеження зберігається після скорочення`,
    ],
    traps: [m`$(2x-5)^2\ne4x^2-25$`, m`$\dfrac{a+b}{a}\ne b$ — скорочувати доданки не можна`],
    seen: "Д26 №14 · Н25 №13",
  },
  {
    id: "logarithms",
    section: "numbers",
    name: "Логарифми",
    ref: [
      m`$a^{\log_a b}=b$, $\log_a a=1$, $\log_a1=0$ ($a>0$, $a\ne1$, $b>0$)`,
      m`$\log_a(bc)=\log_ab+\log_ac$, $\log_a\dfrac{b}{c}=\log_ab-\log_ac$`,
      m`$\log_ab^n=n\log_ab$, $\log_{a^k}b=\dfrac1k\log_ab$`,
    ],
    memo: [
      m`Означення: $\log_ab=c\ \Leftrightarrow\ a^c=b$`,
      m`Перехід до іншої основи: $\log_ab=\dfrac{\log_cb}{\log_ca}$`,
      m`$\lg b=\log_{10}b$, $\ln b=\log_eb$`,
    ],
    traps: [m`$\log_a(b+c)\ne\log_ab+\log_ac$`],
    seen: "Н25 №9",
  },
  {
    id: "trig-expressions",
    section: "numbers",
    name: "Тригонометричні вирази",
    ref: [
      m`$\sin^2\alpha+\cos^2\alpha=1$, $1+\mathrm{tg}^2\alpha=\dfrac{1}{\cos^2\alpha}$, $\mathrm{tg}\,\alpha=\dfrac{\sin\alpha}{\cos\alpha}$`,
      m`$\sin2\alpha=2\sin\alpha\cos\alpha$, $\cos2\alpha=\cos^2\alpha-\sin^2\alpha$`,
      m`Формули зведення лише для $90°+\alpha$ і $180°-\alpha$, таблиця значень для $0,\ \frac\pi6,\ \frac\pi4,\ \frac\pi3,\ \frac\pi2,\ \pi,\ \frac{3\pi}2,\ 2\pi$`,
    ],
    memo: [
      m`$\sin(-\alpha)=-\sin\alpha$, $\cos(-\alpha)=\cos\alpha$, $\mathrm{tg}(-\alpha)=-\mathrm{tg}\,\alpha$`,
      m`$\pi$ рад $=180°$; знаки $\sin$ і $\cos$ за чвертями одиничного кола`,
      m`$\mathrm{ctg}\,\alpha=\dfrac{\cos\alpha}{\sin\alpha}$, $\mathrm{tg}\,\alpha\cdot\mathrm{ctg}\,\alpha=1$`,
    ],
    seen: "Н25 №17",
  },

  // ── Рівняння, нерівності та їх системи ─────────────────────────
  {
    id: "linear-quadratic",
    section: "equations",
    name: "Лінійні й квадратні рівняння, нерівності, системи",
    ref: [
      m`$D=b^2-4ac$, $x_{1,2}=\dfrac{-b\pm\sqrt D}{2a}$ при $D>0$; $x=-\dfrac{b}{2a}$ при $D=0$`,
    ],
    memo: [
      m`Теорема Вієта: $x_1+x_2=-\dfrac ba$, $x_1x_2=\dfrac ca$`,
      m`Множення або ділення нерівності на від'ємне число змінює знак нерівності`,
      m`Квадратна нерівність: знайти корені, позначити на прямій і вибрати проміжки за знаком (метод інтервалів)`,
      m`Розв'язок системи нерівностей — переріз розв'язків кожної`,
    ],
    traps: [m`$x^2+4\ge0$ виконується для всіх $x$ — тоді відповідь системи дає друга нерівність`],
    seen: "Д26 №13 · Н25 №3, №11",
  },
  {
    id: "rational-irrational",
    section: "equations",
    name: "Раціональні та ірраціональні рівняння",
    ref: [],
    memo: [
      m`$\dfrac{f(x)}{g(x)}=0\ \Leftrightarrow\ f(x)=0,\ g(x)\ne0$`,
      m`$\sqrt{f(x)}=g(x)\ \Rightarrow\ f(x)=g(x)^2$ і $g(x)\ge0$`,
      m`Під коренем парного степеня — лише невід'ємні вирази (ОДЗ)`,
    ],
    traps: [m`Після піднесення до квадрата з'являються сторонні корені — перевіряйте`],
    seen: "Н25 №22",
  },
  {
    id: "exp-log-equations",
    section: "equations",
    name: "Показникові й логарифмічні рівняння та нерівності",
    ref: [m`Властивості степенів і логарифмів — у довідці`],
    memo: [
      m`$a^{f(x)}=a^{g(x)}\ \Leftrightarrow\ f(x)=g(x)$`,
      m`$\log_af(x)=\log_ag(x)\ \Leftrightarrow\ f(x)=g(x)>0$`,
      m`При $a>1$ знак нерівності зберігається, при $0<a<1$ — змінюється на протилежний`,
      m`$a^x>0$ для всіх $x$`,
    ],
    traps: [m`Забута ОДЗ логарифма: вираз під логарифмом має бути додатним`],
    seen: "Д26 №4 · Н25 №14",
  },
  {
    id: "trig-equations",
    section: "equations",
    name: "Тригонометричні рівняння",
    ref: [m`Таблиця значень тригонометричних функцій — у довідці`],
    memo: [
      m`$\sin x=a$: $x=(-1)^n\arcsin a+\pi n$; $\cos x=a$: $x=\pm\arccos a+2\pi n$ ($|a|\le1$)`,
      m`$\mathrm{tg}\,x=a$: $x=\mathrm{arctg}\,a+\pi n$`,
      m`$\sin x=0$: $x=\pi n$; $\cos x=0$: $x=\dfrac\pi2+\pi n$; $\cos x=1$: $x=2\pi n$`,
      m`Корені на проміжку зручно рахувати на одиничному колі`,
    ],
    traps: [m`$\sin x=2$ коренів не має: $|\sin x|\le1$`],
    seen: "Д26 №11",
  },
  {
    id: "parameters",
    section: "equations",
    name: "Задачі з параметром",
    ref: [],
    memo: [
      m`Заміна $t=a^x$ дає $t>0$ — корені рівняння в $t$ мають бути додатними`,
      m`Квадратне рівняння має корені $\Leftrightarrow D\ge0$`,
      m`Розглядайте окремо випадок, коли старший коефіцієнт дорівнює нулю`,
      m`Графічний метод: кількість коренів — кількість точок перетину графіків`,
    ],
    seen: "Д26 №22 · Н25 №22",
  },

  // ── Функції ────────────────────────────────────────────────────
  {
    id: "progressions",
    section: "functions",
    name: "Арифметична й геометрична прогресії",
    ref: [
      m`$a_n=a_1+d(n-1)$, $S_n=\dfrac{a_1+a_n}{2}\cdot n$`,
      m`$b_n=b_1q^{n-1}$, $S_n=\dfrac{b_1(q^n-1)}{q-1}$ ($q\ne1$)`,
    ],
    memo: [
      m`$a_m-a_k=(m-k)d$`,
      m`$a_n=\dfrac{a_{n-1}+a_{n+1}}{2}$, $b_n^2=b_{n-1}b_{n+1}$`,
      m`Нескінченно спадна геометрична прогресія: $S=\dfrac{b_1}{1-q}$, $|q|<1$`,
    ],
    seen: "Н25 №12",
  },
  {
    id: "function-graphs",
    section: "functions",
    name: "Функції, властивості, графіки",
    ref: [],
    memo: [
      m`$y=f(x-a)$ — зсув графіка на $a$ вправо; $y=f(x)+b$ — на $b$ вгору`,
      m`Парна: $f(-x)=f(x)$, графік симетричний відносно $Oy$; непарна: $f(-x)=-f(x)$, відносно початку координат`,
      m`Парабола $y=ax^2+bx+c$: вершина при $x_0=-\dfrac{b}{2a}$; $a>0$ — гілки вгору`,
      m`$y=a^x$ і $y=\log_ax$ зростають при $a>1$ і спадають при $0<a<1$`,
      m`Область визначення: знаменник $\ne0$, під коренем парного степеня $\ge0$, під логарифмом $>0$`,
    ],
    seen: "Д26 №6, №16 · Н25 №6, №16",
  },
  {
    id: "derivative",
    section: "functions",
    name: "Похідна, дотична",
    ref: [
      m`Таблиця похідних: $(x^\alpha)'=\alpha x^{\alpha-1}$, $(e^x)'=e^x$, $(\sin x)'=\cos x$, …`,
      m`$(u\pm v)'$, $(uv)'=u'v+uv'$, $\left(\dfrac uv\right)'=\dfrac{u'v-uv'}{v^2}$`,
    ],
    memo: [
      m`$f'(x_0)$ — кутовий коефіцієнт дотичної: $k=\mathrm{tg}\,\alpha$`,
      m`Паралельні прямі мають однакові кутові коефіцієнти`,
      m`Дотична: $y=f(x_0)+f'(x_0)(x-x_0)$`,
      m`Фізичний зміст: $v(t)=s'(t)$, $a(t)=v'(t)$; складена функція: $(f(g(x)))'=f'(g(x))\cdot g'(x)$`,
    ],
    seen: "Д26 №19 · Н25 №19",
  },
  {
    id: "derivative-analysis",
    section: "functions",
    name: "Дослідження функції похідною",
    ref: [],
    memo: [
      m`$f'(x)>0$ на проміжку — функція зростає; $f'(x)<0$ — спадає`,
      m`Критичні точки: $f'(x)=0$ або не існує`,
      m`Максимум — похідна змінює знак з «+» на «−», мінімум — з «−» на «+»`,
      m`Найбільше й найменше значення на відрізку — серед значень у критичних точках і на кінцях`,
    ],
    seen: "Д26 №16",
  },
  {
    id: "integral",
    section: "functions",
    name: "Первісна та інтеграл",
    ref: [
      m`Таблиця первісних: $x^\alpha\to\dfrac{x^{\alpha+1}}{\alpha+1}+C$, $\dfrac1x\to\ln|x|+C$, $e^x\to e^x+C$, …`,
      m`$\int_a^b f(x)\,dx=F(b)-F(a)$ — формула Ньютона–Лейбніца`,
    ],
    memo: [
      m`Площа під графіком ($f\ge0$): $S=\int_a^bf(x)\,dx$`,
      m`Між графіками, де $f\ge g$: $S=\int_a^b(f(x)-g(x))\,dx$`,
      m`Межі інтегрування — абсциси точок перетину графіків`,
    ],
    seen: "Д26 №12",
  },

  // ── Комбінаторика, ймовірність, статистика ─────────────────────
  {
    id: "combinatorics",
    section: "stats",
    name: "Комбінаторика",
    ref: [m`$P_n=n!$, $A_n^k=\dfrac{n!}{(n-k)!}$, $C_n^k=\dfrac{n!}{k!\,(n-k)!}$`],
    memo: [
      m`Правило добутку: «і … і» — множимо; правило суми: «або … або» — додаємо`,
      m`Порядок важливий — розміщення $A_n^k$; не важливий — комбінації $C_n^k$`,
    ],
    seen: "Д26 №20",
  },
  {
    id: "probability",
    section: "stats",
    name: "Ймовірність",
    ref: [m`$P(A)=\dfrac kn$`],
    memo: [
      m`$0\le P(A)\le1$; протилежна подія: $P(\bar A)=1-P(A)$`,
      m`$n$ — усі рівноможливі наслідки, $k$ — сприятливі; рахуйте їх тим самим способом`,
    ],
    seen: "Н25 №20",
  },
  {
    id: "statistics",
    section: "stats",
    name: "Статистика, діаграми й графіки",
    ref: [],
    memo: [
      m`Середнє значення — сума всіх даних, поділена на їх кількість`,
      m`Мода — значення, що трапляється найчастіше; медіана — середнє в упорядкованому ряді (при парній кількості — півсума двох середніх)`,
      m`Розмах — різниця найбільшого й найменшого значень`,
      m`На діаграмі спершу прочитайте підписи осей і ціну поділки`,
    ],
    seen: "Д26 №1 · Н25 №1",
  },

  // ── Планіметрія ────────────────────────────────────────────────
  {
    id: "angles-lines",
    section: "plane",
    name: "Кути, паралельні прямі, переміщення",
    ref: [m`$\alpha+\beta+\gamma=180°$ — сума кутів трикутника`],
    memo: [
      m`Суміжні кути в сумі дають $180°$, вертикальні — рівні`,
      m`Паралельні прямі й січна: різносторонні та відповідні кути рівні, односторонні в сумі $180°$`,
      m`Зовнішній кут трикутника дорівнює сумі двох внутрішніх, не суміжних із ним`,
      m`Теорема Фалеса: паралельні прямі відтинають на сторонах кута пропорційні відрізки`,
    ],
    seen: "Д26 №2",
  },
  {
    id: "triangles",
    section: "plane",
    name: "Трикутники",
    ref: [
      m`$a^2=b^2+c^2-2bc\cos\alpha$, $\dfrac{a}{\sin\alpha}=2R$`,
      m`$S=\dfrac12ah_a=\dfrac12bc\sin\alpha=\sqrt{p(p-a)(p-b)(p-c)}$`,
      m`Прямокутний: $a^2+b^2=c^2$, $\sin\alpha=\dfrac ac$, $\cos\alpha=\dfrac bc$, $\mathrm{tg}\,\alpha=\dfrac ab$`,
    ],
    memo: [
      m`Медіана ділить сторону навпіл і трикутник — на два рівновеликі`,
      m`Бісектриса ділить кут навпіл, а протилежну сторону — пропорційно прилеглим сторонам`,
      m`Середня лінія паралельна стороні й дорівнює її половині`,
      m`Проти більшої сторони лежить більший кут; кожна сторона менша за суму двох інших`,
      m`Подібні фігури: відношення площ $=k^2$; радіус вписаного кола $r=\dfrac Sp$`,
      m`У прямокутному трикутнику центр описаного кола — середина гіпотенузи`,
    ],
    seen: "Д26 №10 · Н25 №10",
  },
  {
    id: "quadrilaterals",
    section: "plane",
    name: "Чотирикутники й многокутники",
    ref: [
      m`Паралелограм: $S=ab\sin\gamma=ah_a$; ромб: $S=\dfrac12d_1d_2$; трапеція: $S=\dfrac{a+b}{2}h$`,
    ],
    memo: [
      m`Сума кутів опуклого $n$-кутника: $180°(n-2)$`,
      m`Паралелограм: діагоналі точкою перетину діляться навпіл; прямокутник — діагоналі рівні; ромб — перпендикулярні й ділять кути навпіл`,
      m`Середня лінія трапеції: $\dfrac{a+b}{2}$`,
      m`Вписаний у коло чотирикутник: сума протилежних кутів $180°$; описаний — суми протилежних сторін рівні`,
    ],
    seen: "Д26 №18 · Н25 №15, №18",
  },
  {
    id: "circle",
    section: "plane",
    name: "Коло і круг",
    ref: [m`$L=2\pi R$, $S=\pi R^2$, $(x-x_0)^2+(y-y_0)^2=R^2$`],
    memo: [
      m`Вписаний кут дорівнює половині центрального, що спирається на ту саму дугу`,
      m`Вписаний кут, що спирається на діаметр, — прямий`,
      m`Дотична перпендикулярна до радіуса в точці дотику`,
      m`Довжина дуги $\alpha°$: $\dfrac{\pi R\alpha}{180}$; площа сектора: $\dfrac{\pi R^2\alpha}{360}$`,
    ],
    seen: "Д26 №15 · Н25 №2",
  },
  {
    id: "plane-vectors",
    section: "plane",
    name: "Координати й вектори на площині",
    ref: [
      m`Середина відрізка: $x_0=\dfrac{x_1+x_2}{2}$; $\overrightarrow{AB}(x_2-x_1;\ y_2-y_1)$`,
      m`$|\overrightarrow{AB}|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$; $\vec a\cdot\vec b=a_1b_1+a_2b_2=|\vec a||\vec b|\cos\varphi$`,
    ],
    memo: [
      m`Пряма: $y=kx+b$; паралельні прямі — рівні $k$`,
      m`Колінеарні вектори — координати пропорційні; перпендикулярні — $\vec a\cdot\vec b=0$`,
    ],
    seen: "Н25 №16",
  },

  // ── Стереометрія ───────────────────────────────────────────────
  {
    id: "space-lines",
    section: "solid",
    name: "Прямі та площини у просторі",
    ref: [],
    memo: [
      m`Мимобіжні прямі не перетинаються й не паралельні (не лежать в одній площині)`,
      m`Пряма перпендикулярна до площини, якщо вона перпендикулярна до двох прямих площини, що перетинаються`,
      m`Через точку поза площиною проходить рівно одна площина, паралельна даній`,
      m`Дві прямі, що перетинаються, лежать в одній площині`,
      m`Теорема про три перпендикуляри`,
    ],
    seen: "Д26 №5 · Н25 №5",
  },
  {
    id: "polyhedra",
    section: "solid",
    name: "Многогранники",
    ref: [
      m`Пряма призма: $V=S_\text{осн}H$, $S_\text{б}=P_\text{осн}H$`,
      m`Правильна піраміда: $V=\dfrac13S_\text{осн}H$, $S_\text{б}=\dfrac12P_\text{осн}m$`,
    ],
    memo: [
      m`Повна поверхня = бічна + площі основ`,
      m`Діагональний переріз прямої призми — прямокутник з висотою $H$`,
      m`Вершина правильної піраміди проєктується в центр основи`,
      m`Діагональ прямокутного паралелепіпеда: $d^2=a^2+b^2+c^2$`,
    ],
    seen: "Д26 №21 · Н25 №21",
  },
  {
    id: "solids-of-rotation",
    section: "solid",
    name: "Тіла обертання",
    ref: [
      m`Циліндр: $V=\pi R^2H$, $S_\text{б}=2\pi RH$; конус: $V=\dfrac13\pi R^2H$, $S_\text{б}=\pi RL$`,
      m`Куля: $V=\dfrac43\pi R^3$, сфера: $S=4\pi R^2$`,
    ],
    memo: [
      m`Осьовий переріз циліндра — прямокутник $2R\times H$, конуса — рівнобедрений трикутник`,
      m`Конус: $L^2=R^2+H^2$`,
      m`Переріз кулі площиною — круг радіуса $r=\sqrt{R^2-d^2}$`,
    ],
    seen: "Н25 №21",
  },
  {
    id: "space-vectors",
    section: "solid",
    name: "Координати й вектори у просторі",
    ref: [
      m`Середина: $\left(\dfrac{x_1+x_2}{2};\dfrac{y_1+y_2}{2};\dfrac{z_1+z_2}{2}\right)$; $\overrightarrow{AB}(x_2-x_1;\ y_2-y_1;\ z_2-z_1)$`,
      m`$|\overrightarrow{AB}|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$; $\vec a\cdot\vec b=a_1b_1+a_2b_2+a_3b_3$`,
    ],
    memo: [
      m`Точка $C$, симетрична $A$ відносно $B$: $B$ — середина $AC$, тож $C=2B-A$`,
      m`Симетрія відносно початку координат змінює знаки всіх координат`,
      m`Сфера: $(x-a)^2+(y-b)^2+(z-c)^2=R^2$`,
    ],
    seen: "Д26 №8 · Н25 №8",
  },
];

// Topic and section ids share one namespace (routes, progress docs): keep them distinct.
export function nmtTopic(id: string | undefined | null): NmtTopic | undefined {
  return id ? NMT_TOPICS.find((t) => t.id === id) : undefined;
}

export function nmtSection(id: string | undefined | null): NmtSection | undefined {
  return id ? NMT_SECTIONS.find((s) => s.id === id) : undefined;
}

export function topicsOf(section: NmtSectionId): NmtTopic[] {
  return NMT_TOPICS.filter((t) => t.section === section);
}

/**
 * Whether a bank question belongs to a practice pool: a topic takes questions tagged with it;
 * a section takes its topics' questions plus untagged ones from the matching old bank topic.
 */
export function inPool(q: { subtopicId?: string; topicId: string }, poolId: string): boolean {
  const section = nmtSection(poolId);
  if (!section) return q.subtopicId === poolId;
  if (q.subtopicId) return nmtTopic(q.subtopicId)?.section === section.id;
  return section.legacy.includes(q.topicId);
}

/**
 * НМТ-2026 main session, 17 variants (recalled by participants): which topics came up under each
 * task number and in how many variants. Each number has a stable topic, so this doubles as a map
 * of the exam. Topics seen only once under a number are left out.
 */
export const NMT_2026_VARIANTS = 17;
export const NMT_2026_MAP: { n: number; topics: [topicId: string, variants: number][] }[] = [
  { n: 1, topics: [["linear-quadratic", 7], ["percent", 7], ["real-numbers", 2]] },
  { n: 2, topics: [["statistics", 15]] },
  { n: 3, topics: [["triangles", 4], ["quadrilaterals", 3], ["circle", 3], ["percent", 3], ["angles-lines", 2]] },
  { n: 4, topics: [["linear-quadratic", 8], ["expressions", 3], ["quadrilaterals", 2]] },
  { n: 5, topics: [["space-lines", 7], ["solids-of-rotation", 5], ["polyhedra", 4]] },
  { n: 6, topics: [["expressions", 7], ["percent", 3], ["real-numbers", 3]] },
  { n: 7, topics: [["exp-log-equations", 11], ["rational-irrational", 2], ["linear-quadratic", 2]] },
  { n: 8, topics: [["function-graphs", 16]] },
  { n: 9, topics: [["circle", 7], ["triangles", 7], ["angles-lines", 2]] },
  { n: 10, topics: [["progressions", 9], ["integral", 3]] },
  { n: 11, topics: [["combinatorics", 10], ["probability", 5]] },
  { n: 12, topics: [["space-vectors", 17]] },
  { n: 13, topics: [["trig-expressions", 8], ["expressions", 4], ["linear-quadratic", 2]] },
  { n: 14, topics: [["quadrilaterals", 10], ["triangles", 5], ["circle", 2]] },
  { n: 15, topics: [["exp-log-equations", 7], ["linear-quadratic", 5], ["rational-irrational", 3]] },
  { n: 16, topics: [["real-numbers", 12], ["expressions", 4]] },
  { n: 17, topics: [["function-graphs", 17]] },
  { n: 18, topics: [["quadrilaterals", 10], ["triangles", 4], ["circle", 3]] },
  { n: 19, topics: [["integral", 9], ["derivative-analysis", 5], ["derivative", 3]] },
  { n: 20, topics: [["percent", 16]] },
  { n: 21, topics: [["solids-of-rotation", 9], ["polyhedra", 8]] },
  { n: 22, topics: [["parameters", 17]] },
];

export type ExamFormat = "choice" | "match" | "short";
export const EXAM_FORMATS: { id: ExamFormat; from: number; to: number; label: string; points: string }[] = [
  { id: "choice", from: 1, to: 15, label: "Вибір однієї відповіді", points: "1 бал" },
  { id: "match", from: 16, to: 18, label: "Відповідність", points: "до 3 балів" },
  { id: "short", from: 19, to: 22, label: "Коротка відповідь", points: "2 бали" },
];

/** Task numbers where the topic came up on НМТ-2026, most frequent first. */
export function examSlots(topicId: string): { n: number; variants: number }[] {
  return NMT_2026_MAP.flatMap(({ n, topics }) => {
    const hit = topics.find(([id]) => id === topicId);
    return hit ? [{ n, variants: hit[1] }] : [];
  }).sort((a, b) => b.variants - a.variants || a.n - b.n);
}
