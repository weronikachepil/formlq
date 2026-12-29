import Link from "next/link";
import { ArrowIcon } from "./icons";
import { Finder } from "./Finder";
import { CabinetPreview } from "./CabinetPreview";

/*
 * First screen: a centred headline over faint graph paper with a few maths marks
 * in the margins, then the product itself in a large frame, with the test finder
 * docked over its lower edge.
 */

const MARKS = [
  { s: "√x", c: "m1" },
  { s: "π", c: "m2" },
  { s: "∫", c: "m3" },
  { s: "x²", c: "m4" },
  { s: "△", c: "m5" },
  { s: "%", c: "m6" },
];

export function Hero() {
  return (
    <header className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        {MARKS.map((m) => (
          <span key={m.c} className={`hero-mark ${m.c}`}>{m.s}</span>
        ))}
      </div>

      <div className="wrap hero-head">
        <a className="pill" href="#nmt">
          <b>Нове</b> Підготовка до НМТ-2027 по темах <ArrowIcon />
        </a>
        <h1>
          Математика від 5&nbsp;класу <br />до <mark>НМТ</mark>{" "}в&nbsp;одному місці
        </h1>
        <p className="lead">
          Тести з розбором кожної помилки, домашні від викладача і дошка для уроків, яка сама
          будує графіки та фігури.
        </p>
        <div className="cta">
          <Link className="btn lg" href="/register">
            Почати безплатно <ArrowIcon />
          </Link>
          <Link className="btn ghost lg" href="/register?role=tutor">Я викладач</Link>
        </div>
      </div>

      <div className="wrap stage">
        <CabinetPreview />
        <Finder />
      </div>
    </header>
  );
}
