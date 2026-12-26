"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { installMode, promptInstall, subscribeInstall, type InstallMode } from "@/lib/install-prompt";

const DISMISS_KEY = "formlq-install-dismissed";

const dismissListeners = new Set<() => void>();
function subscribeDismissed(cb: () => void) {
  dismissListeners.add(cb);
  return () => dismissListeners.delete(cb);
}
function readDismissed(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * «Встановіть formlq» on the home page, phones and tablets only: a native install button
 * where the browser offers one, the two Share-menu steps on iPhone. Gone once installed
 * or dismissed.
 */
export function InstallAppCard() {
  const mode = useSyncExternalStore<InstallMode>(subscribeInstall, installMode, () => "none");
  const dismissed = useSyncExternalStore(subscribeDismissed, readDismissed, () => true);

  if (dismissed || mode === "installed" || mode === "none") return null;

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* private mode */
    }
    dismissListeners.forEach((l) => l());
  }

  return (
    <section className="relative flex gap-4 rounded-[18px] bg-card p-5 pr-12 lg:hidden">
      <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="size-12 shrink-0 rounded-[12px]" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Встановіть formlq на телефон</p>
        {mode === "prompt" ? (
          <>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Іконка на головному екрані, відкривається на весь екран — як звичайний застосунок.
            </p>
            <Button size="sm" className="mt-3 gap-1.5" onClick={() => void promptInstall()}>
              <Download size={15} /> Встановити
            </Button>
          </>
        ) : (
          <ol className="mt-1.5 space-y-1.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <span className="font-semibold text-foreground">1.</span> Натисніть
              <Share size={16} className="shrink-0 text-foreground" aria-label="Поділитися" />
              «Поділитися» внизу Safari
            </li>
            <li className="flex items-center gap-2">
              <span className="font-semibold text-foreground">2.</span> Оберіть
              <SquarePlus size={16} className="shrink-0 text-foreground" aria-hidden />
              «На початковий екран»
            </li>
          </ol>
        )}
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
