import Link from "next/link";
import { ArrowIcon } from "./icons";

export function FinalCta() {
  return (
    <section className="final">
      <div className="wrap">
        <h2>Математика стає зрозумілою, коли її <em>видно</em></h2>
        <p className="lead">Візьміть перший тест або відкрийте дошку — це займе хвилину.</p>
        <div className="cta">
          <Link className="btn lg" href="/register">
            Я учень <ArrowIcon />
          </Link>
          <Link className="btn ghost lg" href="/register?role=tutor">
            Я викладач <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  );
}
