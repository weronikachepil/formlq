import Link from "next/link";
import { EXAM_FORMATS, NMT_2026_MAP, NMT_2026_VARIANTS } from "@/lib/nmt-topics";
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

const POINTS = [
  { t: "Урок і шпаргалка", d: "до кожної з 27 тем, з розібраними прикладами" },
  { t: "Серії задач", d: "спершу ваші помилки, потім нові, з поясненням до кожної" },
  { t: "Прогноз балу", d: "«якби НМТ був сьогодні» і теми, що додадуть найбільше" },
];

export function NmtSection() {
  return (
    <section id="nmt">
      <div className="wrap">
        <div className="sec-title">
          <span className="pill">НМТ-2027</span>
          <h2>Готуємося до того, що буде на іспиті</h2>
          <p className="lead">
            Ми розібрали всі 17 варіантів основної сесії НМТ-2026. Кожен номер щоразу перевіряє
            ті самі теми, тож підготовка йде по темах, а не навмання.
          </p>
        </div>
        <div className="nmt-grid">
          <ExamMapPreview />
          <div className="nmt-side">
            <ol className="steps">
              {POINTS.map((x) => (
                <li key={x.t}>
                  <b>{x.t}</b>
                  <span>{x.d}</span>
                </li>
              ))}
            </ol>
            <Link className="btn" href="/register">
              Почати підготовку <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
