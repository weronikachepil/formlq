"use client";

import { BellOff, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePush } from "@/hooks/usePush";

/** Profile: notifications on this device, and why they can't be turned on when they can't. */
export function PushSettings() {
  const { state, busy, enable, disable } = usePush();
  if (state === null || state === "unconfigured") return null;

  const text = {
    on: "Увімкнено на цьому пристрої.",
    off: "Нове й перевірене домашнє, здане домашнє, нові учні — одразу на телефон чи комп'ютер.",
    blocked: "Сповіщення заборонені в налаштуваннях браузера для formlq. Дозвольте їх там і оновіть сторінку.",
    unsupported:
      "Цей браузер не показує сповіщень. На iPhone спершу додайте formlq на початковий екран (Поділитися → «На початковий екран») і відкрийте звідти.",
  }[state];

  return (
    <section className="rounded-2xl border border-border/50 bg-card p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-foreground">
          {state === "on" ? <BellRing size={18} /> : <BellOff size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Сповіщення</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
        </div>
      </div>
      {state === "on" && (
        <Button variant="outline" className="mt-4 w-full" disabled={busy} onClick={() => void disable()}>
          Вимкнути на цьому пристрої
        </Button>
      )}
      {state === "off" && (
        <Button className="mt-4 w-full gap-1.5" disabled={busy} onClick={() => void enable()}>
          <BellRing size={15} /> Увімкнути
        </Button>
      )}
    </section>
  );
}
