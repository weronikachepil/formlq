import { TryTask } from "./TryTask";

/*
 * «Що всередині»: a bento grid. The big tile is a real task the visitor can solve;
 * the small ones show other parts of the product as they look inside.
 */

const HISTORY = [
  { d: "12 гру", s: 142 },
  { d: "16 гру", s: 151 },
  { d: "20 гру", s: 149 },
  { d: "24 гру", s: 160 },
  { d: "28 гру", s: 168 },
];

export function Inside() {
  const max = 200, min = 100;
  return (
    <section id="tests" className="soft">
      <div className="wrap">
        <div className="sec-title">
          <span className="pill">Що всередині</span>
          <h2>Спробуйте одну задачу</h2>
          <p className="lead">Без реєстрації. Помилка покаже, де саме ви збилися.</p>
        </div>

        <div className="bento">
          <div className="tile try-tile">
            <TryTask />
          </div>

          <div className="tile">
            <p className="tile-k">Історія спроб</p>
            <h3>Бал за шкалою 100–200 після кожного тесту</h3>
            <div className="hist" aria-hidden="true">
              {HISTORY.map((h) => (
                <div key={h.d}>
                  <i style={{ height: `${((h.s - min) / (max - min)) * 100}%` }}><b>{h.s}</b></i>
                  <span>{h.d}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tile num">
            <p className="tile-big">311</p>
            <p>задач з малюнками: графіки, фігури, діаграми, як на справжньому НМТ</p>
          </div>

          <div className="tile num ink">
            <p className="tile-big">0 ₴</p>
            <p>для учнів: тести, розбори й підготовка до НМТ</p>
          </div>
        </div>
      </div>
    </section>
  );
}
