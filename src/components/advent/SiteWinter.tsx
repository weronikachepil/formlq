"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { winterActive } from "@/lib/advent";
import "./site-winter.css";

/**
 * Seasonal winter look for the whole site (until 7 Jan, with the advent promo).
 * - `html.winter` turns on the CSS touches in site-winter.css (Santa-hat duck, snow caps…);
 * - light snow over the page, with a switch; off by default with «reduce motion»;
 * Snow is off where it would get in the way (exams, the board) and on the advent pages,
 * which have their own.
 */

const OFF_PREFIXES = ["/board", "/dev/board", "/dashboard/exam", "/t/", "/a/", "/advent", "/dashboard/advent", "/admin/questions"];
const SNOW_KEY = "formlq-snow";

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => { listeners.delete(cb); mq.removeEventListener("change", cb); };
}
function readSnow(): boolean {
  try {
    const v = localStorage.getItem(SNOW_KEY);
    if (v !== null) return v === "on";
  } catch { /* private mode */ }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function writeSnow(on: boolean) {
  try { localStorage.setItem(SNOW_KEY, on ? "on" : "off"); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}

const noop = () => () => {};

function useSeason() {
  return useSyncExternalStore(noop, () => winterActive(), () => false);
}

/** For the phone menu: whether snow can be switched here, its state and the switch. */
export function useSnowSwitch(): { available: boolean; on: boolean; toggle: () => void } {
  const pathname = usePathname() ?? "";
  const active = useSeason();
  const on = useSyncExternalStore(subscribe, readSnow, () => false);
  return {
    available: active && !OFF_PREFIXES.some((p) => pathname.startsWith(p)),
    on,
    toggle: () => writeSnow(!on),
  };
}

export function SiteWinter() {
  const pathname = usePathname() ?? "";
  const active = useSeason();
  const snow = useSyncExternalStore(subscribe, readSnow, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle("winter", active);
  }, [active]);

  if (!active || OFF_PREFIXES.some((p) => pathname.startsWith(p))) return null;
  return (
    <>
      {snow && <SiteSnow />}
      <button
        type="button"
        className="site-snow-toggle"
        aria-pressed={snow}
        aria-label={snow ? "Вимкнути сніг" : "Увімкнути сніг"}
        title={snow ? "Вимкнути сніг" : "Увімкнути сніг"}
        onClick={() => writeSnow(!snow)}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2.5 2.5M12 2l2.5 2.5M12 22l-2.5-2.5M12 22l2.5-2.5" />
        </svg>
      </button>
    </>
  );
}

function SiteSnow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0;
    type F = { x: number; y: number; r: number; s: number; d: number; p: number };
    let flakes: F[] = [];
    const make = (y?: number): F => ({
      x: Math.random() * w, y: y ?? Math.random() * h,
      r: 0.8 + Math.random() * 2, s: 0.2 + Math.random() * 0.5, d: 0.3 + Math.random() * 0.7, p: Math.random() * 6.28,
    });
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Lighter than the advent hero: it falls over content people read.
      flakes = Array.from({ length: Math.round(Math.min(70, w / 22)) }, () => make());
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.classList.contains("dark");
      ctx.fillStyle = dark ? "rgba(255,255,255,.75)" : "rgba(140,172,194,.6)";
      for (const f of flakes) {
        f.p += 0.01; f.y += f.s; f.x += Math.sin(f.p) * f.d * 0.4;
        if (f.y > h + 4) Object.assign(f, make(-4));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    resize();
    tick();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="site-snow" aria-hidden />;
}
