import Link from "next/link";
import { ArrowIcon } from "./icons";

/*
 * «Викладачам»: one real lesson told as a class-register page, time in the margin.
 * Replaces the generic «Для кого» cards and «Три кроки» — a concrete evening shows
 * what the tools do far better than a list of them.
 */

const LESSON: { time: string; title: string; text: string }[] = [
  { time: "17:50", title: "Готуєтесь", text: "Вставляєте на дошку сторінки зі свого PDF і додаєте тест." },
  { time: "18:00", title: "Учні заходять", text: "За посиланням, без встановлення. Поки пояснюєте — режим «учні дивляться»." },
  { time: "18:15", title: "Працюють разом", text: "Кожен на своєму аркуші, ви бачите курсори й підказуєте там, де застрягли." },
  { time: "18:35", title: "Контрольна", text: "Тест на дошці з таймером. Після завершення відповідь уже не змінити." },
  { time: "18:55", title: "Оцінки готові", text: "Бали — в таблиці. Домашнє з дедлайном іде учням одразу." },
  { time: "за тиждень", title: "Видно прогрес", text: "В учня — сторінка «Успішність»: тренд балів, вчасність домашніх і таблиця для батьків." },
];

export function Teachers() {
  return (
    <section id="teachers">
      <div className="wrap teach">
        <div className="teach-head">
          <p className="eyebrow">Викладачам</p>
          <h2>Один урок — від підготовки до оцінок</h2>
          <p className="lead">
            Для репетиторів і шкільних вчителів: дошка, тести й домашні в одному місці, без
            таблиць вручну.
          </p>
          <div className="cta">
            <Link className="btn" href="/register?role=tutor">
              Я викладач — почати <ArrowIcon />
            </Link>
          </div>
        </div>

        <ol className="register">
          {LESSON.map((s) => (
            <li key={s.time}>
              <time>{s.time}</time>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
