import Link from "next/link";
import { ArrowIcon } from "./icons";

/* Two doors: one card for students, one for teachers, each with its own sign-up. */

const STUDENT = [
  "Тести 5–11 класів і НМТ з балом одразу",
  "Розбір кожної помилки, а не лише «неправильно»",
  "Прогноз балу НМТ і теми, що додадуть найбільше",
];
const TEACHER = [
  "Дошка з графіками, фігурами й формулами",
  "Домашні з дедлайном, перевірка сама",
  "Успішність кожного учня на одній сторінці",
];

export function Audience() {
  return (
    <section id="who">
      <div className="wrap">
        <div className="sec-title">
          <span className="pill">Для кого</span>
          <h2>Учням і викладачам</h2>
        </div>
        <div className="doors">
          <article className="door">
            <p className="door-k">Учням</p>
            <h3>Готуйтеся самі або з викладачем</h3>
            <ul>{STUDENT.map((x) => <li key={x}>{x}</li>)}</ul>
            <Link className="btn" href="/register">Я учень <ArrowIcon /></Link>
          </article>
          <article className="door dark">
            <p className="door-k">Викладачам</p>
            <h3>Урок, домашні й оцінки в одному місці</h3>
            <ul>{TEACHER.map((x) => <li key={x}>{x}</li>)}</ul>
            <Link className="btn" href="/register?role=tutor">Я викладач <ArrowIcon /></Link>
          </article>
        </div>
      </div>
    </section>
  );
}
