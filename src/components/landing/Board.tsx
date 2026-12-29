import Link from "next/link";
import { LiveGraph } from "./LiveGraph";
import { ArrowIcon } from "./icons";

/* The lesson board: a big live demo in a board frame, then what else it does. */

const TOOLS = ["Вказівник", "Ручка", "Фігури", "Графік", "3D", "Формула", "Лінійка", "Текст"];

const MORE = [
  { t: "Урок разом", d: "Курсори учасників, режим «учні дивляться», особисті аркуші." },
  { t: "Контрольна на дошці", d: "Тест з таймером, бали одразу в таблиці." },
  { t: "Ваші PDF", d: "Сторінки вставляються просто на дошку." },
  { t: "Стилус", d: "Долоня не лишає слідів, коло від руки вирівнюється." },
];

export function Board() {
  return (
    <section id="board" className="soft">
      <div className="wrap">
        <div className="sec-title">
          <span className="pill">Дошка для уроків</span>
          <h2>Графік з формули за секунду</h2>
          <p className="lead">Впишіть свою функцію нижче. На уроці так само будуються фігури, перерізи й побудови циркулем.</p>
        </div>

        <div className="board-frame">
          <div className="board-tools" aria-hidden="true">
            {TOOLS.map((t, i) => <span key={t} className={i === 3 ? "on" : undefined}>{t}</span>)}
          </div>
          <div className="board-canvas">
            <LiveGraph />
          </div>
        </div>

        <dl className="board-more">
          {MORE.map((m) => (
            <div key={m.t}>
              <dt>{m.t}</dt>
              <dd>{m.d}</dd>
            </div>
          ))}
        </dl>
        <div className="center-cta">
          <Link className="btn" href="/register?role=tutor">Створити дошку <ArrowIcon /></Link>
        </div>
      </div>
    </section>
  );
}
