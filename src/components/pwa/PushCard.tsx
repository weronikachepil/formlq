"use client";

import { useSyncExternalStore } from "react";
import { BellRing, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canTutor } from "@/lib/roles";
import { useAuth } from "@/context/AuthContext";
import { usePush } from "@/hooks/usePush";

const DISMISS_KEY = "formlq-push-dismissed";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/** «Увімкнути сповіщення» on the home page, while this device could get them but doesn't. */
export function PushCard() {
  const { userProfile } = useAuth();
  const { state, busy, enable } = usePush();
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  if (dismissed || state !== "off") return null;

  const tutor = canTutor(userProfile?.role);

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* private mode */
    }
    listeners.forEach((l) => l());
  }

  return (
    <section className="relative flex gap-4 rounded-[18px] bg-card p-5 pr-12">
      <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-lavender/60 text-foreground">
        <BellRing size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Увімкніть сповіщення</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {tutor
            ? "Дізнавайтеся одразу, коли учень здав домашнє або приєднався до вас."
            : "Дізнавайтеся одразу про нове домашнє і про те, що викладач його перевірив."}
        </p>
        <Button size="sm" className="mt-3 gap-1.5" disabled={busy} onClick={() => void enable()}>
          <BellRing size={15} /> Увімкнути
        </Button>
      </div>
      <button
        onClick={dismiss}
        aria-label="Сховати"
        className="absolute right-2 top-2 grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-glass-strong hover:text-foreground"
      >
        <X size={18} />
      </button>
    </section>
  );
}
