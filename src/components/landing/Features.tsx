import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "./icons";

/*
 * «Дошка» section. Instead of an icon grid, the three things that make the board a
 * maths board are drawn as real constructions (computed, not hand-placed), followed
 * by a plain list of everything else.
 */

const INK = "#14262a";
const PINK = "#e0457b";
const LAV = "#8b7fd6";

// ---- graph plate: y = 0.08x² + 0.5, area on [1; 4], tangent at x = 6 ----
const G = { ox: 24, oy: 150, u: 24 };
const gx = (x: number) => G.ox + x * G.u;
const gy = (y: number) => G.oy - y * G.u;
const gf = (x: number) => 0.08 * x * x + 0.5;
const sample = (a: number, b: number, n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const G_CURVE = sample(0, 8.2).map((x, i) => `${i ? "L" : "M"}${gx(x).toFixed(1)} ${gy(gf(x)).toFixed(1)}`).join("");
const G_AREA = `M${gx(1)} ${gy(0)}${sample(1, 4).map((x) => `L${gx(x).toFixed(1)} ${gy(gf(x)).toFixed(1)}`).join("")}L${gx(4)} ${gy(0)}Z`;
const T = { x: 6, y: gf(6), k: 0.16 * 6 };
const tan = (x: number) => T.y + T.k * (x - T.x);

function GraphPlate() {
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      <path d={`M${G.ox} 160V8M14 ${G.oy}H232`} stroke={INK} strokeWidth="1.4" />
      <path d={G_AREA} fill={LAV} fillOpacity=".28" />
      <path d={`M${gx(1)} ${gy(0)}V${gy(gf(1))}M${gx(4)} ${gy(0)}V${gy(gf(4))}`} stroke={LAV} strokeWidth="1.4" strokeDasharray="4 4" />
      <path d={G_CURVE} fill="none" stroke={PINK} strokeWidth="2.6" strokeLinecap="round" />
      <path d={`M${gx(4.4)} ${gy(tan(4.4))}L${gx(8.4)} ${gy(tan(8.4))}`} stroke={INK} strokeWidth="1.6" />
      <circle cx={gx(T.x)} cy={gy(T.y)} r="4" fill="#fff" stroke={PINK} strokeWidth="2.2" />
      <text className="pl-math" x={gx(2.5)} y={gy(0.35)} textAnchor="middle">S</text>
    </svg>
  );
}

// ---- cube plate: oblique projection, hidden edges dashed, diagonal section ----
const F = [[46, 150], [136, 150], [136, 60], [46, 60]] as const; // front: bottom-left, bottom-right, top-right, top-left
const D = [44, -36] as const; // depth offset
const B = F.map(([x, y]) => [x + D[0], y + D[1]] as const);
const p = (q: readonly [number, number]) => `${q[0]} ${q[1]}`;

function CubePlate() {
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      {/* section through the bottom-left front edge and the top-right back edge */}
      <path d={`M${p(F[0])}L${p(B[1])}L${p(B[2])}L${p(F[3])}Z`} fill={LAV} fillOpacity=".3" stroke={LAV} strokeWidth="1.6" />
      <g stroke={INK} strokeWidth="1.3" strokeDasharray="4 4" fill="none">
        <path d={`M${p(B[0])}L${p(F[0])}M${p(B[0])}L${p(B[1])}M${p(B[0])}L${p(B[3])}`} />
      </g>
      <g stroke={INK} strokeWidth="1.8" fill="none" strokeLinejoin="round">
        <path d={`M${p(F[0])}L${p(F[1])}L${p(F[2])}L${p(F[3])}Z`} />
        <path d={`M${p(F[1])}L${p(B[1])}L${p(B[2])}L${p(B[3])}L${p(F[3])}M${p(F[2])}L${p(B[2])}`} />
      </g>
    </svg>
  );
}

// ---- construction plate: triangle, angle bisectors, inscribed circle ----
const A = [28, 150] as const, Bt = [212, 150] as const, C = [86, 26] as const;
const len = (m: readonly number[], n: readonly number[]) => Math.hypot(m[0] - n[0], m[1] - n[1]);
const la = len(Bt, C), lb = len(A, C), lc = len(A, Bt);
const per = la + lb + lc;
const I = [(la * A[0] + lb * Bt[0] + lc * C[0]) / per, (la * A[1] + lb * Bt[1] + lc * C[1]) / per] as const;
const R = Math.abs(I[1] - A[1]); // AB is horizontal, so the radius is the incentre's height above it
const ARC_R = 40;
const angC = Math.atan2(C[1] - A[1], C[0] - A[0]);
const ARC = `M${A[0] + ARC_R} ${A[1]}A${ARC_R} ${ARC_R} 0 0 0 ${(A[0] + ARC_R * Math.cos(angC)).toFixed(1)} ${(A[1] + ARC_R * Math.sin(angC)).toFixed(1)}`;

function ConstructionPlate() {
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      <g stroke={LAV} strokeWidth="1.3" strokeDasharray="4 4">
        {[A, Bt, C].map((v) => <path key={v.join()} d={`M${p(v)}L${p(I)}`} />)}
      </g>
      <path d={`M${p(A)}L${p(Bt)}L${p(C)}Z`} fill="none" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx={I[0]} cy={I[1]} r={R} fill="none" stroke={PINK} strokeWidth="2.4" />
      <circle cx={I[0]} cy={I[1]} r="3" fill={PINK} />
      {/* compass arc from A across both sides: the first step of bisecting angle A */}
      <path d={ARC} fill="none" stroke={INK} strokeWidth="1.2" strokeOpacity=".5" />
    </svg>
  );
}

const PLATES: { title: string; text: string; art: ReactNode }[] = [
  {
    title: "Графіки й аналіз",
    text: "Функції, нерівності, нулі, екстремуми, дотична й площа під кривою — автоматично.",
    art: <GraphPlate />,
  },
  {
    title: "Об’ємні фігури",
    text: "Куб, піраміда, циліндр з перерізами, прихованими ребрами й вільним обертанням.",
    art: <CubePlate />,
  },
  {
    title: "Креслення й побудови",
    text: "Лінійка, транспортир, циркуль, паралельні, перпендикуляри, вписані й описані кола.",
    art: <ConstructionPlate />,
  },
];

const MORE: { title: string; text: string }[] = [
  { title: "Урок разом", text: "Курсори учасників, режим «учні дивляться», особисті аркуші та здача робіт." },
  { title: "Формули", text: "Дроби, корені, системи — усе виглядає як у підручнику." },
  { title: "Тести на дошці", text: "Контрольна прямо на полотні, відповіді й бали — у таблиці." },
  { title: "Стилус і планшет", text: "Долоня не залишає слідів, а коло від руки вирівнюється в акуратне." },
  { title: "Свої матеріали", text: "Сторінки PDF вставляються просто на дошку." },
  { title: "Версії", text: "Дошка зберігає попередні стани — будь-який можна відновити." },
];

export function Features() {
  return (
    <section id="board" className="soft">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <p className="eyebrow">На уроці</p>
            <h2>Дошка, яка знає математику</h2>
          </div>
          <Link className="btn ghost" href="/register">
            Створити дошку <ArrowIcon />
          </Link>
        </div>

        <div className="plates">
          {PLATES.map(({ title, text, art }) => (
            <figure key={title} className="plate">
              <div className="plate-art paper-bg">
                {art}
              </div>
              <figcaption>
                <h3>{title}</h3>
                <p>{text}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <dl className="more">
          {MORE.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
