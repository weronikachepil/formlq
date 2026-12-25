"use client";

import { useState } from "react";
import type { PageSummary } from "@/lib/board/engine/types";
import { Popover } from "./controls";
import { ConfirmModal, PromptModal } from "./dialogs/Modal";
import { Icon } from "./icons";
import { useBoard } from "./useBoard";

type Ask =
  | { kind: "rename"; page: PageSummary }
  | { kind: "delete" }
  | { kind: "submit"; answered: number; total: number };

/**
 * Page switcher after the bottom bar: ‹ current page › and, on the name, the list of all
 * pages with «new / rename / delete». A row of every tab took half the screen's width on
 * a board with many pages; one page is worked on at a time, so only it needs to show.
 * The student's «Здати роботу» stays in view: it is the one action that must not hide.
 */
export function PagesBar() {
  const { st, b } = useBoard();
  const [ask, setAsk] = useState<Ask | null>(null);
  const idx = Math.max(0, st.pages.findIndex((p) => p.id === st.page));
  const cur = st.pages[idx];
  const done = st.donePages.includes(st.page);
  const canSubmit = !st.isOwner && (cur?.for === st.uid || cur?.test);
  // A student following the teacher can't leave the teacher's page.
  const locked = st.follow && !st.isOwner;
  const lockedTip = "Ви слідкуєте за вчителем — вимкніть це вгорі, щоб гортати самостійно";
  const many = st.pages.length > 1;
  const go = (i: number) => {
    const p = st.pages[i];
    if (p) b()?.setPage(p.id);
  };
  const mark = (id: string) => (st.donePages.includes(id) ? "✓ " : "");

  return (
    <>
      <div className="bd-pages">
        {many && (
          <button
            className="bd-ibtn"
            title={locked ? lockedTip : "Попередній аркуш"}
            aria-label="Попередній аркуш"
            disabled={locked || idx === 0}
            onClick={() => go(idx - 1)}
          >
            <Icon name="chevron_left" size={18} />
          </button>
        )}
        <Popover
          label={`Аркуші: ${cur?.name ?? ""}, ${idx + 1} з ${st.pages.length}`}
          className="bd-page-pick"
          up
          menu
          disabled={locked}
          button={
            <>
              <span className="bd-page-name">
                {mark(st.page)}
                {cur?.name}
              </span>
              {many && (
                <span className="bd-page-count">
                  {idx + 1}/{st.pages.length}
                </span>
              )}
              <Icon name="chevron_down" size={14} />
            </>
          }
        >
          {(close) => (
            <>
              <div className="bd-page-list">
                {st.pages.map((p, i) => (
                  <button
                    key={p.id}
                    role="menuitemradio"
                    aria-checked={p.id === st.page}
                    className={"bd-page-row" + (p.id === st.page ? " on" : "")}
                    onClick={() => {
                      go(i);
                      close();
                    }}
                  >
                    <span className="bd-page-row-n">{i + 1}</span>
                    <span className="bd-page-row-name">
                      {mark(p.id)}
                      {p.name}
                    </span>
                  </button>
                ))}
              </div>
              {st.isOwner && (
                <div className="bd-page-actions">
                  <button
                    role="menuitem"
                    className="bd-page-act"
                    onClick={() => {
                      b()?.addPage();
                      close();
                    }}
                  >
                    <Icon name="plus" size={17} /> Новий аркуш
                  </button>
                  <button
                    role="menuitem"
                    className="bd-page-act"
                    onClick={() => {
                      if (cur) setAsk({ kind: "rename", page: cur });
                      close();
                    }}
                  >
                    <Icon name="pen" size={17} /> Перейменувати
                  </button>
                  {st.page !== "p1" && (
                    <button
                      role="menuitem"
                      className="bd-page-act danger"
                      onClick={() => {
                        setAsk({ kind: "delete" });
                        close();
                      }}
                    >
                      <Icon name="trash" size={17} /> Видалити аркуш
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </Popover>
        {many && (
          <button
            className="bd-ibtn"
            title={locked ? lockedTip : "Наступний аркуш"}
            aria-label="Наступний аркуш"
            disabled={locked || idx === st.pages.length - 1}
            onClick={() => go(idx + 1)}
          >
            <Icon name="chevron_right" size={18} />
          </button>
        )}
        {canSubmit && (
          <button
            className={"bd-chip-btn" + (done ? " on" : "")}
            disabled={done && !!cur?.test}
            onClick={() => {
              if (!done && st.quiz && st.quiz.answered < st.quiz.total) {
                setAsk({ kind: "submit", answered: st.quiz.answered, total: st.quiz.total });
                return;
              }
              b()?.submitPage();
            }}
          >
            {done ? (cur?.test ? "Здано ✓" : "Здано ✓ (скасувати)") : "Здати роботу"}
          </button>
        )}
      </div>

      {ask?.kind === "rename" && (
        <PromptModal
          title="Назва аркуша"
          initial={ask.page.name || ""}
          maxLength={40}
          onSubmit={(n) => b()?.renamePage(ask.page.id, n)}
          onClose={() => setAsk(null)}
        />
      )}
      {ask?.kind === "delete" && (
        <ConfirmModal
          text="Видалити цей аркуш разом із усім, що на ньому?"
          confirmLabel="Видалити"
          danger
          onConfirm={() => b()?.deletePage(st.page)}
          onClose={() => setAsk(null)}
        />
      )}
      {ask?.kind === "submit" && (
        <ConfirmModal
          text={`Ви відповіли на ${ask.answered} з ${ask.total} питань. Здати роботу?`}
          confirmLabel="Здати роботу"
          onConfirm={() => b()?.submitPage()}
          onClose={() => setAsk(null)}
        />
      )}
    </>
  );
}
