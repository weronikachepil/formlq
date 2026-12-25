import Link from "next/link";
import { TryTask } from "./TryTask";
import { Ticks } from "./Ticks";
import { ArrowIcon } from "./icons";

export function TestsSection() {
  return (
    <section id="tests">
      <div className="wrap split">
        <div>
          <p className="eyebrow">Учням</p>
          <h2>Тести НМТ і від викладачів</h2>
          <p className="lead">
            Справжні завдання минулих сесій у форматі іспиту та тести для 5–11 класів. Помилка не
            страшна: поруч правильна відповідь і пояснення.
          </p>
          <Ticks
            items={[
              "Бал за шкалою НМТ одразу після тесту",
              "Розбір кожного завдання",
              "Історія спроб — видно, які теми провисають",
            ]}
          />
          <Link className="btn" href="/register">
            Почати тренування <ArrowIcon />
          </Link>
        </div>
        <div className="try-wrap">
          <TryTask />
        </div>
      </div>
    </section>
  );
}
