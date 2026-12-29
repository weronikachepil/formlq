import Link from "next/link";
import { ArrowIcon } from "./icons";

export function FinalCta() {
  return (
    <section className="final">
      <div className="wrap">
        <div className="final-card">
          <h2>Почніть з одного тесту</h2>
          <p className="lead">Реєстрація безкоштовна і займає хвилину.</p>
          <div className="cta">
            <Link className="btn lg" href="/register">Я учень <ArrowIcon /></Link>
            <Link className="btn ghost lg" href="/register?role=tutor">Я викладач <ArrowIcon /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
