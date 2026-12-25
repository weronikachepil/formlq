import Link from "next/link";
import { EXAM_FORMATS, NMT_2026_MAP, NMT_2026_VARIANTS } from "@/lib/nmt-topics";
import { Ticks } from "./Ticks";
import { ArrowIcon } from "./icons";

/*
 * «Підготовка до НМТ» section. The preview is the real number map from the app
 * (NMT_2026_MAP), so the landing can't drift from what students see inside.
 */

/** Short names that fit a map cell. */
const SHORT: Record<string, string> = {
  "real-numbers": "Числа, степені",
  percent: "Відсотки",
  expressions: "Вирази",
  logarithms: "Логарифми",
  "trig-expressions": "Тригонометрія",
  "linear-quadratic": "Рівняння",
  "rational-irrational": "Дробові рівняння",
  "exp-log-equations": "Показникові, логарифмічні",
  "trig-equations": "Тригон. рівняння",
  parameters: "Параметри",
  progressions: "Прогресії",
  "function-graphs": "Графіки функцій",
  derivative: "Похідна",
  "derivative-analysis": "Похідна",
  integral: "Інтеграл",
  combinatorics: "Комбінаторика",
  probability: "Ймовірність",
  statistics: "Статистика",
  "angles-lines": "Кути, прямі",
  triangles: "Трикутники",
  quadrilaterals: "Чотирикутники",
  circle: "Коло",
  "plane-vectors": "Вектори",
  "space-lines": "Прямі в просторі",
  polyhedra: "Многогранники",
  "solids-of-rotation": "Тіла обертання",
  "space-vectors": "Координати в просторі",
};

const STATS = [
  { n: "27", t: "тем з уроками й шпаргалками" },
  { n: "675", t: "задач у форматі НМТ" },
  { n: "311", t: "з малюнками: графіки, фігури, діаграми" },
  { n: "17", t: "варіантів НМТ-2026 розібрано" },
];

function ExamMapPreview() {
  return (
    <div className="card nmt-map" aria-label="Що під яким номером на НМТ-2026">
      <p className="nmt-map-title">Що під яким номером на НМТ</p>
      {EXAM_FORMATS.map((f) => (
        <div key={f.id} className="nmt-group">
          <p className="nmt-group-head">
            №{f.from}–{f.to} · {f.label} <span>{f.points}</span>
          </p>
          <ul className="nmt-cells">
            {NMT_2026_MAP.filter(({ n }) => n >= f.from && n <= f.to).map(({ n, topics }) => {
              const [id, v] = topics[0];
              const always = v >= NMT_2026_VARIANTS * 0.8;
              return (
                <li key={n}>
                  <b>{n}</b>
                  <span className="nmt-cell-name">{SHORT[id] ?? id}</span>
                  <span className={always ? "nmt-freq always" : "nmt-freq"}>
                    {always ? "щоразу" : `${v} з ${NMT_2026_VARIANTS}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function NmtSection() {
  return (
    <section id="nmt" className="soft">
      <div className="wrap split nmt-split">
        <div>
          <p className="eyebrow">Новий розділ</p>
          <h2>
            Підготовка до НМТ <em>по темах</em>
          </h2>
          <p className="lead">
            Ми розібрали всі 17 варіантів основної сесії НМТ-2026: кожен номер щоразу перевіряє
            ті самі теми. Тому готуємося не навмання, а саме до того, що буде на іспиті.
          </p>
          <Ticks
            items={[
              "Урок, шпаргалка й розібрані приклади до кожної теми",
              "Серії задач: спершу ваші помилки, потім нові — з поясненням до кожної",
              "«Якби НМТ був сьогодні»: прогноз балу за шкалою 100–200 і теми, що додадуть найбільше",
              "Викладач може задати тему як домашнє й побачити результат",
            ]}
          />
          <Link className="btn" href="/register">
            Спробувати <ArrowIcon />
          </Link>
        </div>
        <ExamMapPreview />
      </div>
      <dl className="wrap nmt-stats">
        {STATS.map((s) => (
          <div key={s.n}>
            <dt>{s.n}</dt>
            <dd>{s.t}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
