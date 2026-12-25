"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { adventPromoActive } from "@/lib/advent";
import { useAuth } from "@/context/AuthContext";
import { withNext } from "@/lib/utils";

const noop = () => () => {};

/** True while the calendar is promoted (until 7 Jan, Kyiv). Server render assumes yes. */
function usePromo() {
  return useSyncExternalStore(noop, () => adventPromoActive(), () => adventPromoActive());
}

/** Festive strip above the landing nav. Styled by ./advent-promo.css (scoped under .landing). */
export function AdventLandingBar() {
  if (!usePromo()) return null;
  return (
    <Link href="/advent" className="adv-bar-promo">
      <span aria-hidden>🎄</span>
      <span>
        <b>Адвент-календар «Відлік до НМТ»</b>
        <span className="sub"> — задача або гра щодня до Святвечора, а в кінці 5 імітацій НМТ у подарунок</span>
      </span>
      <span className="go" aria-hidden>→</span>
    </Link>
  );
}

/** «Адвент» item in the landing nav. */
export function AdventNavLink() {
  if (!usePromo()) return null;
  return <li><Link href="/advent">Адвент 🎄</Link></li>;
}

const HIDE_KEY = "advent-card-hidden";
const HIDE_EVENT = "advent-card-hidden";

function subscribeHidden(cb: () => void) {
  window.addEventListener(HIDE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(HIDE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
function readHidden(): boolean {
  try {
    return window.localStorage.getItem(HIDE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Card in the cabinet: students play, teachers and editors share it with students. Can be hidden for good. */
export function AdventDashboardCard({ forTutor = false }: { forTutor?: boolean }) {
  const promo = usePromo();
  // Server render: shown (most people haven't hidden it); the client then reads the choice.
  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => false);
  if (!promo || hidden) return null;
  const hide = () => {
    try {
      window.localStorage.setItem(HIDE_KEY, "1");
    } catch {
      // Storage unavailable: hidden for this visit only.
    }
    window.dispatchEvent(new Event(HIDE_EVENT));
  };
  return (
    <div className="relative">
    <Link
      href="/dashboard/advent"
      className="group flex items-center gap-4 rounded-[18px] bg-[#14262a] p-5 pr-12 text-white transition-colors hover:bg-[#1d3a40]"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#f4c430] text-2xl" aria-hidden>🎄</span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-lg font-bold leading-tight">Адвент-календар «Відлік до НМТ»</span>
        <span className="mt-0.5 block text-sm text-white/75 max-sm:hidden">
          {forTutor
            ? "Поділіться з учнями: задача або міні-гра щодня до Святвечора, а в кінці 5 імітацій НМТ у подарунок."
            : "Задача або міні-гра щодня до Святвечора. Збери фразу — і відкриєш 5 імітацій НМТ."}
        </span>
      </span>
      <span className="hidden shrink-0 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#14262a] sm:block">Відкрити</span>
    </Link>
    <button
      type="button"
      onClick={hide}
      aria-label="Сховати адвент-календар з головної"
      title="Сховати з головної (календар лишиться доступним за посиланням)"
      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
    >
      <X size={16} />
    </button>
    </div>
  );
}

/** Public /advent nav: signed-in visitors go back to their cabinet's copy of the calendar. */
export function AdventNavActions() {
  const { user, loading } = useAuth();
  return (
    <div className="nav-actions adv-nav-actions">
      {!loading && user ? (
        <Link className="btn sm" href="/dashboard/advent">До кабінету</Link>
      ) : (
        <>
          <Link className="btn ghost sm" href={withNext("/login", "/dashboard/advent")}>Увійти</Link>
          <Link className="btn sm nav-reg" href={withNext("/register", "/dashboard/advent")}>Реєстрація</Link>
        </>
      )}
    </div>
  );
}
