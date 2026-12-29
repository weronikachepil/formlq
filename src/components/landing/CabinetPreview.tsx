/*
 * A drawn, not screenshotted, student cabinet: what a student sees after a few
 * weeks. Numbers are an example. Swap for a real screenshot when one is ready.
 */

const TOPICS = [
  { t: "Відсотки", v: 92, s: "ok" },
  { t: "Логарифми", v: 71, s: "ok" },
  { t: "Тригонометрія", v: 48, s: "warn" },
  { t: "Похідна", v: 30, s: "bad" },
];

const HOMEWORK = [
  { t: "Квадратні рівняння", who: "від Олени В.", st: "ok", label: "Здано · 11/12" },
  { t: "Тема 14 · Похідна", who: "НМТ", st: "warn", label: "До п’ятниці" },
  { t: "Площі фігур", who: "від Олени В.", st: "bad", label: "Прострочено" },
];

export function CabinetPreview() {
  return (
    <div className="app-frame" aria-label="Так виглядає кабінет учня">
      <div className="app-bar">
        <i /><i /><i />
        <span>formlq.com/dashboard</span>
      </div>
      <div className="app-body">
        <aside className="app-side" aria-hidden="true">
          <b>formlq</b>
          {["Головна", "Тести", "НМТ", "Домашні", "Успішність"].map((x, i) => (
            <span key={x} className={i === 2 ? "on" : undefined}>{x}</span>
          ))}
        </aside>

        <div className="app-main">
          <p className="app-hello">Добрий вечір, Марко</p>

          <div className="app-cards">
            <div className="app-card score">
              <p className="app-k">Якби НМТ був сьогодні</p>
              <p className="app-big">168<span> / 200</span></p>
              <p className="app-note">+14 за місяць</p>
            </div>

            <div className="app-card">
              <p className="app-k">Теми НМТ</p>
              <ul className="app-bars">
                {TOPICS.map((x) => (
                  <li key={x.t}>
                    <span>{x.t}</span>
                    <i className={x.s}><b style={{ width: `${x.v}%` }} /></i>
                    <em>{x.v}%</em>
                  </li>
                ))}
              </ul>
            </div>

            <div className="app-card wide">
              <p className="app-k">Домашні</p>
              <ul className="app-hw">
                {HOMEWORK.map((h) => (
                  <li key={h.t}>
                    <span><b>{h.t}</b> {h.who}</span>
                    <span className={`badge ${h.st}`}>{h.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
