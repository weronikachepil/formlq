/* Ink band with the numbers that describe what is inside (all real counts). */

const STATS = [
  { n: "675", t: "задач у форматі НМТ" },
  { n: "27", t: "тем з уроками й шпаргалками" },
  { n: "17", t: "варіантів НМТ-2026 розібрано" },
  { n: "5–11", t: "класи: тести від викладачів" },
];

export function StatsBand() {
  return (
    <section className="stats" aria-label="formlq у цифрах">
      <dl className="wrap stats-row">
        {STATS.map((s) => (
          <div key={s.n}>
            <dt>{s.n}</dt>
            <dd>{s.t}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
